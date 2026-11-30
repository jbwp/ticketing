import { Suspense } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildClient } from "@/api/build-client";
import { getCurrentUser } from "@/lib/current-user";
import EditTicketForm from "./edit-ticket-form";
import PurchaseButton from "./purchase-button";

type Ticket = {
  id: string;
  title: string;
  price: number;
  userId: string;
  orderId?: string;
};

export default function TicketPage({
  params,
}: {
  params: Promise<{ ticketId: string }>;
}) {
  return (
    <section className="mx-auto flex max-w-md flex-col p-4">
      <Suspense fallback={<p>Loading ticket...</p>}>
        <TicketDetails params={params} />
      </Suspense>
    </section>
  );
}

async function TicketDetails({
  params,
}: {
  params: Promise<{ ticketId: string }>;
}) {
  await connection();
  const { ticketId } = await params;
  const client = buildClient({
    req: (await headers()) as unknown as Request,
  });

  let ticket: Ticket | null = null;
  try {
    const response = await client.get<Ticket>(`/api/tickets/${ticketId}`);
    ticket = response.data;
  } catch {
    ticket = null;
  }

  const currentUser = ticket ? await getCurrentUser().catch(() => null) : null;
  const ownsTicket = Boolean(ticket && currentUser?.id === ticket.userId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{ticket ? ticket.title : "Ticket"}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {ticket ? (
          <>
            <p>Price: {`$${ticket.price}`}</p>
            {ownsTicket && ticket.orderId ? <p>This ticket is reserved</p> : null}
            {ownsTicket && !ticket.orderId ? (
              <EditTicketForm
                ticketId={ticket.id}
                title={ticket.title}
                price={ticket.price}
              />
            ) : null}
            {ownsTicket ? null : <PurchaseButton ticketId={ticket.id} />}
          </>
        ) : (
          <p>Ticket not found</p>
        )}
      </CardContent>
    </Card>
  );
}
