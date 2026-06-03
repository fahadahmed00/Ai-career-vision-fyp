"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

// ========== ADMIN AUTHORITY FUNCTIONS ==========

// Grant free unlimited access to a user (Admin only)
export async function grantFreeAccessToUser(targetUserId, reason = "Admin grant") {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  // Get admin user
  const adminUser = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!adminUser || !adminUser.isAdmin) {
    throw new Error("Only admins can grant access");
  }

  // Get target user
  const targetUser = await db.user.findUnique({
    where: { id: targetUserId },
  });

  if (!targetUser) {
    throw new Error("Target user not found");
  }

  try {
    const updated = await db.user.update({
      where: { id: targetUserId },
      data: {
        adminGrantedFreeAccess: true,
        adminGrantedBy: adminUser.id,
        adminGrantedAt: new Date(),
        isPremiumUnlocked: true, // Also unlock premium
      },
    });

    console.log(`[ADMIN_GRANT] Admin ${adminUser.id} granted free access to user ${targetUserId}. Reason: ${reason}`);

    return {
      success: true,
      message: `Free access granted to ${targetUser.email}`,
      user: updated,
    };
  } catch (error) {
    console.error("[GRANT_ACCESS_ERROR]", error);
    throw new Error("Failed to grant access");
  }
}

// Revoke free access from a user (Admin only)
export async function revokeFreeAccessFromUser(targetUserId, reason = "Admin revoke") {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const adminUser = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!adminUser || !adminUser.isAdmin) {
    throw new Error("Only admins can revoke access");
  }

  const targetUser = await db.user.findUnique({
    where: { id: targetUserId },
  });

  if (!targetUser) {
    throw new Error("Target user not found");
  }

  try {
    const updated = await db.user.update({
      where: { id: targetUserId },
      data: {
        adminGrantedFreeAccess: false,
        adminAccessRevokedAt: new Date(),
      },
    });

    console.log(`[ADMIN_REVOKE] Admin ${adminUser.id} revoked free access from user ${targetUserId}. Reason: ${reason}`);

    return {
      success: true,
      message: `Access revoked from ${targetUser.email}`,
      user: updated,
    };
  } catch (error) {
    console.error("[REVOKE_ACCESS_ERROR]", error);
    throw new Error("Failed to revoke access");
  }
}

// Check if user has admin-granted free access
export async function hasAdminGrantedAccess(userId) {
  const user = await db.user.findUnique({
    where: { id: userId },
  });

  if (!user) throw new Error("User not found");

  return user.adminGrantedFreeAccess;
}

// Make a user admin (Super admin only)
export async function makeUserAdmin(targetUserId) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const adminUser = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  // Only super admins can create other admins
  if (!adminUser || !adminUser.isAdmin) {
    throw new Error("Only admins can create other admins");
  }

  const targetUser = await db.user.findUnique({
    where: { id: targetUserId },
  });

  if (!targetUser) {
    throw new Error("Target user not found");
  }

  try {
    const updated = await db.user.update({
      where: { id: targetUserId },
      data: {
        isAdmin: true,
      },
    });

    console.log(`[ADMIN_PROMOTION] Admin ${adminUser.id} promoted user ${targetUserId} to admin`);

    return {
      success: true,
      message: `${targetUser.email} is now an admin`,
      user: updated,
    };
  } catch (error) {
    console.error("[MAKE_ADMIN_ERROR]", error);
    throw new Error("Failed to make user admin");
  }
}

// Get list of users with free access granted
export async function getAdminGrantedAccessUsers() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const adminUser = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!adminUser || !adminUser.isAdmin) {
    throw new Error("Only admins can view this");
  }

  try {
    const users = await db.user.findMany({
      where: {
        adminGrantedFreeAccess: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        adminGrantedAt: true,
        adminGrantedBy: true,
        freeAttempts: true,
      },
      orderBy: { adminGrantedAt: "desc" },
    });

    return users;
  } catch (error) {
    console.error("[GET_GRANTED_USERS_ERROR]", error);
    throw new Error("Failed to fetch users");
  }
}

// Get admin dashboard stats
export async function getAdminDashboardStats() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const adminUser = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!adminUser || !adminUser.isAdmin) {
    throw new Error("Only admins can view this");
  }

  try {
    const stats = {
      totalUsers: await db.user.count(),
      premiumUsers: await db.user.count({
        where: { isPremiumUnlocked: true },
      }),
      adminGrantedUsers: await db.user.count({
        where: { adminGrantedFreeAccess: true },
      }),
      totalAdmins: await db.user.count({
        where: { isAdmin: true },
      }),
      totalPayments: await db.payment.count(),
      completedPayments: await db.payment.count({
        where: { status: "COMPLETED" },
      }),
      totalRevenue: await db.payment.aggregate({
        where: { status: "COMPLETED" },
        _sum: { amount: true },
      }),
    };

    return stats;
  } catch (error) {
    console.error("[ADMIN_STATS_ERROR]", error);
    throw new Error("Failed to fetch admin stats");
  }
}
