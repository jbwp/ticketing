import { expect, it } from "@jest/globals";
import request from "supertest";
import app from "../../app.js";
import mongoose from "mongoose";
import { Ticket } from "../../models/ticket.js";

it("returns a 404 if the ticket is not found", async () => {
  const cookie = await global.signin();
  const id = new mongoose.Types.ObjectId().toHexString();
  const response = await request(app)
    .put(`/api/tickets/${id}`)
    .set("Cookie", cookie!)
    .send({ title: "test", price: 10 })
    .expect(404);
  expect(response.body).toEqual({ errors: [{ message: "Not found" }] });
});

it("returns a 401 if the user is not authenticated", async () => {
  const id = new mongoose.Types.ObjectId().toHexString();
  await request(app).put(`/api/tickets/${id}`).send({ title: "test", price: 10 }).expect(401);
});

it("returns a 401 if the user does not own the ticket", async () => {
  const cookie = await global.signin();
  const ticket = Ticket.build({ title: "test", price: 10, userId: new mongoose.Types.ObjectId().toHexString() });
  await ticket.save();
  await request(app).put(`/api/tickets/${ticket._id.toString()}`).set("Cookie", cookie!).send({ title: "test2", price: 20 }).expect(401);
});


it("returns a 400 if the input is invalid", async () => {
  const cookie = await global.signin();
  const id = new mongoose.Types.ObjectId().toHexString();
  await request(app).put(`/api/tickets/${id}`).set("Cookie", cookie!).send({ title: "", price: 10 }).expect(400);
  await request(app).put(`/api/tickets/${id}`).set("Cookie", cookie!).send({ title: "test", price: -10 }).expect(400);
  await request(app).put(`/api/tickets/${id}`).set("Cookie", cookie!).send({ price: 10 }).expect(400);
}); 

it("updates the ticket if the input is valid", async () => {
  const userId = new mongoose.Types.ObjectId().toHexString();
  const cookie = await global.signin(userId);
  const ticket = Ticket.build({ title: "test", price: 10, userId });
  await ticket.save();
  await request(app).put(`/api/tickets/${ticket._id.toString()}`).set("Cookie", cookie!).send({ title: "test2", price: 20 }).expect(200);
  const updatedTicket = await Ticket.findById(ticket._id.toString() );
  expect(updatedTicket).toBeDefined();
  expect(updatedTicket?.title).toEqual("test2");
  expect(updatedTicket?.price).toEqual(20);
  expect(updatedTicket?.userId).toEqual(ticket.userId);
  expect(updatedTicket?.version).toEqual(1);
});

it("rejects updates if the ticket is reserved", async () => {
  const userId = new mongoose.Types.ObjectId().toHexString();
  const cookie = await global.signin(userId);
  const ticket = Ticket.build({ title: "test", price: 10, userId });
  ticket.set({ orderId: new mongoose.Types.ObjectId().toHexString() });
  await ticket.save();
  await request(app)
    .put(`/api/tickets/${ticket._id.toString()}`)
    .set("Cookie", cookie!)
    .send({ title: "test2", price: 20 })
    .expect(400);
  const reservedTicket = await Ticket.findById(ticket._id.toString());
  expect(reservedTicket?.title).toEqual("test");
  expect(reservedTicket?.price).toEqual(10);
});