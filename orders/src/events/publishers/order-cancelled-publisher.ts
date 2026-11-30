import { OrderCancelledEvent, Publisher, Subjects } from "@jarbotickets/common";

export class OrderCancelledPublisher extends Publisher<OrderCancelledEvent> {
  readonly subject = Subjects.OrderCancelled;
}