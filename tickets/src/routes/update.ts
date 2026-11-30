import express, { Request, Response } from "express";
import { BadRequestError, NotAuthorizedError, NotFoundError, requireAuth } from "@jarbotickets/common";
import { Ticket } from "../models/ticket.js";
import { body } from "express-validator";
import { validateRequest } from "@jarbotickets/common";
import { natsWrapper } from "../nats-wrapper.js";
import { TicketUpdatedPublisher } from "../events/publishers/ticket-updated-publisher.js";

const router = express.Router();

router.put("/api/tickets/:id", requireAuth,[body("title").not().isEmpty().withMessage("Title is required"), body("price").isFloat({ gt: 0 }).withMessage("Price must be greater than 0")],validateRequest, async (req: Request , res: Response) => {
  const { title, price } = req.body;
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) {
    throw new NotFoundError();
  }
  if (ticket.userId !== res.locals.currentUser.id) {
    throw new NotAuthorizedError();
  }
  if (ticket.orderId) {
    throw new BadRequestError("Cannot edit a reserved ticket");
  }
  ticket.set({ title, price });
  await ticket.save();
  await new TicketUpdatedPublisher(natsWrapper.client).publish({
    id: ticket.id,
    title: ticket.title,
    price: ticket.price,
    userId: ticket.userId,
    version: ticket.version,
  });
  res.status(200).send(ticket);
});

export { router as updateTicketRouter };