"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useRequest from "@/hooks/use-request";

export default function EditTicketForm({
  ticketId,
  title,
  price,
}: {
  ticketId: string;
  title: string;
  price: number;
}) {
  const [titleValue, setTitleValue] = useState(title);
  const [priceValue, setPriceValue] = useState(String(price));
  const router = useRouter();
  const { doRequest, errors, loading } = useRequest(
    `/api/tickets/${ticketId}`,
    "PUT",
  );

  const onSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ticket = await doRequest({
      title: titleValue,
      price: Number(priceValue),
    });
    if (ticket) {
      router.refresh();
    }
  };

  return (
    <form className="space-y-5" onSubmit={onSubmit}>
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          value={titleValue}
          onChange={(event) => setTitleValue(event.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="price">Price</Label>
        <Input
          id="price"
          name="price"
          type="number"
          min="0.01"
          step="0.01"
          value={priceValue}
          onChange={(event) => setPriceValue(event.target.value)}
          required
        />
      </div>
      {errors?.map((error) => (
        <p key={error.field ?? error.message} className="text-sm text-red-600">
          {error.message}
        </p>
      ))}
      <Button type="submit" disabled={loading}>
        {loading ? "Saving..." : "Save"}
      </Button>
    </form>
  );
}
