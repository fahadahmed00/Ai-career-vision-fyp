import { NextResponse } from "next/server";
import Stripe from "stripe";
import { db } from "@/lib/prisma";
import crypto from "crypto";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(request) {
  try {
    // 1. Get raw body for signature verification
    const body = await request.text();
    const signature = request.headers.get("stripe-signature");

    // 2. Verify webhook signature (SECURITY: Prevents tampering)
    let event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error("[WEBHOOK_VERIFICATION_ERROR]", err.message);
      return NextResponse.json(
        { error: `Webhook signature verification failed: ${err.message}` },
        { status: 400 }
      );
    }

    console.log(`[STRIPE_WEBHOOK] Event type: ${event.type}`);

    // 3. Handle different event types
    switch (event.type) {
      case "payment_intent.succeeded":
        return handlePaymentSuccess(event.data.object);

      case "payment_intent.payment_failed":
        return handlePaymentFailed(event.data.object);

      case "payment_intent.canceled":
        return handlePaymentCanceled(event.data.object);

      case "charge.dispute.created":
        return handleDispute(event.data.object);

      default:
        console.log(`[STRIPE_WEBHOOK] Unhandled event type: ${event.type}`);
        return NextResponse.json({ received: true });
    }
  } catch (error) {
    console.error("[WEBHOOK_ERROR]", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

// ============== PAYMENT SUCCESS ==============
async function handlePaymentSuccess(paymentIntent) {
  try {
    const { id: stripePaymentIntentId, metadata, charges } = paymentIntent;
    const { userId } = metadata;

    console.log(`[PAYMENT_SUCCESS] User: ${userId}, Stripe ID: ${stripePaymentIntentId}`);

    // 1. Find payment in database
    const payment = await db.payment.findUnique({
      where: { transactionId: stripePaymentIntentId },
    });

    if (!payment) {
      console.error(`[PAYMENT_SUCCESS] Payment not found for: ${stripePaymentIntentId}`);
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    // 2. Update payment status
    await db.payment.update({
      where: { id: payment.id },
      data: {
        status: "COMPLETED",
        cardBrand: charges.data[0]?.payment_method_details?.card?.brand || "visa",
        cardLast4: charges.data[0]?.payment_method_details?.card?.last4 || null,
      },
    });

    // 3. Unlock premium for user account
    const updatedUser = await db.user.update({
      where: { id: userId },
      data: {
        isPremiumUnlocked: true,
      },
    });

    console.log(`[PREMIUM_UNLOCKED] User: ${userId}`);

    // 4. Log transaction for audit
    console.log(`[TRANSACTION_COMPLETE] ${stripePaymentIntentId} | User: ${userId} | Amount: ${paymentIntent.amount / 100} ${paymentIntent.currency.toUpperCase()}`);

    return NextResponse.json({ success: true, action: "premium_unlocked" });
  } catch (error) {
    console.error("[PAYMENT_SUCCESS_ERROR]", error);
    return NextResponse.json(
      { error: "Failed to process payment success" },
      { status: 500 }
    );
  }
}

// ============== PAYMENT FAILED ==============
async function handlePaymentFailed(paymentIntent) {
  try {
    const { id: stripePaymentIntentId, last_payment_error, metadata } = paymentIntent;
    const { userId } = metadata;

    console.log(
      `[PAYMENT_FAILED] User: ${userId}, Reason: ${last_payment_error?.message}`
    );

    // Update payment status
    await db.payment.update({
      where: { transactionId: stripePaymentIntentId },
      data: {
        status: "FAILED",
        description: `Payment failed: ${last_payment_error?.message}`,
      },
    });

    // Log failed transaction
    console.log(
      `[TRANSACTION_FAILED] ${stripePaymentIntentId} | Reason: ${last_payment_error?.message}`
    );

    return NextResponse.json({ success: true, action: "payment_failed" });
  } catch (error) {
    console.error("[PAYMENT_FAILED_ERROR]", error);
    return NextResponse.json(
      { error: "Failed to process payment failure" },
      { status: 500 }
    );
  }
}

// ============== PAYMENT CANCELED ==============
async function handlePaymentCanceled(paymentIntent) {
  try {
    const { id: stripePaymentIntentId, metadata } = paymentIntent;
    const { userId } = metadata;

    console.log(`[PAYMENT_CANCELED] User: ${userId}`);

    // Update payment status
    await db.payment.update({
      where: { transactionId: stripePaymentIntentId },
      data: {
        status: "CANCELLED",
      },
    });

    return NextResponse.json({ success: true, action: "payment_canceled" });
  } catch (error) {
    console.error("[PAYMENT_CANCELED_ERROR]", error);
    return NextResponse.json(
      { error: "Failed to process payment cancellation" },
      { status: 500 }
    );
  }
}

// ============== DISPUTE HANDLING ==============
async function handleDispute(dispute) {
  try {
    const { id: disputeId, charge: chargeId } = dispute;

    console.log(
      `[DISPUTE_ALERT] Dispute ID: ${disputeId} for charge: ${chargeId}`
    );

    // Find related payment
    const charge = await stripe.charges.retrieve(chargeId);
    const paymentIntentId = charge.payment_intent;

    if (paymentIntentId) {
      await db.payment.update({
        where: { transactionId: paymentIntentId },
        data: {
          status: "FAILED",
          description: `Dispute filed: ${disputeId}`,
        },
      });

      // TODO: Send alert email to admin
      console.log(`[ADMIN_ALERT] Dispute filed for payment: ${paymentIntentId}`);
    }

    return NextResponse.json({ success: true, action: "dispute_logged" });
  } catch (error) {
    console.error("[DISPUTE_HANDLER_ERROR]", error);
    return NextResponse.json(
      { error: "Failed to process dispute" },
      { status: 500 }
    );
  }
}
