import { PaymentCreatedEvent, Publisher, Subjects } from "@jarbotickets/common";

export class PaymentCreatedPublisher extends Publisher<PaymentCreatedEvent> {
  readonly subject = Subjects.PaymentCreated;
}
