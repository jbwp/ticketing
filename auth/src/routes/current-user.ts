import express from "express";
import { Request, Response, type RequestHandler } from "express";
import { currentUser } from "@jarbotickets/common";
import { User } from "../models/user.js";
const router = express.Router();

router.get("/api/users/currentuser", currentUser as unknown as RequestHandler, async (req: Request, res: Response) => {
  try {
    const user = await User.findById(res.locals.currentUser?.id);
    res.send({ currentUser: user || null });
  } catch (err) {
    console.error(err);
    res.status(500).send({ errors: [{ message: "Internal server error" }] });
  }
});

export { router as currentUserRouter };