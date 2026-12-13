
import { useState } from "react";
import api from "../services/api";
import type { Event } from "../types";

interface BookingFormProps {
  event: Event;
  onBookingSuccess: () => void;
}

function BookingForm({ event, onBookingSuccess }: BookingFormProps) {
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isPastEvent = new Date(event.date).getTime() <= Date.now();
  const isSoldOut = event.availableSeats <= 0;

  const handleBooking = async () => {
    setError("");
    setSuccess("");

    if (isPastEvent) {
      setError("This event has already started or ended.");
      return;
    }

    if (isSoldOut) {
      setError("This event is sold out.");
      return;
    }

    if (
      !Number.isInteger(tickets) ||
      tickets < 1 ||
      tickets > event.availableSeats
    ) {
      setError("Please enter a valid number of tickets.");
      return;
    }

    setLoading(true);

    try {
      await api.post(`/events/${event._id}/book`, { tickets });

      setSuccess("Tickets booked successfully!");
      setTickets(1);
      onBookingSuccess();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to book tickets."
      );
    } finally {
      setLoading(false);
    }
  };

  if (isPastEvent) {
    return (
      <p className="mt-4 rounded-lg bg-gray-100 p-3 text-center font-medium text-gray-500">
        This event has ended
      </p>
    );
  }

  if (isSoldOut) {
    return (
      <p className="mt-4 rounded-lg bg-red-50 p-3 text-center font-medium text-red-600">
        Sold Out
      </p>
    );
  }

  return (
    <div className="mt-4 space-y-3">
      <label className="block text-sm font-medium">
        Number of tickets
      </label>

      <input
        type="number"
        min="1"
        max={event.availableSeats}
        step="1"
        value={tickets}
        onChange={(e) => setTickets(Number(e.target.value))}
        className="w-full rounded-lg border border-gray-300 p-2"
      />

      <p className="text-sm text-gray-600">
        Total: ₹{event.ticketPrice * tickets}
      </p>

      <button
        onClick={handleBooking}
        disabled={
          loading ||
          !Number.isInteger(tickets) ||
          tickets < 1 ||
          tickets > event.availableSeats
        }
        className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Booking..." : "Book Tickets"}
      </button>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-green-600">{success}</p>}
    </div>
  );
}

export default BookingForm;
