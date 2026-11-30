import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildClient } from "@/api/build-client";

type Order = {
  id: string;
  status: string;
  expiresAt: string;
  ticket: {
    id: string;
    title: string;
    price: number;
  };
};

export default function OrdersPage() {
  return (
    <section className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold">My orders</h1>
      <Suspense fallback={<p>Loading orders...</p>}>
        <OrderList />
      </Suspense>
    </section>
  );
}

async function OrderList() {
  await connection();
  const client = buildClient({
    req: (await headers()) as unknown as Request,
  });

  let orders: Order[] | null = null;
  try {
    const response = await client.get<Order[]>("/api/orders");
    orders = response.data;
  } catch {
    orders = null;
  }

  if (orders === null) {
    return <p>Could not load orders</p>;
  }
  if (orders.length === 0) {
    return <p>No orders found</p>;
  }

  return orders.map((order) => (
    <Link key={order.id} href={`/orders/${order.id}`}>
      <Card>
        <CardHeader>
          <CardTitle>{order.ticket.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <p>Status: {order.status}</p>
          <p>Price: {`$${order.ticket.price}`}</p>
          <p>Expires: {new Date(order.expiresAt).toLocaleString()}</p>
        </CardContent>
      </Card>
    </Link>
  ));
}
