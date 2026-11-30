import { expect, it } from "@jest/globals";
import { mockPublish } from "../../test/setup-mocks.js";
import request from "supertest";
import app from "../../app.js";
import mongoose from "mongoose";
import { Ticket } from "../../models/ticket.js";
import { Order } from "../../models/order.js";
import { OrderStatus } from "@jarbotickets/common";

it("returns a 404 if the ticket is not found", async () => {
  const cookie = await global.signin();
  const ticketId = new mongoose.Types.ObjectId().toHexString();
  console.log("ticketId: ", ticketId);
  const response = await request(app)
    .post("/api/orders")
    .set("Cookie", cookie!)
    .send({ ticketId });
  expect(response.status).toEqual(404);
});

it("returns an error if the ticket is already reserved", async () => {
  const cookie = await global.signin();
  const ticket = Ticket.build({
    title: "concert",
    price: 20,
    version: 0,
   });
  await ticket.save();
  const order = Order.build({
    ticket: ticket,
    userId: new mongoose.Types.ObjectId().toHexString(),
    status: OrderStatus.Created,
    expiresAt: new Date(),
  });
  await order.save();
  const response = await request(app)
    .post("/api/orders")
    .set("Cookie", cookie!)
    .send({ ticketId: ticket.id });
  expect(response.status).toEqual(400);
});

it("reserves a ticket", async () => {
  const userId = new mongoose.Types.ObjectId().toHexString();
  const cookie = await global.signin(userId);
  const ticket = Ticket.build({
    title: "concert",
    price: 20,
    version: 0,
  });
  await ticket.save();
  const response = await request(app)
    .post("/api/orders")
    .set("Cookie", cookie!)
    .send({ ticketId: ticket.id });
  expect(response.status).toEqual(201);
  const order = await Order.findById(response.body.id);
  expect(order).toBeDefined();
  expect(order!.ticket.toString()).toEqual(ticket.id);
  expect(order!.userId).toEqual(userId);
  expect(order!.status).toEqual(OrderStatus.Created);
  expect(order!.expiresAt).toBeDefined();
  expect(order!.expiresAt!.getTime()).toBeGreaterThan(Date.now());
  expect(order!.expiresAt!.getTime()).toBeLessThan(Date.now() + 15 * 60 * 1000);
});

it("emits an order created event", async () => {
  const userId = new mongoose.Types.ObjectId().toHexString();
  const cookie = await global.signin(userId);
  const ticket = Ticket.build({
    title: "concert",
    price: 20,
    version: 0,
  });
  await ticket.save();
  const response = await request(app)
    .post("/api/orders")
    .set("Cookie", cookie!)
    .send({ ticketId: ticket.id });
  expect(response.status).toEqual(201);
  const order = await Order.findById(response.body.id);
  expect(order).toBeDefined();
  expect(mockPublish).toHaveBeenCalledWith({
    id: order!.id,
    version: order!.version,
    status: OrderStatus.Created,
    userId: order!.userId,
    expiresAt: order!.expiresAt.toISOString(),
    ticket: {
      id: ticket.id,
      price: ticket.price,
    },
  });
});