import express from "express";
import cookieSession from "cookie-session";

import { currentUser, errorHandler, NotFoundError } from "@jarbotickets/common";
import { indexOrderRouter } from "./routes/index.js";
import { deleteOrderRouter } from "./routes/delete.js";
import { createOrderRouter } from "./routes/new.js";
import { showOrderRouter } from "./routes/show.js";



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
  app.use(indexOrderRouter);
  app.use(deleteOrderRouter);
  app.use(createOrderRouter);
  app.use(showOrderRouter);


  // app.use(updateTicketRouter);

  app.use(() => {
    throw new NotFoundError();
  });
  app.use(errorHandler);
  return app;
}

export default createApp();