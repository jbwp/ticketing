import { expect, it, jest } from "@jest/globals";
import mongoose from "mongoose";
import type { JsMsg } from "@nats-io/jetstream";
import type { NatsConnection } from "@nats-io/transport-node";
import { TicketUpdatedListener } from "../ticket-updated-listener.js";
import { Ticket } from "../../../models/ticket.js";

function setup() {
  const listener = new TicketUpdatedListener({} as NatsConnection);
  const ack = jest.fn();
  const msg = { ack } as unknown as JsMsg;
  return { listener, msg, ack };
}

async function saveTicket() {
  const ticket = Ticket.build({
    title: "concert",
    price: 20,
    version: 0,
  });
  await ticket.save();
  return ticket;
}

it("updates the ticket and acks the message", async () => {
  const { listener, msg, ack } = setup();
  const ticket = await saveTicket();
  const data = {
    id: ticket.id,
    title: "new concert",
    price: 100,
    userId: new mongoose.Types.ObjectId().toHexString(),
    version: ticket.version + 1,
  };

  await listener.onMessage(data, msg);

  const updated = await Ticket.findById(ticket.id);
  expect(updated).toBeDefined();
  expect(updated!.title).toEqual(data.title);
  expect(updated!.price).toEqual(data.price);
  expect(updated!.version).toEqual(data.version);
  expect(ack).toHaveBeenCalled();
});

it("does not ack if the previous version is missing", async () => {
  const { listener, msg, ack } = setup();
  const data = {
    id: new mongoose.Types.ObjectId().toHexString(),
    title: "concert",
    price: 20,
    userId: new mongoose.Types.ObjectId().toHexString(),
    version: 1,
  };

  await expect(listener.onMessage(data, msg)).rejects.toThrow("Ticket not found");
  expect(ack).not.toHaveBeenCalled();
});

it("acks a matching update", async () => {
  const { listener, msg, ack } = setup();
  const ticket = await saveTicket();

  await listener.onMessage(
    {
      id: ticket.id,
      title: ticket.title,
      price: ticket.price,
      userId: new mongoose.Types.ObjectId().toHexString(),
      version: ticket.version + 1,
    },
    msg,
  );

  expect(ack).toHaveBeenCalled();
});
