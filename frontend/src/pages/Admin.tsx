
import { useEffect, useState } from "react";
import {
  CalendarDays,
  MapPin,
  Ticket,
  RefreshCw,
  Plus,
  Trash2,
  Armchair,
} from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import api from "../services/api";
import type { Event } from "../types";
import { useAuth } from "../context/AuthContext";

function Admin() {
  const { user } = useAuth();

  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [addingSeatsId, setAddingSeatsId] = useState<string | null>(null);
  const [seatsToAdd, setSeatsToAdd] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    eventCode: "",
    name: "",
    venue: "",
    category: "conference",
    date: "",
    ticketPrice: "",
    availableSeats: "",
  });

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get<{ count: number; events: Event[] }>(
        "/events"
      );

      setEvents(response.data.events);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreateEvent = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      await api.post("/events", {
        ...form,
        date: new Date(form.date).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        availableSeats: Number(form.availableSeats),
      });

      setMessage("Event created successfully!");

      setForm({
        eventCode: "",
        name: "",
        venue: "",
        category: "conference",
        date: "",
        ticketPrice: "",
        availableSeats: "",
      });

      await fetchEvents();
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to create event.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddSeats = async (eventId: string) => {
    const seats = Number(seatsToAdd[eventId]);

    if (!Number.isInteger(seats) || seats <= 0) {
      setError("Please enter a valid positive number of seats.");
      return;
    }

    setError("");
    setMessage("");
    setAddingSeatsId(eventId);

    try {
      await api.post(`/events/${eventId}/add-seats`, { seats });

      setMessage(`${seats} seats added successfully!`);

      setSeatsToAdd((previous) => ({
        ...previous,
        [eventId]: "",
      }));

      await fetchEvents();
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to add seats.");
    } finally {
      setAddingSeatsId(null);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");
    setDeletingId(eventId);

    try {
      await api.delete(`/events/${eventId}`);
      setMessage("Event deleted successfully!");
      await fetchEvents();
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to delete event.");
    } finally {
      setDeletingId(null);
    }
  };

  if (user?.role !== "admin") {
    return (
      <div className="p-10 text-center text-red-600">
        You are not authorized to access this page.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <h1 className="text-2xl font-bold text-indigo-600">
            Evently Admin
          </h1>
          <p className="text-sm text-gray-500">Welcome, {user.name}</p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              Admin Dashboard
            </h2>
            <p className="mt-2 text-gray-500">
              Manage your events and ticket availability.
            </p>
          </div>

          <button
            onClick={fetchEvents}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Upcoming Events</p>
            <h3 className="mt-2 text-3xl font-bold text-indigo-600">
              {events.length}
            </h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Available Seats</p>
            <h3 className="mt-2 text-3xl font-bold text-green-600">
              {events.reduce(
                (total, event) => total + event.availableSeats,
                0
              )}
            </h3>
          </div>
        </div>

        {message && (
          <p className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">
            {error}
          </p>
        )}

        <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-2">
            <Plus className="text-indigo-600" />
            <h3 className="text-xl font-bold text-gray-900">
              Create New Event
            </h3>
          </div>

          <form
            onSubmit={handleCreateEvent}
            className="grid gap-5 md:grid-cols-2"
          >
            <input
              name="eventCode"
              value={form.eventCode}
              onChange={handleChange}
              placeholder="Event Code (e.g. EVT-2027-002)"
              required
              className="rounded-lg border p-3"
            />

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Event Name"
              required
              className="rounded-lg border p-3"
            />

            <input
              name="venue"
              value={form.venue}
              onChange={handleChange}
              placeholder="Venue"
              required
              className="rounded-lg border p-3"
            />

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="rounded-lg border p-3"
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
              <option value="other">Other</option>
            </select>

            <input
              type="datetime-local"
              name="date"
              value={form.date}
              onChange={handleChange}
              min={new Date().toISOString().slice(0, 16)}
              required
              className="rounded-lg border p-3"
            />

            <input
              type="number"
              name="ticketPrice"
              value={form.ticketPrice}
              onChange={handleChange}
              placeholder="Ticket Price"
              min="0"
              required
              className="rounded-lg border p-3"
            />

            <input
              type="number"
              name="availableSeats"
              value={form.availableSeats}
              onChange={handleChange}
              placeholder="Available Seats"
              min="0"
              required
              className="rounded-lg border p-3"
            />

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create Event"}
            </button>
          </form>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-2">
            <Ticket className="text-indigo-600" />
            <h3 className="text-xl font-bold text-gray-900">
              Manage Events
            </h3>
          </div>

          {loading ? (
            <p className="py-10 text-center text-gray-500">
              Loading events...
            </p>
          ) : events.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              No upcoming events found.
            </p>
          ) : (
            <div className="space-y-4">
              {events.map((event) => (
                <div
                  key={event._id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 p-5 md:flex-row md:items-center"
                >
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">
                      {event.name}
                    </h4>

                    <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <MapPin size={16} />
                      {event.venue}
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <CalendarDays size={16} />
                      {new Date(event.date).toLocaleDateString("en-IN")}
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      Code: {event.eventCode} | Seats: {event.availableSeats}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <span className="font-bold text-indigo-600">
                      ₹{event.ticketPrice}
                    </span>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        placeholder="Seats"
                        value={seatsToAdd[event._id] || ""}
                        onChange={(e) =>
                          setSeatsToAdd((previous) => ({
                            ...previous,
                            [event._id]: e.target.value,
                          }))
                        }
                        className="w-24 rounded-lg border p-2"
                      />

                      <button
                        onClick={() => handleAddSeats(event._id)}
                        disabled={addingSeatsId === event._id}
                        className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-700 hover:bg-green-100 disabled:opacity-50"
                      >
                        <Armchair size={16} />
                        {addingSeatsId === event._id ? "Adding..." : "Add Seats"}
                      </button>
                    </div>

                    <button
                      onClick={() => handleDeleteEvent(event._id)}
                      disabled={deletingId === event._id}
                      className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                      {deletingId === event._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Admin;
