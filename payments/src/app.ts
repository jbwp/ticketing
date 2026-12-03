import express from "express";
import cookieSession from "cookie-session";
import { currentUser, errorHandler, NotFoundError } from "@jarbotickets/common";
import { createChargeRouter } from "./routes/new.js";

function createApp() {
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json());
  app.use(
    cookieSession({
      signed: false,
      // secure: process.env.NODE_ENV !== "test",
      secure: false,
    }),
  );
  app.use(currentUser);
  app.use(createChargeRouter);
  app.use(() => {
    throw new NotFoundError();
  });
  app.use(errorHandler);
  return app;
}

export default createApp();
