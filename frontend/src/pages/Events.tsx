
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  CalendarDays,
  Ticket,
  RefreshCw,
  LogOut,
  ClipboardList,
  LayoutDashboard,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import type { Event } from "../types";
import BookingForm from "../components/BookingForm";

function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get<{ count: number; events: Event[] }>(
        "/events"
      );

      setEvents(response.data.events);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to load events. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        event.name.toLowerCase().includes(searchText) ||
        event.venue.toLowerCase().includes(searchText);

      const matchesCategory =
        category === "all" || event.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [events, search, category]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <h1 className="text-2xl font-bold text-indigo-600">Evently</h1>

          <nav className="flex flex-wrap items-center gap-3 text-sm font-medium">
            <Link
              to="/events"
              className="rounded-lg bg-indigo-50 px-3 py-2 text-indigo-600"
            >
              Events
            </Link>

            <Link
              to="/my-bookings"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-100"
            >
              <ClipboardList size={17} />
              My Bookings
            </Link>

            {user?.role === "admin" && (
              <Link
                to="/admin"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-100"
              >
                <LayoutDashboard size={17} />
                Admin
              </Link>
            )}

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-red-600 hover:bg-red-100"
            >
              <LogOut size={17} />
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <section className="mb-10">
          <p className="mb-3 font-semibold text-indigo-600">
            FIND YOUR NEXT EXPERIENCE
          </p>

          <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">
            Discover Amazing Events
          </h2>

          <p className="mt-3 text-gray-500">
            Explore upcoming events and book your tickets.
          </p>
        </section>

        <section className="mb-8 flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by event name or venue..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-5 py-3 outline-none focus:border-indigo-500"
          >
            <option value="all">All Categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
            <option value="other">Other</option>
          </select>

          <button
            onClick={fetchEvents}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </section>

        {loading ? (
          <div className="py-20 text-center text-gray-500">
            Loading upcoming events...
          </div>
        ) : error ? (
          <div className="rounded-xl bg-red-50 p-6 text-center text-red-600">
            {error}
            <button
              onClick={fetchEvents}
              className="ml-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="rounded-xl bg-white p-12 text-center shadow-sm">
            <Ticket size={40} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-semibold text-gray-800">
              No events found
            </h3>
            <p className="mt-2 text-gray-500">
              Try changing your search or category filter.
            </p>
          </div>
        ) : (
          <>
            <p className="mb-5 text-sm text-gray-500">
              Showing {filteredEvents.length} upcoming event(s)
            </p>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((event) => (
                <article
                  key={event._id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex h-36 items-center justify-center bg-gradient-to-br from-indigo-500 to-violet-700">
                    <Ticket size={52} className="text-white opacity-80" />
                  </div>

                  <div className="p-6">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-600">
                      {event.category}
                    </span>

                    <h3 className="mt-4 text-xl font-bold text-gray-900">
                      {event.name}
                    </h3>

                    <div className="mt-4 space-y-3 text-sm text-gray-500">
                      <p className="flex items-center gap-2">
                        <MapPin size={17} />
                        {event.venue}
                      </p>

                      <p className="flex items-center gap-2">
                        <CalendarDays size={17} />
                        {formatDate(event.date)}
                      </p>

                      <p className="flex items-center gap-2">
                        <Ticket size={17} />
                        {event.availableSeats} seats available
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">
                      <div>
                        <p className="text-xs text-gray-400">
                          Ticket price
                        </p>
                        <p className="text-xl font-bold text-gray-900">
                          ₹{event.ticketPrice.toLocaleString("en-IN")}
                        </p>
                      </div>

                      <span
                        className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                          event.availableSeats > 0
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {event.availableSeats > 0
                          ? "Available"
                          : "Sold Out"}
                      </span>
                    </div>

                    <BookingForm
                      event={event}
                      onBookingSuccess={fetchEvents}
                    />
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Events;
