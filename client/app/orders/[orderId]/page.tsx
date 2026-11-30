import { Suspense } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildClient } from "@/api/build-client";
import { getCurrentUser } from "@/lib/current-user";
import CancelButton from "./cancel-button";
import ExpirationTimer from "./expiration-timer";
import PaymentForm from "./payment-form";

type OrderResponse = {
  id: string;
  status: string;
  expiresAt: string;
  ticket: {
    id: string;
    title?: string;
    price: number;
  };
};

export default function OrderPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  return (
    <section className="mx-auto flex max-w-md flex-col p-4">
      <Suspense fallback={<p>Loading order...</p>}>
        <OrderDetails params={params} />
      </Suspense>
    </section>
  );
}

async function OrderDetails({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  await connection();
  const { orderId } = await params;
  const client = buildClient({
    req: (await headers()) as unknown as Request,
  });

  const currentUser = await getCurrentUser().catch(() => null);
  let order: OrderResponse | null = null;
  try {
    const response = await client.get<OrderResponse>(`/api/orders/${orderId}`);
    order = response.data;
    console.log("order status:", order?.status);
  } catch {
    order = null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Order</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {order ? (
          <>
            <p>Status: {order.status}</p>
            <p>Price: {`$${order.ticket.price}`}</p>
            <ExpirationTimer expiresAt={order.expiresAt} />
            {order.status === "created" ? (
              <PaymentForm orderId={order.id} currentUser={currentUser} />
            ) : null}
            {order.status === "created" ? (
              <CancelButton orderId={order.id} />
            ) : null}
          </>
        ) : (
          <p>Order not found</p>
        )}
      </CardContent>
    </Card>
  );
}
