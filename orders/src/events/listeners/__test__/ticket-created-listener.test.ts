import { expect, it, jest } from "@jest/globals";
import mongoose from "mongoose";
import type { JsMsg } from "@nats-io/jetstream";
import type { NatsConnection } from "@nats-io/transport-node";
import { TicketCreatedListener } from "../ticket-created-listener.js";
import { Ticket } from "../../../models/ticket.js";

function setup() {
  const listener = new TicketCreatedListener({} as NatsConnection);
  const data = {
    id: new mongoose.Types.ObjectId().toHexString(),
    title: "concert",
    price: 20,
    userId: new mongoose.Types.ObjectId().toHexString(),
  };
  const ack = jest.fn();
  const msg = { ack } as unknown as JsMsg;
  return { listener, data, msg, ack };
}

it("creates and saves a ticket", async () => {
  const { listener, data, msg } = setup();

  await listener.onMessage(data, msg);

  const ticket = await Ticket.findById(data.id);
  expect(ticket).toBeDefined();
  expect(ticket!.title).toEqual(data.title);
  expect(ticket!.price).toEqual(data.price);
  expect(ticket!.version).toEqual(0);
});

it("acks the message", async () => {
  const { listener, data, msg, ack } = setup();

  await listener.onMessage(data, msg);

  expect(ack).toHaveBeenCalled();
});

it("acks a redelivery when the ticket already exists", async () => {
  const { listener, data, msg, ack } = setup();
  await Ticket.build({
    id: data.id,
    title: data.title,
    price: data.price,
    version: 0,
  }).save();

  await listener.onMessage(data, msg);

  expect(ack).toHaveBeenCalled();
  expect(await Ticket.countDocuments({ _id: data.id })).toEqual(1);
});
