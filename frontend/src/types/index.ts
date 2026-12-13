
export interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

export interface Event {
  _id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: "concert" | "conference" | "sports" | "theatre" | "other";
  date: string;
  ticketPrice: number;
  availableSeats: number;
}

export interface Booking {
  _id: string;
  user: string;
  event: Event;
  tickets: number;
  totalPrice: number;
  bookingDate: string;
  status: "confirmed" | "cancelled";
}

export interface RegisterResponse {
  message: string;
  user: User;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: User;
}
