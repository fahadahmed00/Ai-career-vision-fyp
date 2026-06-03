import { NextResponse } from "next/server";
import { db } from "@/lib/prisma";

export async function POST(request) {
  try {
    const body = await request.json();
    const { paymentId, transactionId, status, paymentMethod, cardDetails } = body;

    if (!paymentId || !transactionId || !status) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Find payment record
    const payment = await db.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    // Update payment status
    if (status === "completed" || status === "success") {
      const updatedPayment = await db.payment.update({
        where: { id: paymentId },
        data: {
          status: "COMPLETED",
          transactionId,
          cardBrand: cardDetails?.brand || null,
          cardLast4: cardDetails?.last4 || null,
        },
      });

      // Update interview to premium if applicable
      if (updatedPayment.interviewId) {
        await db.mockInterview.update({
          where: { id: updatedPayment.interviewId },
          data: {
            isPremium: true,
            paymentId: updatedPayment.id,
          },
        });
      }

      return NextResponse.json({
        success: true,
        message: "Payment completed successfully",
        paymentId: updatedPayment.id,
      });
    } else if (status === "failed" || status === "error") {
      await db.payment.update({
        where: { id: paymentId },
        data: {
          status: "FAILED",
        },
      });

      return NextResponse.json({
        success: false,
        message: "Payment failed",
      });
    } else if (status === "cancelled") {
      await db.payment.update({
        where: { id: paymentId },
        data: {
          status: "CANCELLED",
        },
      });

      return NextResponse.json({
        success: false,
        message: "Payment cancelled",
      });
    }

    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  } catch (error) {
    console.error("Payment Callback Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process callback" },
      { status: 500 }
    );
  }
}
