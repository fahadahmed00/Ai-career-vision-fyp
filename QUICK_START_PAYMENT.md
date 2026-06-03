# Quick Start: Payment Feature

## What's New?

Your interview feature now includes **2 free attempts** with an option to unlock **premium for $29.99** to get unlimited attempts.

## For Users

### How It Works
1. **Free Attempts**: Get 2 free interview attempts
2. **Hit Limit**: After 2 attempts, see "Unlock Premium" button
3. **Payment**: Enter card details securely
4. **Unlimited**: Practice unlimited interviews after payment

### For Testing
Use card: `4242 4242 4242 4242` (test mode)

---

## For Developers

### ✅ What's Implemented

#### Database
- ✅ New `Payment` model for tracking transactions
- ✅ Updated `MockInterview` with attempt tracking
- ✅ `PaymentStatus` enum (PENDING, COMPLETED, FAILED, CANCELLED)

#### APIs
- ✅ POST `/api/payments/create-payment-intent` - Create Stripe payment
- ✅ POST `/api/payments/webhook` - Handle payment events

#### Frontend
- ✅ Premium unlock modal with card input
- ✅ Stripe provider wrapper
- ✅ Attempt counter display
- ✅ Payment status UI

#### Backend Logic
- ✅ Server actions for payment/attempt management
- ✅ Stripe webhook integration
- ✅ Payment history storage

### 🚀 Quick Setup

**Step 1: Install Packages**
```bash
npm install @stripe/react-stripe-js @stripe/js
```

**Step 2: Add Environment Variables** (`.env.local`)
```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

**Step 3: Run Migration**
```bash
npx prisma migrate dev
```

**Step 4: Setup Webhook**
- Go to Stripe Dashboard → Webhooks
- Add endpoint: `https://yourdomain.com/api/payments/webhook`
- Select events: payment_intent.succeeded, payment_failed, canceled, charge.succeeded
- Copy signing secret to env

**Step 5: Test**
- Take 2 interviews to see payment prompt
- Use test card: `4242 4242 4242 4242`

---

## File Changes

### New Files
```
/app/api/payments/create-payment-intent/route.js
/app/api/payments/webhook/route.js
/app/(main)/mock-interview/_components/premium-payment-modal.jsx
/app/(main)/mock-interview/_components/stripe-provider.jsx
/actions/payment.js
PAYMENT_FEATURE.md
PAYMENT_SETUP.js
```

### Modified Files
```
/prisma/schema.prisma (MockInterview, added Payment model)
/app/(main)/mock-interview/[id]/page.jsx (added StripeProvider)
/app/(main)/mock-interview/_components/agent.jsx (added payment logic)
```

---

## Key Features

| Feature | Details |
|---------|---------|
| **Attempt Tracking** | Counts attempts per interview session |
| **Free Tier** | 2 attempts included |
| **Premium Price** | $29.99 one-time |
| **Payment Method** | Card via Stripe |
| **Database** | Full payment history stored |
| **Security** | PCI compliant (Stripe handles cards) |
| **Webhook** | Real-time payment confirmation |

---

## Testing Checklist

- [ ] Can take 2 free interviews
- [ ] "Unlock Premium" button appears after 2 attempts
- [ ] Payment modal opens and accepts card input
- [ ] Test card payment succeeds
- [ ] Premium unlock confirmed in UI
- [ ] Payment record visible in database
- [ ] Can take unlimited interviews after unlock
- [ ] Webhook confirms payment in logs

---

## Troubleshooting

**"Payment intent failed"**
→ Check STRIPE_SECRET_KEY is set and in test mode

**"Webhook not triggering"**
→ Verify webhook URL is public and signing secret matches

**"User can't take interview"**
→ Check attemptCount is being incremented in database

**"Payment modal doesn't appear"**
→ Ensure StripeProvider wraps the interview component

---

## Next Steps (Optional Enhancements)

- Add refund functionality
- Implement subscription plans
- Add promotional codes
- Support multiple payment methods
- Add payment analytics
- Create admin dashboard

---

## Documentation Files

- **PAYMENT_FEATURE.md** - Complete technical documentation
- **PAYMENT_SETUP.js** - Setup reference guide
- **this file** - Quick start guide

---

**Ready to go!** 🎉  
Follow the setup steps above and you're all set.
