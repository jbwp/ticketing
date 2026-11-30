import { ExpirationCompleteEvent, Publisher, Subjects } from "@jarbotickets/common";

export class ExpirationCompletePublisher extends Publisher<ExpirationCompleteEvent> {
  readonly subject = Subjects.ExpirationComplete;
}
