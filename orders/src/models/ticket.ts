import mongoose from "mongoose";
import { Order } from "./order.js";
import { OrderStatus } from "@jarbotickets/common";


interface TicketAttrs {
  id?: string;
  title: string;
  price: number;
  version: number;
}

export interface TicketDoc extends mongoose.Document {
  id: string;
  title: string;
  price: number;
  version: number;
  published: boolean;
  isReserved(): Promise<boolean>;
}

interface TicketModel extends mongoose.Model<TicketDoc> {
  build(attrs: TicketAttrs): TicketDoc;
  findByEvent(event: { id: string; version: number }): Promise<TicketDoc | null>;
}

const ticketSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },    
  version: {
    type: Number,
    required: true,
  },
}, {
  toJSON: {
    transform(doc, ret) {
      const { _id, __v, version, ...rest } = ret;
      return { ...rest, id: _id };
    },
  },
});


ticketSchema.statics.build = (attrs: TicketAttrs) => {
  return new Ticket({
    ...(attrs.id ? { _id: attrs.id } : {}),
    title: attrs.title,
    price: attrs.price,
    version: attrs.version,
  });
};

ticketSchema.statics.findByEvent = ({ id, version }: { id: string; version: number }) => {
  return Ticket.findOne({
    _id: id,
    version: version - 1,
  });
};


ticketSchema.methods.isReserved = async function() {
  const existingOrder = await Order.findOne({
    ticket: this,
    status: { $ne: OrderStatus.Cancelled },
  });
  return !!existingOrder;
};
const Ticket = mongoose.model<TicketDoc, TicketModel>("Ticket", ticketSchema);

export { Ticket };