import express from "express";

import cookieSession from "cookie-session";

import { currentUserRouter } from "./routes/current-user.js";
import { signinRouter } from "./routes/signin.js";
import { signoutRouter } from "./routes/signout.js";
import { signupRouter } from "./routes/signup.js";
import { errorHandler, NotFoundError } from "@jarbotickets/common";

function createApp() { 
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json());
  app.use(cookieSession({
    signed: false,
    // secure: process.env.NODE_ENV !== "test" ? true : false,
    secure: false,
  }));
  app.use(currentUserRouter);
  app.use(signinRouter);
  app.use(signoutRouter);
  app.use(signupRouter);
  app.use(() => {
    throw new NotFoundError();
  });
  app.use(errorHandler);
  return app;
}

export default createApp();