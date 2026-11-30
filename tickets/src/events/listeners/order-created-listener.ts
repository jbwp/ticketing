import { Listener, OrderCreatedEvent, Subjects } from "@jarbotickets/common";
import type { JsMsg } from "@nats-io/jetstream";
import { Ticket } from "../../models/ticket.js";
import { TicketUpdatedPublisher } from "../publishers/ticket-updated-publisher.js";



export class OrderCreatedListener extends Listener<OrderCreatedEvent> {
    readonly subject = Subjects.OrderCreated;
    readonly durableName = "tickets-order-created" as const;
    readonly stream = "ORDERS" as const;
 

    async onMessage(data: OrderCreatedEvent['data'], msg: JsMsg) {
        const ticket = await Ticket.findById(data.ticket.id);
        if (!ticket) {
            throw new Error('Ticket not found');
        }
        ticket.set({ orderId: data.id });
        await ticket.save();
        await new TicketUpdatedPublisher(this.client).publish({
            id: ticket.id,
            title: ticket.title,
            price: ticket.price,
            userId: ticket.userId,
            version: ticket.version,
            orderId: ticket.orderId,
          
           
        });
        msg.ack();
    }
}