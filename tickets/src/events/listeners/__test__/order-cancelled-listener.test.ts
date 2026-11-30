import { expect, it, jest } from "@jest/globals";
import { OrderCancelledListener } from "../order-cancelled-listener.js";
import { Ticket } from "../../../models/ticket.js";
import type { NatsConnection } from "@nats-io/transport-node";
import mongoose from "mongoose";
import type { JsMsg } from "@nats-io/jetstream";
import type { OrderCancelledEvent } from "@jarbotickets/common";

const setup = async () => {
    const listener = new OrderCancelledListener({} as NatsConnection);
    const orderId = new mongoose.Types.ObjectId().toHexString();
    const ticket = Ticket.build({
        title: 'concert',
        price: 10,
        userId: 'user',
    });
    ticket.set({ orderId: orderId });
    await ticket.save();
    const data: OrderCancelledEvent['data'] = {
        id: orderId,
        version: 0,
        ticket: { id: ticket.id },
    };
    const msg = { ack: jest.fn() } as unknown as JsMsg;
    return { listener, ticket, data, msg };
};



it('sets the orderId of the ticket', async () => {
    const { listener, ticket, data, msg } = await setup();
    await listener.onMessage(data, msg);
    const updatedTicket = await Ticket.findById(ticket.id);
    expect(updatedTicket).toBeDefined();
    expect(updatedTicket?.orderId).toEqual(undefined);
});

it('acks the message', async () => {
    const { listener, data, msg } = await setup();
    await listener.onMessage(data, msg);
    expect(msg.ack).toHaveBeenCalled();
});
