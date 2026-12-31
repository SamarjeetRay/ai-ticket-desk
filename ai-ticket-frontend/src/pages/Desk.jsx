import { Link } from "react-router-dom";
import {
  ChevronRight,
  Cloud,
  Inbox,
  Lock,
  Mail,
  Monitor,
  Plus,
  Terminal,
  Wifi,
  MessageSquare,
  UserRound,
  FileText,
} from "lucide-react";
import { useResource } from "../lib/client";
import { Priority, Status } from "../components/TicketMeta";
import ReadState from "../components/ReadState";

// Icons are visual hints only. The backend owns priority and routing.
const icons = [
  [/vpn|wi-?fi|network/i, Wifi, "blue"],
  [/build|npm|node|api|server/i, Terminal, "violet"],
  [/password|sign.?in|log.?in|access/i, Lock, "green"],
  [/mail|inbox/i, Mail, "orange"],
  [/cloud|backup|upload/i, Cloud, "cyan"],
  [/profile|account/i, UserRound, "green"],
  [/report|document|receipt/i, FileText, "orange"],
  [/display|screen|monitor/i, Monitor, "violet"],
];

function TicketRow({ ticket }) {
  const [, Icon, tone] = icons.find(([match]) =>
    match.test(ticket.title || ""),
  ) || [
    null,
    MessageSquare,
    "blue",
  ];
  const date = new Date(ticket.createdAt);
  const now = new Date();
  const today = date.toDateString() === now.toDateString();
  const short = today
    ? date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
      });
  return (
    <li>
      <Link className="ticket" to={"/tickets/" + ticket._id}>
        <span className={"symbol " + tone}>
          <Icon />
        </span>
        <div className="summary">
          <h2>{ticket.title}</h2>
          <p>{ticket.description}</p>
        </div>
        <div className="metadata">
          <div className="state">
            <Status value={ticket.status} />
          </div>
          <div className="level">
            {ticket.priority ? (
              <Priority value={ticket.priority} />
            ) : (
              <span aria-label="Priority pending">—</span>
            )}
          </div>
          <time dateTime={ticket.createdAt} title={date.toLocaleString()}>
            {short}
          </time>
        </div>
        <ChevronRight className="chevron" />
      </Link>
    </li>
  );
}
export default function Desk({ personal, compose }) {
  const resource = useResource("/tickets");
  const tickets = Array.isArray(resource.data)
    ? resource.data
    : resource.data?.tickets || [];
  return (
    <section className="queue">
      <div className="section-heading">
        <h1>
          {personal ? "My tickets" : "All tickets"}{" "}
          {resource.data && <small>{tickets.length}</small>}
        </h1>
        <button onClick={compose} className="primary mobile-create">
          <Plus />
          New ticket
        </button>
      </div>
      <ReadState resource={resource}>
        {tickets.length ? (
          <>
            <div className="headings" aria-hidden="true">
              <span>Issue</span>
              <span>Status</span>
              <span>Priority</span>
              <span>Created</span>
            </div>
            <ul>
              {tickets.map((ticket) => (
                <TicketRow key={ticket._id} ticket={ticket} />
              ))}
            </ul>
          </>
        ) : (
          <div className="empty">
            <Inbox />
            <h2>No tickets yet</h2>
            <p>Submitted tickets will appear here.</p>
          </div>
        )}
      </ReadState>
    </section>
  );
}
