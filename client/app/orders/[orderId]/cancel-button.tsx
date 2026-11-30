"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import useRequest from "@/hooks/use-request";

export default function CancelButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const { doRequest, errors, loading } = useRequest(
    `/api/orders/${orderId}`,
    "DELETE",
  );

  const onClick = async () => {
    const order = await doRequest();
    if (order) {
      router.refresh();
    }
  };

  return (
    <div className="space-y-2">
      {errors?.map((error) => (
        <p key={error.field ?? error.message} className="text-sm text-red-600">
          {error.message}
        </p>
      ))}
      <Button
        type="button"
        variant="destructive"
        onClick={onClick}
        disabled={loading}
      >
        {loading ? "Cancelling..." : "Cancel"}
      </Button>
    </div>
  );
}
