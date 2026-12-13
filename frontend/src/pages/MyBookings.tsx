
import { useEffect, useState } from "react";
import { CalendarDays, Ticket, MapPin, XCircle } from "lucide-react";
import api from "../services/api";
import type { Booking } from "../types";

function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get<{ count: number; bookings: Booking[] }>(
  "/bookings/me"
);

setBookings(response.data.bookings);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to load your bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const cancelBooking = async (bookingId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setError("");
      setMessage("");

      const response = await api.post(
        `/bookings/${bookingId}/cancel`
      );

      setMessage(response.data.message || "Booking cancelled successfully.");
      await fetchBookings();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to cancel booking."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <h1 className="text-2xl font-bold text-indigo-600">
            Evently
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <h2 className="text-3xl font-bold text-gray-900">
          My Bookings
        </h2>
        <p className="mt-2 text-gray-500">
          View and manage your event tickets.
        </p>

        {message && (
          <p className="mt-6 rounded-lg bg-green-50 p-4 text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mt-6 rounded-lg bg-red-50 p-4 text-red-600">
            {error}
          </p>
        )}

        {loading ? (
          <p className="py-16 text-center text-gray-500">
            Loading your bookings...
          </p>
        ) : bookings.length === 0 ? (
          <div className="mt-8 rounded-xl bg-white p-12 text-center shadow-sm">
            <Ticket size={42} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-semibold text-gray-800">
              No bookings yet
            </h3>
            <p className="mt-2 text-gray-500">
              Your booked tickets will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {bookings.map((booking) => (
              <article
                key={booking._id}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-xl font-bold text-gray-900">
                    {booking.event?.name || "Event unavailable"}
                  </h3>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      booking.status === "confirmed"
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="mt-5 space-y-3 text-sm text-gray-600">
                  <p className="flex items-center gap-2">
                    <MapPin size={17} />
                    {booking.event?.venue || "Venue unavailable"}
                  </p>

                  <p className="flex items-center gap-2">
                    <CalendarDays size={17} />
                    {booking.event?.date
                      ? formatDate(booking.event.date)
                      : "Date unavailable"}
                  </p>

                  <p className="flex items-center gap-2">
                    <Ticket size={17} />
                    {booking.tickets} ticket(s)
                  </p>
                </div>

                <div className="mt-5 border-t border-gray-100 pt-4">
                  <p className="text-sm text-gray-500">
                    Total paid
                  </p>
                  <p className="text-2xl font-bold text-indigo-600">
                    ₹{booking.totalPrice.toLocaleString("en-IN")}
                  </p>
                </div>

                {booking.status === "confirmed" && (
                  <button
                    onClick={() => cancelBooking(booking._id)}
                    disabled={cancellingId === booking._id}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-3 font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle size={18} />
                    {cancellingId === booking._id
                      ? "Cancelling..."
                      : "Cancel Booking"}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyBookings;
