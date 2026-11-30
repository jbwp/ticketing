import { expect, it, jest } from "@jest/globals";
import mongoose from "mongoose";
import type { JsMsg } from "@nats-io/jetstream";
import type { NatsConnection } from "@nats-io/transport-node";
import { OrderCreatedListener } from "../order-created-listener.js";
import { mockPublishTicketUpdated } from "../../../test/setup-mocks.js";
import { Ticket } from "../../../models/ticket.js";

const setup = async () => {
  const listener = new OrderCreatedListener({} as NatsConnection);

  const ticket = Ticket.build({
    title: "concert",
    price: 10,
    userId: "user",
  });
  await ticket.save();

  const data = {
    id: new mongoose.Types.ObjectId().toHexString(),
    version: 0,
    status: "created",
    userId: "user",
    expiresAt: new Date().toISOString(),
    ticket: { id: ticket.id, price: ticket.price },
  };

  const msg = { ack: jest.fn() } as unknown as JsMsg;

  return { listener, ticket, data, msg };
};

it("publishes a ticket updated event and acks the message", async () => {
  const { listener, ticket, data, msg } = await setup();

  await listener.onMessage(data, msg);

  expect(mockPublishTicketUpdated).toHaveBeenCalledWith({
    id: ticket.id,
    title: ticket.title,
    price: ticket.price,
    userId: ticket.userId,
    version: ticket.version + 1,
    orderId: data.id,
  });
  expect(msg.ack).toHaveBeenCalled();
});

it("sets the orderId of the ticket", async () => {
  const { listener, ticket, data, msg } = await setup();

  await listener.onMessage(data, msg);

  const updatedTicket = await Ticket.findById(ticket.id);
  expect(updatedTicket).toBeDefined();
  expect(updatedTicket!.orderId).toEqual(data.id);
});

it("throws an error if the ticket is not found", async () => {
  const { listener, data, msg } = await setup();

  await expect(
    listener.onMessage(
      {
        ...data,
        ticket: { id: new mongoose.Types.ObjectId().toHexString(), price: 10 },
      },
      msg,
    ),
  ).rejects.toThrow("Ticket not found");
  expect(msg.ack).not.toHaveBeenCalled();
});

it ("acks the message ", async () => {
  const { listener, data, msg } = await setup();
  await listener.onMessage(data, msg);
  expect(msg.ack).toHaveBeenCalled();
});

it ("publishes a ticket updated event", async () => {
  const { listener, ticket, data, msg } = await setup();
  await listener.onMessage(data, msg);
  expect(mockPublishTicketUpdated).toHaveBeenCalledWith({
    id: ticket.id,
    title: ticket.title,
    price: ticket.price,
    userId: ticket.userId,
    version: ticket.version + 1,
    orderId: data.id,
  });
});