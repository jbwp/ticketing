import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import NewTicketForm from "./new-ticket-form";

export default function NewTicketPage() {
  return (
    <section className="mx-auto flex max-w-md flex-col p-4">
      <Card>
        <CardHeader>
          <CardTitle>Create a ticket</CardTitle>
        </CardHeader>
        <CardContent>
          <NewTicketForm />
        </CardContent>
      </Card>
    </section>
  );
}
