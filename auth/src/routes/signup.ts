import express, { type Request, type Response } from "express";
import { body, /* validationResult */ } from "express-validator";
import jwt from "jsonwebtoken";

import { BadRequestError, validateRequest } from "@jarbotickets/common";
import { User as UserModel } from "../models/user.js";
// import { RequestValidationError } from "../errors/request-validation-error.js";
// import { DatabaseConnectionError } from "../errors/database-connection-error.js";


const router = express.Router();

router.post("/api/users/signup",[
  body("email")
  .isEmail()
  .withMessage("Email must be valid")
  .not().isEmpty()
  .withMessage("Email is required"),
  body("password")
  .trim()
  .isLength({ min: 4, max: 20 })
  .withMessage("Password must be between 4 and 20 characters")
  .not().isEmpty().withMessage("Password is required")
], validateRequest, async (req: Request, res: Response) => {

  // const errors = validationResult(req);

  // if (!errors.isEmpty()) {
  //   throw new RequestValidationError(errors.array());
  // }

  console.log("Creating a user...");
  const { email, password } = req.body;
  const existingUser = await UserModel.findOne({ email });
  if (existingUser) {
    throw new BadRequestError("Email in use");
    // console.log("Email in use");
    // return res.status(400).send({ errors: [{ message: "Email in use" }] });
  }
  const user = UserModel.build({ email, password });
  await user.save();

  const userJwt: string = jwt.sign({
    id: user._id.toString(),
    email: user.email,
  }, process.env.JWT_KEY! as jwt.Secret);


  req.session = {
    jwt: userJwt,
  };
  
  res.status(201).send(user);
});

export { router as signupRouter };