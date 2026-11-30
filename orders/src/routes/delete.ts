import express, { Request, Response } from "express";
import { NotAuthorizedError, NotFoundError, requireAuth } from "@jarbotickets/common";
import { Order } from "../models/order.js";
import { BadRequestError } from "@jarbotickets/common";
import { OrderStatus } from "@jarbotickets/common";
import { OrderCancelledPublisher } from "../events/publishers/order-cancelled-publisher.js";
import { natsWrapper } from "../nats-wrapper.js";

const router = express.Router();

router.delete("/api/orders/:id",requireAuth,async (req: Request, res: Response) => {
  const order = await Order.findById(req.params.id).populate("ticket");
  if (!order) {
    throw new NotFoundError();
  }
  if (order.userId !== res.locals.currentUser.id) {
    throw new NotAuthorizedError();
  }
  if (order.status === "completed") {
    throw new BadRequestError("Order is already completed");
  }
  if (order.status === "cancelled") {
    throw new BadRequestError("Order is already cancelled");
  }
  order.status = OrderStatus.Cancelled;
  await order.save();
  // Emit an event to the Ticket service to update the ticket
  new OrderCancelledPublisher(natsWrapper.client).publish({
    id: order.id,
    version: order.version,
    ticket: {
      id: order.ticket.id,
    },
  });
  res.send(order);
});

export { router as deleteOrderRouter };