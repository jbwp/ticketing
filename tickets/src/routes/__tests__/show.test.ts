import mongoose from "mongoose";
import request from "supertest";
import app from "../../app.js";
import { Ticket } from "../../models/ticket.js";
import { expect, it } from "@jest/globals";

it("returns a 404 if the ticket is not found", async () => {
  const id = new mongoose.Types.ObjectId().toHexString();
  const response = await request(app).get(`/api/tickets/${id}`).send().expect(404);
  expect(response.body).toEqual({ errors: [{ message: "Not found" }] });

});

it("returns the ticket if it is found", async () => {
  const ticket = Ticket.build({ title: "test", price: 10, userId: "123" });
  await ticket.save();
  const response = await request(app).get(`/api/tickets/${ticket._id.toString()}`).send().expect(200);
  expect(response.status).toEqual(200);
  expect(response.body.title).toEqual("test");
  expect(response.body.price).toEqual(10);
  expect(response.body.userId).toEqual("123");
});



