import request from "supertest";
import mongoose from "mongoose";
import app from "../../app.js";
import { expect, it } from "@jest/globals";
import { Ticket as TicketModel } from "../../models/ticket.js";

const createTicket = async () => {
  const ticket = new TicketModel({
    title: "test",
    price: 10,
    userId: "123",
  });
  await ticket.save();
  return ticket;
};

it ("can fetch a list of tickets", async () => {
  const ticket1 = await createTicket();
  const ticket2 = await createTicket();
  const ticket3 = await createTicket();
const response = await request(app).get("/api/tickets").send().expect(200);
expect(response.body.length).toEqual(3);
expect(response.body[0].title).toEqual(ticket1.title);
expect(response.body[0].price).toEqual(ticket1.price);
expect(response.body[0].userId).toEqual(ticket1.userId);
expect(response.body[1].title).toEqual(ticket2.title);
expect(response.body[1].price).toEqual(ticket2.price);
expect(response.body[1].userId).toEqual(ticket2.userId);
expect(response.body[2].title).toEqual(ticket3.title);
expect(response.body[2].price).toEqual(ticket3.price);
expect(response.body[2].userId).toEqual(ticket3.userId);
    });

it("returns only tickets that are not reserved", async () => {
  await createTicket();
  const reserved = await createTicket();
  reserved.set({ orderId: new mongoose.Types.ObjectId().toHexString() });
  await reserved.save();

  const response = await request(app).get("/api/tickets").send().expect(200);

  expect(response.body.length).toEqual(1);
  expect(response.body[0].orderId).toBeUndefined();
});