import express from "express";
import { Request, Response } from "express";

const router = express.Router();

router.post("/api/users/signout", (req: Request, res: Response) => {

  req.session = null;
  res.send({});
  console.log("User signed out successfully");
  console.log("session:", req.session);
});

export { router as signoutRouter };