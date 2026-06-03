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
        { error: "Only admins can grant access" },
        { status: 403 }
      );
    }

    // 2. Get target user by email
    const { email, reason } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    const targetUser = await db.user.findUnique({
      where: { email },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "User not found with that email" },
        { status: 404 }
      );
    }

    // 3. Grant access
    const updated = await db.user.update({
      where: { id: targetUser.id },
      data: {
        adminGrantedFreeAccess: true,
        adminGrantedBy: adminUser.id,
        adminGrantedAt: new Date(),
        isPremiumUnlocked: true,
      },
    });

    console.log(
      `[ADMIN_GRANT] Admin ${adminUser.email} granted free access to ${targetUser.email}. Reason: ${reason}`
    );

    return NextResponse.json({
      success: true,
      message: `Free access granted to ${targetUser.email}`,
      user: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        adminGrantedAt: updated.adminGrantedAt,
      },
    });
  } catch (error) {
    console.error("[GRANT_ACCESS_ERROR]", error);
    return NextResponse.json(
      { error: error.message || "Failed to grant access" },
      { status: 500 }
    );
  }
}
