"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import useRequest from "@/hooks/use-request";

export default function PurchaseButton({ ticketId }: { ticketId: string }) {
  const router = useRouter();
  const { doRequest, errors, loading } = useRequest("/api/orders", "POST");

  const onClick = async () => {
    const order = (await doRequest({ ticketId })) as { id: string } | null;
    if (order?.id) {
      router.push(`/orders/${order.id}`);
    }
  };

  return (
    <div className="space-y-2">
      {errors?.map((error) => (
        <p key={error.field ?? error.message} className="text-sm text-red-600">
          {error.message}
        </p>
      ))}
      <Button type="button" onClick={onClick} disabled={loading}>
        {loading ? "Purchasing..." : "Purchase"}
      </Button>
    </div>
  );
}
