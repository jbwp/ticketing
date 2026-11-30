import { expect, it } from "@jest/globals";
import mongoose from "mongoose";
import { Ticket } from "../../models/ticket.js";
import { OrderStatus } from "@jarbotickets/common";
import request from "supertest";
import app from "../../app.js";
import { Order } from "../../models/order.js";
import { mockCancelPublish } from "../../test/setup-mocks.js";

it("returns a 401 if the user does not own the order", async () => {
  const userId = new mongoose.Types.ObjectId().toHexString();
  const cookie = await global.signin(userId);
  const ticket = Ticket.build({
    title: "concert",
    price: 20,
    version: 0,
  });
  await ticket.save();
  const created = await request(app)
    .post("/api/orders")
    .set("Cookie", cookie!)
    .send({ ticketId: ticket.id })
    .expect(201);
  const orderId = created.body.id;
  const otherUser = await global.signin();
  const response = await request(app)
    .delete(`/api/orders/${orderId}`)
    .set("Cookie", otherUser!)
    .send();
  expect(response.status).toEqual(401);
  expect(response.body.errors[0].message).toEqual("Not authorized");
});

it("cancels the order", async () => {
  const userId = new mongoose.Types.ObjectId().toHexString();
  const cookie = await global.signin(userId);
  const ticket = Ticket.build({
    title: "concert",
    price: 20,
    version: 0,
  });
  await ticket.save();
  const created = await request(app)
    .post("/api/orders")
    .set("Cookie", cookie!)
    .send({ ticketId: ticket.id })
    .expect(201);
  const orderId = created.body.id;
  const response = await request(app)
    .delete(`/api/orders/${orderId}`)
    .set("Cookie", cookie!)
    .send();

    const updatedOrder = await Order.findById(orderId);
    expect(updatedOrder).toBeDefined();
    expect(updatedOrder!.status).toEqual(OrderStatus.Cancelled);
});

it("emits an order cancelled event", async () => {
  const userId = new mongoose.Types.ObjectId().toHexString();
  const cookie = await global.signin(userId);
  const ticket = Ticket.build({
    title: "concert",
    price: 20,
    version: 0,
  });
  await ticket.save();
  const created = await request(app)
    .post("/api/orders")
    .set("Cookie", cookie!)
    .send({ ticketId: ticket.id })
    .expect(201);
  const orderId = created.body.id;
  const response = await request(app)
    .delete(`/api/orders/${orderId}`)
    .set("Cookie", cookie!)
    .send();
  expect(response.status).toEqual(200);
  const updatedOrder = await Order.findById(orderId);
  expect(updatedOrder).toBeDefined();
  expect(updatedOrder!.status).toEqual(OrderStatus.Cancelled);
  expect(mockCancelPublish).toHaveBeenCalledWith({
    id: orderId,
    version: updatedOrder!.version,
    ticket: {
      id: ticket.id.toString(),
    },
  });
});