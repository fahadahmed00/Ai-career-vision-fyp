# Payment Feature Documentation

## Overview

The interview feature now includes a payment system that allows users to upgrade to premium after 2 free attempts. This document provides complete setup and implementation details.

## Features

### Free Tier
- **2 free interview attempts** per session
- Full access to interview questions and feedback
- Standard AI feedback analysis

### Premium Tier ($29.99 one-time)
- **Unlimited interview attempts** for that session
- All free tier features
- Persisted premium status in database
- Payment history tracking

## System Architecture

### Database Models

#### Payment Model
Stores all payment transactions with Stripe integration:
```javascript
model Payment {
  id                String         // Primary key
  userId            String         // Link to user
  amount            Float          // Amount in dollars
  currency          String         // Currency code (e.g., "usd")
  stripePaymentId   String         // Stripe Payment Intent ID
  stripeCustomerId  String         // Stripe Customer ID
  status            PaymentStatus  // PENDING, COMPLETED, FAILED, CANCELLED
  cardBrand         String         // Card brand (visa, mastercard, etc)
  cardLast4         String         // Last 4 digits of card
  interviewId       String         // Associated interview
  description       String         // Payment description
  createdAt         DateTime       // Timestamp
  updatedAt         DateTime       // Last update
}
```

#### MockInterview Updates
```javascript
model MockInterview {
  // ... existing fields ...
  attemptCount  Int       @default(0)     // Number of attempts made
  isPremium     Boolean   @default(false) // Premium unlocked
  paymentId     String?                   // Link to payment if premium
  payment       Payment?  @relation(...)
}
```

## API Endpoints

### 1. Create Payment Intent
**POST** `/api/payments/create-payment-intent`

Creates a Stripe PaymentIntent and saves to database.

Request:
```javascript
{
  amount: 2999,           // Amount in cents
  interviewId: "xxx",     // Interview ID
  description: "Premium Interview Feature"
}
```

Response:
```javascript
{
  clientSecret: "pi_...",      // For Stripe.js
  paymentId: "xxx",            // Database record ID
  stripePaymentId: "pi_..."    // Stripe payment intent ID
}
```

### 2. Webhook Handler
**POST** `/api/payments/webhook`

Handles Stripe events:
- `payment_intent.succeeded` - Updates payment status, unlocks premium
- `payment_intent.payment_failed` - Marks payment as failed
- `payment_intent.canceled` - Marks payment as cancelled
- `charge.succeeded` - Saves card details

## Server Actions

Located in `/actions/payment.js`:

```javascript
// Get current attempt count
await getInterviewAttempts(interviewId)

// Increment attempt counter
await incrementInterviewAttempt(interviewId)

// Check if premium is needed
await checkPremiumUnlockRequired(interviewId)

// Verify premium status
await isInterviewPremium(interviewId)

// Get user's payment history
await getUserPaymentHistory()

// Get single payment details
await getPaymentDetails(paymentId)
```

## Frontend Components

### PremiumPaymentModal
Secure card payment modal using Stripe Elements.

**Props:**
- `isOpen`: Boolean - Modal visibility
- `onClose`: Function - Close handler
- `interviewId`: String - Associated interview
- `attemptCount`: Number - Current attempt count
- `onPaymentSuccess`: Function - Success callback

### StripeProvider
Wraps interview session with Stripe Elements provider.

**Usage:**
```jsx
<StripeProvider>
  <InterviewSession />
</StripeProvider>
```

## Payment Flow

```
User Starts Interview
    ↓
Check attempt count
    ↓
Attempt Count < 2?
    ├─ Yes → Allow interview, increment counter
    │          ↓
    │       Attempt Count == 2?
    │          ├─ Yes → Show upgrade prompt
    │          └─ No → Continue
    │
    └─ No (≥ 2) → Check premium status
                      ├─ Premium? → Allow interview
                      └─ Not Premium? → Show payment modal
                                            ↓
                                    User enters card
                                            ↓
                                    Stripe processes payment
                                            ↓
                                    Webhook confirms success
                                            ↓
                                    Unlock premium, allow interview
```

## Setup Instructions

### 1. Install Dependencies
```bash
npm install @stripe/react-stripe-js @stripe/js
```

### 2. Create Prisma Migration
```bash
# Generate migration for new Payment model
npx prisma migrate dev --name add_payment_features

# Or manually create with:
npx prisma migrate dev
```

### 3. Configure Environment Variables
Add to `.env.local`:
```env
# Stripe API Keys (from https://dashboard.stripe.com/apikeys)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxx
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxx

# Webhook Secret (from webhook settings after setup)
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

### 4. Setup Stripe Webhook
1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigate to **Developers** → **Webhooks**
3. Click **Add endpoint**
4. Enter endpoint URL: `https://your-domain.com/api/payments/webhook`
5. Select events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `payment_intent.canceled`
   - `charge.succeeded`
6. Copy signing secret and add as `STRIPE_WEBHOOK_SECRET`

### 5. Test the Integration

#### Test Cards
Use these card numbers in test mode:

| Scenario | Card Number | CVC | Date |
|----------|------------|-----|------|
| Success | 4242 4242 4242 4242 | Any 3 digits | Any future date |
| Requires Auth | 4000 0027 6000 3184 | Any 3 digits | Any future date |
| Declined | 4000 0000 0000 0002 | Any 3 digits | Any future date |

#### Testing Steps
1. Start new interview: `/mock-interview/new`
2. Take 2 free practice attempts
3. Click "Unlock Premium" button
4. Enter test card details
5. Verify payment shows in Stripe Dashboard

## File Structure

```
app/
├── (main)/
│   └── mock-interview/
│       ├── [id]/
│       │   └── page.jsx (✓ Updated with premium UI)
│       └── _components/
│           ├── agent.jsx (✓ Updated with payment logic)
│           ├── premium-payment-modal.jsx (✓ New)
│           └── stripe-provider.jsx (✓ New)
├── api/
│   └── payments/
│       ├── create-payment-intent/
│       │   └── route.js (✓ New)
│       └── webhook/
│           └── route.js (✓ New)
├── actions/
│   ├── payment.js (✓ New)
│   └── mock-interview.js (existing)
├── prisma/
│   └── schema.prisma (✓ Updated)
└── PAYMENT_SETUP.js (✓ New - reference guide)
```

## Monitoring & Debugging

### Check Payment Status
- **Stripe Dashboard**: All transactions visible at dashboard.stripe.com
- **Database**: Query Payment table for user records
- **Logs**: Check Next.js server logs for errors

### Common Issues

**Payment fails with "Invalid API Key"**
- Verify `STRIPE_SECRET_KEY` is set correctly
- Use test key (starts with `sk_test_`)

**Webhook not triggering**
- Check webhook URL is publicly accessible
- Verify signing secret matches in code
- Check Stripe Dashboard → Webhooks for failed deliveries

**User can't unlock premium**
- Check Payment status is "COMPLETED"
- Verify webhook was triggered
- Check Interview record has paymentId and isPremium=true

## Security Considerations

✅ **Implemented:**
- PCI compliance via Stripe (no card data stored locally)
- Secure client secret handling
- Webhook signature verification
- User authorization checks on all endpoints
- CSRF protection via Next.js

⚠️ **Best Practices:**
- Never log or expose Stripe keys
- Always verify user ownership before granting access
- Use environment variables for all secrets
- Rotate webhook signing secret periodically
- Monitor failed payments and contact users

## Future Enhancements

- [ ] Multiple interview purchases
- [ ] Subscription model (monthly unlimited)
- [ ] Refund system
- [ ] Payment method saving for future purchases
- [ ] Email receipts
- [ ] Analytics dashboard
- [ ] Promotional codes/discounts
- [ ] Multi-currency support

## Support

For issues or questions:
1. Check Stripe Dashboard webhook logs
2. Review error logs in Next.js terminal
3. Verify all environment variables are set
4. Test with sample card numbers
5. Check database records with `npx prisma studio`

---

**Payment Feature Status:** ✅ Production Ready  
**Last Updated:** 2026-05-14  
**Stripe API Version:** Latest  
