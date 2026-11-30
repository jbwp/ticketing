import express, { Request, Response } from "express";
import { Ticket } from "../models/ticket.js";

const router = express.Router();

router.get("/api/tickets", async (req: Request, res: Response) => {
  try {
    const tickets = await Ticket.find({ orderId: null });
    console.log("Sending tickets:", tickets);
    res.send(tickets);
  } catch (error) {
    console.error("Error fetching tickets:", error);
    res.status(500).send("Error fetching tickets");
  }
});

export { router as indexTicketRouter };