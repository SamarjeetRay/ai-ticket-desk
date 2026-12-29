import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { API_BASE_URL } from "../lib/api.js";

const priorityStyles = {
  high: "bg-red-950/60 text-red-300 border-red-900/80",
  medium: "bg-amber-950/60 text-amber-300 border-amber-900/80",
  low: "bg-emerald-950/60 text-emerald-300 border-emerald-900/80",
};

export default function TicketDetailsPage() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/tickets/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (res.ok) {
          setTicket(data.ticket);
        } else {
          alert(data.error || data.message || "Failed to fetch ticket");
        }
      } catch (err) {
        console.error(err);
        alert("Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [id, token]);

  if (loading)
    return (
      <div className="text-center mt-16 text-sm text-neutral-content/70">
        Loading ticket details...
      </div>
    );
  if (!ticket)
    return (
      <div className="text-center mt-16 text-sm text-neutral-content/70">
        Ticket not found
      </div>
    );

  return (
    <main className="max-w-3xl mx-auto px-6 py-10 space-y-5">
      <Link
        to="/"
        className="inline-flex items-center text-sm font-medium text-neutral-content/80 hover:text-base-content transition-colors"
      >
        ← Back to tickets
      </Link>

      <article className="surface-card p-8 space-y-6">
        <header className="space-y-2 border-b border-base-300 pb-5">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-bold text-base-content">
              {ticket.title}
            </h1>
            {ticket.priority && (
              <span
                className={`shrink-0 text-xs font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full border ${
                  priorityStyles[ticket.priority.toLowerCase()] ||
                  "bg-neutral text-neutral-content border-base-300"
                }`}
              >
                {ticket.priority}
              </span>
            )}
          </div>
          {ticket.createdAt && (
            <p className="text-xs font-mono text-neutral-content/65">
              Opened {new Date(ticket.createdAt).toLocaleString()}
            </p>
          )}
        </header>

        <section>
          <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-content/65 mb-2">
            Description
          </h2>
          <p className="text-[15px] leading-relaxed text-base-content/90 whitespace-pre-wrap">
            {ticket.description}
          </p>
        </section>

        {ticket.status && (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-base-300 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-content/65 mb-1">
                Status
              </p>
              <span className="inline-block font-mono text-xs px-2.5 py-1 rounded bg-base-200 border border-base-300 text-base-content">
                {ticket.status}
              </span>
            </div>

            {ticket.assignedTo && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-content/65 mb-1">
                  Assigned To
                </p>
                <p className="font-mono text-xs text-base-content">
                  {ticket.assignedTo?.email}
                </p>
              </div>
            )}

            {ticket.relatedSkills?.length > 0 && (
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-content/65 mb-2">
                  Related Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ticket.relatedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-medium px-2.5 py-1 rounded-md bg-emerald-950/60 text-emerald-300 border border-emerald-900/80"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {ticket.helpfulNotes && (
          <section className="bg-base-200 border border-base-300 rounded-lg p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-primary mb-2">
              Triage Notes
            </h2>
            <div className="text-sm leading-relaxed text-neutral-content whitespace-pre-wrap">
              {ticket.helpfulNotes}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}
