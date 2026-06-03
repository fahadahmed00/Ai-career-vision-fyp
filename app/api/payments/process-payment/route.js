import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";

export async function POST(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { amount, paymentMethod, phoneNumber } = await request.json();

    // Validate input
    if (!amount || amount < 100) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    if (!["jazzcash", "easypaisa", "visa"].includes(paymentMethod)) {
      return NextResponse.json({ error: "Invalid payment method" }, { status: 400 });
    }

    // Create payment record
    const payment = await db.payment.create({
      data: {
        userId: user.id,
        amount,
        currency: paymentMethod === "visa" ? "USD" : "PKR",
        paymentMethod,
        transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        status: "PENDING",
        phoneNumber: phoneNumber || undefined,
        description: "Premium Interview Feature - Unlimited Attempts",
      },
    });

    // Return payment details
    return NextResponse.json({
      success: true,
      paymentId: payment.id,
      transactionId: payment.transactionId,
      amount: payment.amount,
      currency: payment.currency,
      paymentMethod: payment.paymentMethod,
      redirectUrl: getPaymentRedirectUrl(paymentMethod, payment),
    });
  } catch (error) {
    console.error("Payment Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process payment" },
      { status: 500 }
    );
  }
}

function getPaymentRedirectUrl(method, payment) {
  switch (method) {
    case "jazzcash":
      // JazzCash API endpoint
      return `/payment/jazzcash?id=${payment.id}&txn=${payment.transactionId}`;
    case "easypaisa":
      // EasyPaisa API endpoint
      return `/payment/easypaisa?id=${payment.id}&txn=${payment.transactionId}`;
    case "visa":
      // Visa/Card payment endpoint
      return `/payment/visa?id=${payment.id}&txn=${payment.transactionId}`;
    default:
      return null;
  }
}
