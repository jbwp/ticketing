import { expect, it } from "@jest/globals";
import request from "supertest";
import app from "../../app.js";
import mongoose from "mongoose";
import { Order } from "../../models/order.js";
import { OrderStatus } from "@jarbotickets/common";
    import { Ticket, type TicketDoc } from "../../models/ticket.js";


const buildTicket = async () => {
  const ticket = Ticket.build({
    title: "concert",
    price: 20,
    version: 0,
  });
  await ticket.save();
  return ticket;
};

const buildOrder = async (ticket: TicketDoc, cookie: string[]) => {
  const response = await request(app).post("/api/orders").set("Cookie", cookie ?? "").send({ ticketId: ticket.id });
  return response.body;
};

const getOrders = async (cookie: string[]) => {
  const response = await request(app).get("/api/orders").set("Cookie", cookie[0] ?? "").send();
  return response.body;
};


it("fetches orders for a particular user", async () => {
  // Create three tickets
  const ticket1 = await buildTicket();
  const ticket2 = await buildTicket();
  const ticket3 = await buildTicket();

  // Create three users
  const userId1 = new mongoose.Types.ObjectId().toHexString();
  const userId2 = new mongoose.Types.ObjectId().toHexString();
  const userId3 = new mongoose.Types.ObjectId().toHexString();
  const cookie1 = await global.signin(userId1);
  const cookie2 = await global.signin(userId2);
  const cookie3 = await global.signin(userId3);


  // Create three orders for each user
  const order1 = await buildOrder(ticket1, cookie1 ?? []);
  console.log("order1: ", order1);
  const order2 = await buildOrder(ticket2, cookie1 ?? []);
  console.log("order2: ", order2);
  const order3 = await buildOrder(ticket3, cookie3 ?? []);

  // Get the orders for the first user
  const orders1 = await getOrders(cookie1! ?? []);
  console.log("orders1: ", orders1);
  const orders2 = await getOrders(cookie2 ?? []);

  const orders3 = await getOrders(cookie3! ?? []);

  // Check that the orders are correct
  expect(orders1.length).toEqual(2);
  expect(orders1[0].id).toEqual(order1.id);
  expect(orders1[1].id).toEqual(order2.id);
  expect(orders1[0].ticket.id).toEqual(ticket1.id);
  expect(orders1[1].ticket.id).toEqual(ticket2.id);
  expect(orders1[0].userId).toEqual(userId1);
  expect(orders1[1].userId).toEqual(userId1);
  expect(orders1[0].status).toEqual(OrderStatus.Created);
  expect(orders1[1].status).toEqual(OrderStatus.Created);
  expect(orders1[0].expiresAt).toBeDefined();
  expect(orders1[1].expiresAt).toBeDefined();
  const expiresAtMs1 = new Date(orders1[0].expiresAt).getTime();
  const expiresAtMs2 = new Date(orders1[1].expiresAt).getTime();
  expect(expiresAtMs1).toBeGreaterThan(Date.now());
});