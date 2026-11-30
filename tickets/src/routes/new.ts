import express, { Request, Response } from "express";
import { requireAuth } from "@jarbotickets/common";
import { body } from "express-validator";
import { validateRequest } from "@jarbotickets/common";
import { Ticket } from "../models/ticket.js";
import { TicketCreatedPublisher } from "../events/publishers/ticket-created-publisher.js";
import { natsWrapper } from "../nats-wrapper.js";
// import { publishTicketCreated } from "../events/publishers/publish-ticket-created.js";

const router = express.Router();

router.post("/api/tickets",requireAuth,[body("title").not().isEmpty().withMessage("Title is required"), body("price").isFloat({ gt: 0 }).withMessage("Price must be greater than 0")],validateRequest,async (req: Request, res: Response) => {
  const { title, price } = req.body;
  const ticket = Ticket.build({
    title,
    price,
    userId: res.locals.currentUser.id,
  });
  ticket.set({ published: true });
  console.log("Saving ticket:", ticket);
  await ticket.save();

  new TicketCreatedPublisher(natsWrapper.client).publish({
    id: ticket.id.toString(),
    title: ticket.title,
    price: ticket.price,
    userId: ticket.userId.toString(),
  });

  res.status(201).send(ticket);
  },
);

export { router as createTicketRouter };

// Poprzedni kod, który publikował przez TicketCreatedPublisher
// import { natsWrapper } from "../nats-wrapper.js";
// import { TicketCreatedPublisher } from "../events/publishers/ticket-created-publisher.js";
//
// await ticket.save();
//
// try {
//   await new TicketCreatedPublisher(natsWrapper.client).publish({
//     id: ticket.id,
//     title: ticket.title,
//     price: ticket.price,
//     userId: ticket.userId,
//   });
// } catch (err) {
//   await Ticket.deleteOne({ _id: ticket.id });
//   throw err;
// }
//
// res.status(201).send(ticket);

