import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";

export async function POST(request) {
  try {
    // 1. Verify admin
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const adminUser = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!adminUser || !adminUser.isAdmin) {
      return NextResponse.json(
        { error: "Only admins can revoke access" },
        { status: 403 }
      );
    }

    // 2. Get target user
    const { userId: targetUserId } = await request.json();

    if (!targetUserId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    const targetUser = await db.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "Target user not found" },
        { status: 404 }
      );
    }

    // 3. Revoke access
    const updated = await db.user.update({
      where: { id: targetUserId },
      data: {
        adminGrantedFreeAccess: false,
        adminAccessRevokedAt: new Date(),
      },
    });

    console.log(
      `[ADMIN_REVOKE] Admin ${adminUser.email} revoked free access from ${targetUser.email}`
    );

    return NextResponse.json({
      success: true,
      message: `Access revoked from ${targetUser.email}`,
      user: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
      },
    });
  } catch (error) {
    console.error("[REVOKE_ACCESS_ERROR]", error);
    return NextResponse.json(
      { error: error.message || "Failed to revoke access" },
      { status: 500 }
    );
  }
}
