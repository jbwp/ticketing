import mongoose from "mongoose";
import { it, expect } from "@jest/globals";
import { Ticket } from "../ticket.js";

it("implements optimistic concurrency control", async () => {
  const ticket = Ticket.build({ title: "Test Ticket", price: 100, userId: new mongoose.Types.ObjectId().toHexString() });
  await ticket.save();
  const firstInstance = await Ticket.findById(ticket.id);
  const secondInstance = await Ticket.findById(ticket.id);
  firstInstance!.set({ price: 200 });
  await firstInstance!.save();
  secondInstance!.set({ price: 300 });
  await expect(secondInstance!.save()).rejects.toThrow("No matching document found");
  const fetchedTicket = await Ticket.findById(ticket.id);
  expect(fetchedTicket!.price).toEqual(200);
});

it("increments the version number on multiple saves", async () => {
  const ticket = Ticket.build({ title: "Test Ticket", price: 100, userId: new mongoose.Types.ObjectId().toHexString() });
  await ticket.save();
  expect(ticket.version).toEqual(0);
  ticket.set({ price: 110 });
  await ticket.save();
  expect(ticket.version).toEqual(1);
  ticket.set({ price: 120 });
  await ticket.save();
  expect(ticket.version).toEqual(2);
});

// Żeby numer rósł przy każdym zapisie, przed save() trzeba zmienić jakieś pole, na przykład cenę.