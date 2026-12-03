import express from "express";
import cookieSession from "cookie-session";

import { currentUser, errorHandler, NotFoundError } from "@jarbotickets/common";
import { createTicketRouter } from "./routes/new.js";
import { showTicketRouter } from "./routes/show.js";
import { indexTicketRouter } from "./routes/index.js";
import { updateTicketRouter } from "./routes/update.js";


function createApp() { 
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json());
  app.use(cookieSession({
    signed: false,
    // secure: process.env.NODE_ENV !== "test" ? true : false,
    secure: false,
  }));


  app.use(currentUser);
  app.use(createTicketRouter);
  app.use(showTicketRouter);
  app.use(indexTicketRouter);
  app.use(updateTicketRouter);

  app.use(() => {
    throw new NotFoundError();
  });
  app.use(errorHandler);
  return app;
}

export default createApp();