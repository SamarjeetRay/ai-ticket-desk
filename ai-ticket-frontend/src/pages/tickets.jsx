import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../lib/api.js";

const priorityStyles = {
  high: "bg-red-950/60 text-red-300 border-red-900/80",
  medium: "bg-amber-950/60 text-amber-300 border-amber-900/80",
  low: "bg-emerald-950/60 text-emerald-300 border-emerald-900/80",
};

export default function Tickets() {
  const [form, setForm] = useState({ title: "", description: "" });
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const fetchTickets = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/tickets`, {
        headers: { Authorization: `Bearer ${token}` },
        method: "GET",
      });
      const data = await res.json();
      if (res.ok) {
        setTickets(Array.isArray(data) ? data : data.tickets || []);
      } else {
        console.error(
          "Failed to fetch tickets:",
          data.error || data.message || res.status
        );
      }
    } catch (err) {
      console.error("Failed to fetch tickets:", err);
    }
  }, [token]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/tickets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        setForm({ title: "", description: "" });
        fetchTickets();
      } else {
        alert(data.error || data.message || "Ticket creation failed");
      }
    } catch (err) {
      alert("Error creating ticket");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-6 py-10 space-y-10">
      <section className="surface-card p-7">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary mb-1">
            New Request
          </p>
          <h1 className="text-xl font-bold text-base-content">
            Submit a support ticket
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="ticket-title"
              className="block text-xs font-semibold text-neutral-content/90 mb-1.5"
            >
              Title
            </label>
            <input
              id="ticket-title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Brief summary of the issue"
              className="field-input"
              required
            />
          </div>

          <div>
            <label
              htmlFor="ticket-description"
              className="block text-xs font-semibold text-neutral-content/90 mb-1.5"
            >
              Description
            </label>
            <textarea
              id="ticket-description"
              name="description"
              rows={4}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe what happened, steps to reproduce, or error messages..."
              className="field-input resize-y"
              required
            ></textarea>
          </div>

          <button className="btn-pine" type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit ticket"}
          </button>
        </form>
      </section>

      <section>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-lg font-bold text-base-content">All tickets</h2>
          <span className="text-xs font-mono text-neutral-content/70">
            {tickets.length} total
          </span>
        </div>

        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Link
              key={ticket._id}
              className="surface-card block p-5 hover:border-primary/40 transition-colors"
              to={`/tickets/${ticket._id}`}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-base text-base-content">
                  {ticket.title}
                </h3>
                {ticket.priority && (
                  <span
                    className={`shrink-0 text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border ${
                      priorityStyles[ticket.priority.toLowerCase()] ||
                      "bg-neutral text-neutral-content border-base-300"
                    }`}
                  >
                    {ticket.priority}
                  </span>
                )}
              </div>
              <p className="text-sm text-neutral-content/80 mt-1.5 line-clamp-2">
                {ticket.description}
              </p>
              <div className="flex items-center gap-3 mt-3 text-xs text-neutral-content/65 font-mono">
                <span>{new Date(ticket.createdAt).toLocaleString()}</span>
                {ticket.status && (
                  <span className="px-2 py-0.5 rounded bg-base-200 border border-base-300 text-neutral-content">
                    {ticket.status}
                  </span>
                )}
              </div>
            </Link>
          ))}
          {tickets.length === 0 && (
            <div className="surface-card p-8 text-center text-sm text-neutral-content/70">
              No tickets submitted yet.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
