"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useRequest from "@/hooks/use-request";

export default function NewTicketForm() {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const router = useRouter();
  const { doRequest, errors, loading } = useRequest("/api/tickets", "POST");

  const onSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ticket = (await doRequest(
      {
        title,
        price: Number(price),
      },
      {
        onSuccess: () => {
          console.log("ticket created");
          setTitle("");
          setPrice("0.00");
        },
        onError: (errors) => {
          console.log("errors:", errors);
        },
      },
    )) as { id: string } | null;
    if (ticket?.id) {
      router.push(`/tickets/${ticket.id}`);
      router.refresh();
    }
  };

  const onBlur = () => {
    const priceValue = parseFloat(price.trim());
    if (isNaN(priceValue)) {
      setPrice("0.00");
    } else {
      setPrice(priceValue.toFixed(2));
    }
  };

  return (
    <form className="space-y-5" onSubmit={onSubmit}>
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="price">Price</Label>
        <Input
          id="price"
          name="price"
          type="number"
          // min="0.01"
          // step="0.01"
          value={price}
          onBlur={onBlur}
          onChange={(event) => setPrice(event.target.value)}
          required
        />
      </div>
      {errors?.map((error) => (
        <p key={error.field ?? error.message} className="text-sm text-red-600">
          {error.message}
        </p>
      ))}
      <Button type="submit" disabled={loading}>
        {loading ? "Creating..." : "Create"}
      </Button>
    </form>
  );
}
