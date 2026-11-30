import { Subjects } from "./subjects.js";
import type { Event } from "./base-listener.js";
export interface TicketCreatedEvent extends Event {
  subject: typeof Subjects.TicketCreated;
  data: {
    title: string;
    price: number;
    userId: string;
  };
}