import express from "express";
import { body } from "express-validator";
import { Request, Response } from "express";
import { User } from "../models/user.js";
import { BadRequestError, validateRequest } from "@jarbotickets/common";
import { Password } from "../services/password.js";
import jwt from "jsonwebtoken";

const router = express.Router();

  router.post("/api/users/signin", [
  body("email").isEmail().withMessage("Email must be valid"),
  body("password").trim().notEmpty().isLength({min: 4, max: 20}).withMessage("Password must be between 4 and 20 characters"),
],validateRequest, async (req: Request, res: Response) => {
  console.log("Signing in...");

  const { email, password } = req.body;
  const existingUser = await User.findOne({ email });
  if (!existingUser) {
    throw new BadRequestError("Invalid credentials_1");
  }
  const passwordsMatch = await Password.compare(existingUser.password, password);
  if (!passwordsMatch) {
    throw new BadRequestError("Invalid credentials_2");
  }
  const userJwt: string = jwt.sign({
    id: existingUser._id.toString(),
    email: existingUser.email,
  }, process.env.JWT_KEY! as jwt.Secret);

  req.session = {
    jwt: userJwt,
  };
  res.status(200).send(existingUser);
});


export { router as signinRouter };