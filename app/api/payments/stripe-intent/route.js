import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import Stripe from "stripe";
import { db } from "@/lib/prisma";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(request) {
  try {
    // 1. Authenticate user
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Get user from database
    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { amount, currency = "usd" } = await request.json();

    // 3. Validate amount
    if (!amount || amount < 1) {
      return NextResponse.json(
        { error: "Invalid amount. Minimum is $1 USD" },
        { status: 400 }
      );
    }

    // 4. Create Stripe payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: currency.toLowerCase(),
      description: `Premium Interview Feature - Account ${user.email}`,
      metadata: {
        userId: user.id,
        clerkUserId: userId,
        userEmail: user.email,
        purpose: "premium-unlock",
      },
      // Security: Automatic confirmation is disabled - requires client confirmation
      automatic_payment_methods: {
        enabled: true,
      },
    });

    // 5. Create payment record in database (PENDING status)
    const payment = await db.payment.create({
      data: {
        userId: user.id,
        amount: amount,
        currency: currency.toUpperCase(),
        paymentMethod: "visa",
        transactionId: paymentIntent.id, // Stripe Payment Intent ID
        status: "PENDING",
        description: `Stripe Payment Intent - ${paymentIntent.id}`,
      },
    });

    // 6. Return client secret (frontend needs this to confirm payment)
    return NextResponse.json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentId: payment.id,
      paymentIntentId: paymentIntent.id,
      amount: amount,
      currency: currency.toUpperCase(),
    });
  } catch (error) {
    console.error("[STRIPE_INTENT_ERROR]", error);

    // Handle Stripe-specific errors
    if (error.type === "StripeCardError") {
      return NextResponse.json(
        { error: `Card error: ${error.message}` },
        { status: 400 }
      );
    } else if (error.type === "StripeInvalidRequestError") {
      return NextResponse.json(
        { error: `Invalid request: ${error.message}` },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || "Failed to create payment intent" },
      { status: 500 }
    );
  }
}
