import { Link } from "react-router-dom";
import { ChevronRight, Inbox } from "lucide-react";
import { useResource, request } from "../lib/client";
import SubmitForm from "../components/SubmitForm";
import ReadState from "../components/ReadState";
import { Created, Priority, Status } from "../components/TicketMeta";

function TicketRow({ ticket }) {
  return (
    <li>
      <Link className="ticket" to={"/tickets/" + ticket._id}>
        <div className="summary">
          <h3>{ticket.title}</h3>
          <p>{ticket.description}</p>
          <div className="meta">
            <Created value={ticket.createdAt} />
            <Priority value={ticket.priority} />
          </div>
        </div>
        <Status value={ticket.status} />
        <ChevronRight className="chevron" />
      </Link>
    </li>
  );
}

export default function Desk() {
  const resource = useResource("/tickets");
  const tickets = Array.isArray(resource.data)
    ? resource.data
    : resource.data?.tickets || [];
  async function create(fields, form) {
    if (!fields.title.trim() || !fields.description.trim())
      throw new Error("Enter a title and description for your ticket.");
    await request("/tickets", fields);
    form.reset();
    resource.reload();
  }
  return (
    <div className="desk">
      <section className="compose">
        <div className="section-heading">
          <h1>New ticket</h1>
        </div>
        <SubmitForm
          className="panel pad"
          onSave={create}
          label="Submit ticket"
          pending="Submitting…"
        >
          <label>
            Title
            <input
              name="title"
              placeholder="Briefly describe the issue"
              required
            />
          </label>
          <label>
            Description
            <textarea
              name="description"
              rows="6"
              placeholder="What happened? Include any steps or error messages."
              required
            />
          </label>
        </SubmitForm>
      </section>
      <section className="queue">
        <div className="section-heading">
          <h2>All tickets</h2>
          {resource.data && (
            <span aria-live="polite">{tickets.length} total</span>
          )}
        </div>
        <div className="panel">
          <ReadState resource={resource}>
            {tickets.length ? (
              <ul>
                {tickets.map((ticket) => (
                  <TicketRow key={ticket._id} ticket={ticket} />
                ))}
              </ul>
            ) : (
              <div className="empty">
                <Inbox />
                <h3>No tickets yet</h3>
                <p>Submitted tickets will appear here.</p>
              </div>
            )}
          </ReadState>
        </div>
      </section>
    </div>
  );
}
