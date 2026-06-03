/**
 * PAYMENT FEATURE SETUP GUIDE
 * 
 * This document outlines the payment integration for the interview feature.
 * Follow these steps to complete the setup:
 * 
 * 1. INSTALL DEPENDENCIES
 * ========================
 * Run the following command to install Stripe React components:
 * npm install @stripe/react-stripe-js @stripe/js
 * 
 * 2. ENVIRONMENT VARIABLES
 * ========================
 * Add these to your .env.local file:
 * 
 * # Stripe Keys (get from https://dashboard.stripe.com/apikeys)
 * NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxx
 * STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxx
 * STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
 * 
 * 3. DATABASE MIGRATION
 * =====================
 * Run the Prisma migration to create new tables:
 * npx prisma migrate dev --name add_payment_features
 * 
 * 4. STRIPE WEBHOOK SETUP
 * =======================
 * In Stripe Dashboard:
 * 1. Go to Developers > Webhooks
 * 2. Click "Add endpoint"
 * 3. Set endpoint URL to: https://yourdomain.com/api/payments/webhook
 * 4. Select events:
 *    - payment_intent.succeeded
 *    - payment_intent.payment_failed
 *    - payment_intent.canceled
 *    - charge.succeeded
 * 5. Copy the signing secret and add to STRIPE_WEBHOOK_SECRET
 * 
 * 5. FEATURES IMPLEMENTED
 * =======================
 * 
 * Payment Features:
 * - Track interview attempts (free tier: 2 attempts)
 * - Payment gateway integration via Stripe
 * - Secure card payment processing
 * - Premium unlock system ($29.99 one-time)
 * - Payment history saved to database
 * - Card details stored (last 4 digits, brand)
 * - Webhook integration for payment updates
 * 
 * Database Models:
 * - Payment: Stores payment records with Stripe integration
 * - MockInterview: Updated with attemptCount and isPremium fields
 * 
 * Components:
 * - PremiumPaymentModal: Card payment UI
 * - StripeProvider: Wraps interview session with Stripe Elements
 * 
 * Actions:
 * - Payment actions in /actions/payment.js
 * - API routes for payment in /app/api/payments/
 * 
 * 6. TESTING
 * ==========
 * Use these test card numbers:
 * - Successful payment: 4242 4242 4242 4242
 * - Requires authentication: 4000 0027 6000 3184
 * - Card declined: 4000 0000 0000 0002
 * 
 * Expiry: Any future date
 * CVC: Any 3 digits
 * 
 * 7. PAYMENT FLOW
 * ================
 * 1. User takes interview attempt
 * 2. Attempt count is incremented
 * 3. After 2 free attempts, payment prompt shows
 * 4. User enters card details in secure modal
 * 5. Payment is processed through Stripe
 * 6. On success: Interview unlocked to premium, attempt count reset
 * 7. Webhook confirms payment and updates database
 * 
 * 8. MONITORING
 * ==============
 * Check payments in Stripe Dashboard:
 * - View all transactions
 * - Refund payments if needed
 * - Monitor payment failures
 * - Check webhook deliveries for debugging
 */

export const PAYMENT_SETUP = {
  features: {
    attemptTracking: "Tracks free attempts per interview",
    premiumPrice: 2999, // $29.99 in cents
    freeAttempts: 2,
    paymentProvider: "Stripe",
  },
  
  stripeEvents: {
    paymentSucceeded: "payment_intent.succeeded",
    paymentFailed: "payment_intent.payment_failed",
    paymentCancelled: "payment_intent.canceled",
    chargeSucceeded: "charge.succeeded",
  },
  
  apiEndpoints: {
    createPaymentIntent: "/api/payments/create-payment-intent",
    webhook: "/api/payments/webhook",
  },
  
  requiredEnvVars: [
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
    "STRIPE_SECRET_KEY",
    "STRIPE_WEBHOOK_SECRET",
  ],
};
