"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import {
  CardElement,
  Elements,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import useRequest from "@/hooks/use-request";
import type { CurrentUser } from "@/lib/current-user";

const stripePromise = loadStripe(
  "pk_test_51UfSKfK1FxMRlOrq9g6M0rU00DlXam9I3dsSszIlZDz2mpVNGjwq3E0hkrc5cgiUdDYBAMT4kZtdHgm3IArzAHB800vdijBNZZ",
);

export default function PaymentForm({
  orderId,
  currentUser,
}: {
  orderId: string;
  currentUser: CurrentUser;
}) {
  return (
    <Elements stripe={stripePromise}>
      <CardPaymentForm orderId={orderId} currentUser={currentUser} />
    </Elements>
  );
}

function CardPaymentForm({
  orderId,
  currentUser,
}: {
  orderId: string;
  currentUser: CurrentUser;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [paid, setPaid] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);
  const router = useRouter();
  const { doRequest, errors, loading } = useRequest("/api/payments", "POST");

  const onSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCardError(null);
    if (!stripe || !elements) {
      return;
    }
    const card = elements.getElement(CardElement);
    if (!card) {
      return;
    }
    const { error, paymentMethod } = await stripe.createPaymentMethod({
      type: "card",
      card,
      billing_details: {
        email: currentUser?.email,
      },
    });
    if (error) {
      setCardError(error.message ?? "Card error");
      return;
    }
    if (!paymentMethod) {
      setCardError("Payment method was not created");
      return;
    }
    console.log("payment method:", paymentMethod);
    const response = await doRequest(
      { token: paymentMethod.id, orderId },
      {
        onSuccess: () => {
          setPaid(true);
          router.refresh();
        },
        onError: (requestErrors) => {
          console.log("errors:", requestErrors);
        },
      },
    );
    console.log("payment successful, response:", response);
  };

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="space-y-2">
        <Label>Card</Label>
        <div className="rounded-md border px-3 py-2">
          <CardElement
            options={{
              style: {
                base: { fontSize: "16px", color: "#111827" },
                invalid: { color: "#dc2626" },
              },
            }}
          />
        </div>
      </div>
      {cardError ? <p className="text-sm text-red-600">{cardError}</p> : null}
      {errors?.map((error) => (
        <p key={error.field ?? error.message} className="text-sm text-red-600">
          {error.message}
        </p>
      ))}
      {paid ? (
        <p className="text-sm text-green-600">Payment submitted</p>
      ) : null}
      <Button type="submit" disabled={!stripe || loading}>
        {loading ? "Paying..." : "Pay"}
      </Button>
    </form>
  );
}

/*
Previous payment method id field:

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useRequest from "@/hooks/use-request";

export default function PaymentForm({ orderId }: { orderId: string }) {
  const [token, setToken] = useState("pm_card_visa");
  const [paid, setPaid] = useState(false);
  const router = useRouter();
  const { doRequest, errors, loading } = useRequest("/api/payments", "POST");

  const onSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const response = await doRequest(
      { token, orderId },
      {
        onSuccess: () => {
          setPaid(true);
          router.refresh();
        },
        onError: (errors) => {
          console.log("errors:", errors);
        },
      },
    );
    console.log("payment successful, response:", response);
  };

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="space-y-2">
        <Label htmlFor="token">Payment method</Label>
        <Input
          id="token"
          name="token"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          required
        />
      </div>
      {errors?.map((error) => (
        <p key={error.field ?? error.message} className="text-sm text-red-600">
          {error.message}
        </p>
      ))}
      {paid ? (
        <p className="text-sm text-green-600">Payment submitted</p>
      ) : null}
      <Button type="submit" disabled={loading}>
        {loading ? "Paying..." : "Pay"}
      </Button>
    </form>
  );
}
*/
