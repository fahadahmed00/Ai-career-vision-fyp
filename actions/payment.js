"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

// Get user's free attempt count (0-2)
export async function getUserFreeAttempts() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return user.freeAttempts;
}

// Increment user's free attempt count (globally)
export async function incrementUserAttempt() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  try {
    const updated = await db.user.update({
      where: { id: user.id },
      data: {
        freeAttempts: {
          increment: 1,
        },
      },
    });

    console.log(`User ${user.id} free attempts incremented to ${updated.freeAttempts}`);
    return updated.freeAttempts;
  } catch (error) {
    console.error("Error incrementing user attempt:", error);
    throw new Error("Failed to increment interview attempt count");
  }
}

// Check if user can do free interview (has attempts left and no premium)
export async function canUserDoFreeInterview() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  // Can do free interview if: has free attempts left AND not premium unlocked
  return user.freeAttempts < 2 && !user.isPremiumUnlocked;
}

// Check if payment is required (2+ attempts AND not premium AND not admin-granted)
export async function checkPremiumUnlockRequired() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  // Premium required if:
  // - Used 2 free attempts AND
  // - NOT premium unlocked AND
  // - NOT admin granted free access
  return (
    user.freeAttempts >= 2 &&
    !user.isPremiumUnlocked &&
    !user.adminGrantedFreeAccess
  );
}

// Get interview attempt count (for backwards compatibility)
export async function getInterviewAttempts(interviewId) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  // Return the user's global free attempt count
  return user.freeAttempts;
}

// Increment interview attempt (for backwards compatibility)
export async function incrementInterviewAttempt(interviewId) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  try {
    const updated = await db.user.update({
      where: { id: user.id },
      data: {
        freeAttempts: {
          increment: 1,
        },
      },
    });

    console.log(`User ${user.id} free attempts incremented to ${updated.freeAttempts}`);
    return updated.freeAttempts;
  } catch (error) {
    console.error("Error incrementing attempt:", error);
    throw new Error("Failed to increment interview attempt count");
  }
}

// Get user's premium status
export async function getUserPremiumStatus() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return {
    isPremiumUnlocked: user.isPremiumUnlocked,
    freeAttempts: user.freeAttempts,
    canDoFreeInterview: user.freeAttempts < 2 && !user.isPremiumUnlocked,
  };
}

// Get user's payment history
export async function getUserPaymentHistory() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const payments = await db.payment.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return payments;
}

// Get payment by ID
export async function getPaymentDetails(paymentId) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const payment = await db.payment.findUnique({
    where: { id: paymentId },
  });

  if (!payment || payment.userId !== user.id) {
    throw new Error("Payment not found or unauthorized");
  }

  return payment;
}

// Create payment intent for JazzCash/EasyPaisa/Visa
export async function createPaymentIntent(amount, paymentMethod, phoneNumber = null) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  if (!amount || amount < 100) {
    throw new Error("Invalid amount");
  }

  if (!["jazzcash", "easypaisa", "visa"].includes(paymentMethod)) {
    throw new Error("Invalid payment method");
  }

  try {
    // Create payment record for account unlock
    const payment = await db.payment.create({
      data: {
        userId: user.id,
        amount,
        currency: paymentMethod === "visa" ? "USD" : "PKR",
        paymentMethod,
        transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        status: "PENDING",
        phoneNumber: phoneNumber ? phoneNumber : undefined,
        description: "Premium Interview Feature - Unlimited Attempts for Account",
      },
    });

    return {
      paymentId: payment.id,
      transactionId: payment.transactionId,
      amount,
      paymentMethod,
    };
  } catch (error) {
    console.error("Error creating payment:", error);
    throw new Error("Failed to create payment");
  }
}

// Complete payment and unlock premium for account
export async function completePayment(paymentId, transactionId, cardDetails = null) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  try {
    // Mark payment as completed
    const payment = await db.payment.update({
      where: { id: paymentId },
      data: {
        status: "COMPLETED",
        transactionId,
        cardBrand: cardDetails?.brand || null,
        cardLast4: cardDetails?.last4 || null,
      },
    });

    // Unlock premium for the entire user account
    const updatedUser = await db.user.update({
      where: { id: user.id },
      data: {
        isPremiumUnlocked: true,
      },
    });

    console.log(`User ${user.id} premium unlocked via payment ${paymentId}`);

    return {
      payment,
      userStatus: {
        isPremiumUnlocked: updatedUser.isPremiumUnlocked,
        freeAttempts: updatedUser.freeAttempts,
      },
    };
  } catch (error) {
    console.error("Error completing payment:", error);
    throw new Error("Failed to complete payment");
  }
}

// Handle failed payment
export async function failPayment(paymentId, reason) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  try {
    const payment = await db.payment.update({
      where: { id: paymentId },
      data: {
        status: "FAILED",
        description: reason || "Payment failed",
      },
    });

    return payment;
  } catch (error) {
    console.error("Error failing payment:", error);
    throw new Error("Failed to update payment status");
  }
}
