import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildClient } from "@/api/build-client";

type Ticket = {
  id: string;
  title: string;
  price: number;
};

export default function LandingPage() {
  return (
    <section className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold">Tickets</h1>
      <Suspense fallback={<p>Loading tickets...</p>}>
        <TicketList />
      </Suspense>
    </section>
  );
}

async function TicketList() {
  await connection();
  const client = buildClient({
    req: (await headers()) as unknown as Request,
  });

  console.log("headers:", Object.fromEntries((await headers()).entries()));

  let tickets: Ticket[] | null = null;
  try {
    const response = await client.get<Ticket[]>("/api/tickets");
    // console.log("response:", response);
    tickets = response.data;
  } catch {
    tickets = null;
  }

  if (tickets === null) {
    return <p>Could not load tickets</p>;
  }
  if (tickets.length === 0) {
    return <p>No tickets found</p>;
  }

  return tickets.map((ticket) => (
    <Link key={ticket.id} href={`/tickets/${ticket.id}`}>
      <Card>
        <CardHeader>
          <CardTitle>{ticket.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Price: {`$${ticket.price}`}</p>
        </CardContent>
      </Card>
    </Link>
  ));
}
