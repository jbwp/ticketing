import { Subjects } from "./subjects.js";
import type { Event } from "./base-listener.js";

export interface TicketUpdatedEvent extends Event {
  subject: typeof Subjects.TicketUpdated;
  data: {
    title: string;
    price: number;
    userId: string;
    version: number;
  };
}
