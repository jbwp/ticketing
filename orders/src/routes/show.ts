import express, { Request, Response } from "express";
import { NotAuthorizedError, NotFoundError, requireAuth } from "@jarbotickets/common";
import { Order } from "../models/order.js";

const router = express.Router();

router.get("/api/orders/:id",requireAuth,async (req: Request, res: Response) => {
  const order = await Order.findById(req.params.id).populate("ticket");
  if (!order) {
    throw new NotFoundError();
  }
  if (order.userId !== res.locals.currentUser!.id) {
    throw new NotAuthorizedError();
  }
  res.send(order);
});

export { router as showOrderRouter };