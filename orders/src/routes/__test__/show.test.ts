import { expect, it } from "@jest/globals";
import request from "supertest";
import app from "../../app.js";
import mongoose from "mongoose";
import { Ticket } from "../../models/ticket.js";
import { OrderStatus } from "@jarbotickets/common";

it("returns a 404 if the order is not found", async () => {
  const cookie = await global.signin();
  const orderId = new mongoose.Types.ObjectId().toHexString();
  const response = await request(app).get(`/api/orders/${orderId}`).set("Cookie", cookie!).send();
  expect(response.status).toEqual(404);
});

it("returns the order if it is found", async () => {
  const userId = new mongoose.Types.ObjectId().toHexString();
  const cookie = await global.signin(userId);
  // Create a ticket
  const ticket = Ticket.build({
    title: "concert",
    price: 20,
    version: 0,
  });
  await ticket.save();

  // Make a request to build an order with this ticket
  const created = await request(app)
    .post("/api/orders")
    .set("Cookie", cookie!)
    .send({ ticketId: ticket.id });
  expect(created.status).toEqual(201);
  const orderId = created.body.id;

  // Make a request to get the order
  const response = await request(app).get(`/api/orders/${orderId}`).set("Cookie", cookie!).send();
  expect(response.status).toEqual(200);
  expect(response.body.id).toEqual(orderId);
  expect(response.body.ticket.id).toEqual(ticket.id);
  expect(response.body.userId).toEqual(userId);
  expect(response.body.status).toEqual(OrderStatus.Created);
  expect(response.body.expiresAt).toBeDefined();  
  const expiresAtMs = new Date(response.body.expiresAt).getTime();
  expect(expiresAtMs).toBeGreaterThan(Date.now());
  expect(expiresAtMs).toBeLessThan(Date.now() + 15 * 60 * 1000);
});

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
    .send({ ticketId: ticket.id });
  const orderId = created.body.id;
  const otherUser = await global.signin();
  const response = await request(app)
    .get(`/api/orders/${orderId}`)
    .set("Cookie", otherUser!)
    .send();
  expect(response.status).toEqual(401);
  expect(response.body.errors[0].message).toEqual("Not authorized");
});