import mongoose from "mongoose";
import { OrderStatus } from "@jarbotickets/common";
import { TicketDoc } from "./ticket.js";

interface OrderAttrs {
  userId: string;
  status: OrderStatus;
  expiresAt: Date;
  ticket: TicketDoc;
}

interface OrderDoc extends mongoose.Document {
  id: string;
  userId: string;
  status: OrderStatus;
  expiresAt: Date;
  ticket: TicketDoc;
  version: number;
}

interface OrderModel extends mongoose.Model<OrderDoc> {
  build(attrs: OrderAttrs): OrderDoc;
}

const orderSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },  
  status: {
    type: String,
    required: true,
    enum: Object.values(OrderStatus),
    default: OrderStatus.Created,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  ticket: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Ticket",
    required: true,
  },
}, {
  versionKey: "version",
  optimisticConcurrency: true,
  toJSON: {
    transform(doc, ret) {
      const { _id, __v, ...rest } = ret;
      return { ...rest, id: _id };
    },
  },
});

orderSchema.statics.build = (attrs: OrderAttrs) => {
  return new Order({
    _id: new mongoose.Types.ObjectId().toHexString(),
    ...attrs,
  });
};

const Order = mongoose.model<OrderDoc, OrderModel>("Order", orderSchema );

export { Order };