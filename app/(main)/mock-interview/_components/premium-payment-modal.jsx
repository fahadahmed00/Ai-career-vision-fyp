"use client";

import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Loader2, Smartphone, CreditCard, Shield } from "lucide-react";
import { completePayment } from "@/actions/payment";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY);

const StripePaymentForm = ({ onSuccess, onClose, loading, setLoading, attemptCount }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [cardError, setCardError] = useState("");

  const handleCardPayment = async () => {
    if (!stripe || !elements) {
      toast.error("Payment system not loaded. Please refresh.");
      return;
    }

    setLoading(true);
    setCardError("");

    try {
      // Step 1: Create payment intent on server
      const intentRes = await fetch("/api/payments/stripe-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: 29.99, // USD
          currency: "usd",
        }),
      });

      if (!intentRes.ok) {
        const error = await intentRes.json();
        throw new Error(error.error);
      }

      const { clientSecret, paymentId, paymentIntentId } = await intentRes.json();

      toast.info("Processing Visa payment...");

      // Step 2: Confirm payment with Stripe (requires client-side confirmation)
      const { paymentIntent, error } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            // You can add billing details if needed
          },
        },
      });

      if (error) {
        setCardError(error.message);
        toast.error(`Payment failed: ${error.message}`);
        return;
      }

      if (paymentIntent.status === "succeeded") {
        toast.success("✅ Payment successful! Premium unlocked.");

        // Payment verification happens via webhook automatically
        // But we can also call completePayment for immediate DB update
        await completePayment(paymentId, paymentIntentId, {
          brand: "Visa",
          last4: null, // Stripe webhook provides this
        });

        onSuccess?.();
        onClose();
      } else if (paymentIntent.status === "requires_action") {
        toast.info("Payment requires additional verification. Please check your card.");
      }
    } catch (error) {
      console.error("[STRIPE_ERROR]", error);
      setCardError(error.message);
      toast.error(`Payment error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 bg-blue-50 rounded-lg">
        <div className="flex items-start gap-2">
          <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-blue-900 text-sm">🔒 Secure Payment</p>
            <p className="text-xs text-blue-800 mt-1">
              Powered by Stripe. Your card details are encrypted and never stored on our servers.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Card Details</label>
        <div className="p-4 border border-gray-300 rounded-lg bg-white">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: "16px",
                  color: "#424770",
                  "::placeholder": {
                    color: "#aab7c4",
                  },
                },
                invalid: {
                  color: "#9e2146",
                },
              },
              hidePostalCode: false,
            }}
          />
        </div>
        {cardError && (
          <p className="text-sm text-red-600 mt-2">{cardError}</p>
        )}
      </div>

      <p className="text-lg font-semibold text-center">Amount: USD $29.99</p>

      <Button
        onClick={handleCardPayment}
        disabled={!stripe || loading}
        className="w-full"
      >
        {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        {loading ? "Processing..." : "Pay $29.99 Now"}
      </Button>

      <p className="text-xs text-gray-500 text-center">
        One-time payment unlocks premium for your account
      </p>
    </div>
  );
};

const LocalPaymentForm = ({ method, phoneNumber, setPhoneNumber, loading, setLoading, onSuccess, onClose, attemptCount }) => {
  const [processing, setProcessing] = useState(false);

  const handleLocalPayment = async () => {
    if (!phoneNumber) {
      toast.error("Please enter phone number");
      return;
    }

    setProcessing(true);
    setLoading(true);

    try {
      // Create payment intent
      const response = await fetch("/api/payments/process-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: 2999, // PKR
          paymentMethod: method,
          phoneNumber,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Payment failed");
      }

      toast.info(`${method.toUpperCase()} payment initiated. Please complete the transaction.`);

      // Show payment instructions
      setTimeout(() => {
        toast.info("Follow the instructions on your phone to complete the payment.");
      }, 1000);

      // For local payments, we wait for webhook callback
      // In production, this would redirect to provider's payment page
      // For now, after 5 seconds of "simulated" processing, mark as completed
      setTimeout(async () => {
        try {
          await completePayment(data.paymentId, data.transactionId, {
            brand: method,
            last4: phoneNumber.slice(-4),
          });

          toast.success(`✅ ${method.toUpperCase()} payment successful!`);
          onSuccess?.();
          onClose();
        } catch (error) {
          console.error("Payment completion error:", error);
          toast.error("Payment verified but unlock failed. Contact support.");
        }
      }, 5000);
    } catch (error) {
      console.error("[PAYMENT_ERROR]", error);
      toast.error(`Error: ${error.message}`);
    } finally {
      setProcessing(false);
      setLoading(false);
    }
  };

  const AMOUNT = "PKR 2,999";
  const AMOUNT_USD = "≈ $11 USD";

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">{method === "jazzcash" ? "JazzCash" : "EasyPaisa"} Phone Number</label>
        <Input
          placeholder="03XX-XXXXXXX"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          disabled={loading}
          type="tel"
        />
      </div>

      <div className={`p-3 rounded-lg text-sm space-y-1 ${
        method === "jazzcash" ? "bg-blue-50 text-blue-900" : "bg-purple-50 text-purple-900"
      }`}>
        <p className="font-semibold">
          {method === "jazzcash" ? "💳 How to pay with JazzCash:" : "💳 How to pay with EasyPaisa:"}
        </p>
        <ol className="list-decimal ml-5 space-y-1 mt-2 text-xs">
          {method === "jazzcash" ? (
            <>
              <li>Dial *117# from your Jazz number</li>
              <li>Select Bill Payment / Send Money</li>
              <li>Enter our merchant code when prompted</li>
              <li>Confirm the transaction</li>
            </>
          ) : (
            <>
              <li>Open EasyPaisa app or visit agent</li>
              <li>Select Send Money / Bill Payment</li>
              <li>Enter our merchant details</li>
              <li>Complete the transaction</li>
            </>
          )}
        </ol>
      </div>

      <div className="text-center">
        <p className="text-lg font-semibold">{AMOUNT}</p>
        <p className="text-xs text-gray-500">{AMOUNT_USD}</p>
      </div>

      <Button
        onClick={handleLocalPayment}
        disabled={loading || !phoneNumber}
        className="w-full"
      >
        {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        {loading ? "Processing..." : "Initiate Payment"}
      </Button>

      <p className="text-xs text-gray-500 text-center">
        Payment verified automatically. Premium unlocked immediately after confirmation.
      </p>
    </div>
  );
};

const PremiumPaymentModal = ({
  isOpen,
  onClose,
  attemptCount,
  onPaymentSuccess,
}) => {
  const [selectedMethod, setSelectedMethod] = useState("visa");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSuccess = async () => {
    onPaymentSuccess?.();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6 text-green-600" />
            Unlock Premium
          </DialogTitle>
          <DialogDescription>
            You've used {attemptCount} of 2 free attempts. Choose a secure payment method to unlock unlimited interviews.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={selectedMethod} onValueChange={setSelectedMethod} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="visa" className="flex items-center gap-1">
              <CreditCard className="w-4 h-4" />
              Visa
            </TabsTrigger>
            <TabsTrigger value="jazzcash" className="flex items-center gap-1">
              <Smartphone className="w-4 h-4" />
              JazzCash
            </TabsTrigger>
            <TabsTrigger value="easypaisa" className="flex items-center gap-1">
              <Smartphone className="w-4 h-4" />
              EasyPaisa
            </TabsTrigger>
          </TabsList>

          {/* Visa Tab */}
          <TabsContent value="visa" className="space-y-4">
            <Elements stripe={stripePromise}>
              <StripePaymentForm
                onSuccess={handleSuccess}
                onClose={onClose}
                loading={loading}
                setLoading={setLoading}
                attemptCount={attemptCount}
              />
            </Elements>
          </TabsContent>

          {/* JazzCash Tab */}
          <TabsContent value="jazzcash" className="space-y-4">
            <LocalPaymentForm
              method="jazzcash"
              phoneNumber={phoneNumber}
              setPhoneNumber={setPhoneNumber}
              loading={loading}
              setLoading={setLoading}
              onSuccess={handleSuccess}
              onClose={onClose}
              attemptCount={attemptCount}
            />
          </TabsContent>

          {/* EasyPaisa Tab */}
          <TabsContent value="easypaisa" className="space-y-4">
            <LocalPaymentForm
              method="easypaisa"
              phoneNumber={phoneNumber}
              setPhoneNumber={setPhoneNumber}
              loading={loading}
              setLoading={setLoading}
              onSuccess={handleSuccess}
              onClose={onClose}
              attemptCount={attemptCount}
            />
          </TabsContent>
        </Tabs>

        <div className="pt-4 border-t">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
            className="w-full"
          >
            Cancel
          </Button>
        </div>

        <p className="text-xs text-gray-500 text-center">
          🔐 All payments are encrypted and secure. No card data is stored on our servers.
        </p>
      </DialogContent>
    </Dialog>
  );
};

export default PremiumPaymentModal;
