import { Link, useParams } from "react-router-dom";
import { ArrowLeft, NotebookText } from "lucide-react";
import { useResource } from "../lib/client";
import { Created, Priority, Status } from "../components/TicketMeta";
import ReadState from "../components/ReadState";

export default function Details() {
  const { id } = useParams();
  const resource = useResource("/tickets/" + encodeURIComponent(id));
  const ticket = resource.data?.ticket;
  return (
    <div className="inner">
      <Link className="back" to="/">
        <ArrowLeft />
        Back to tickets
      </Link>
      <ReadState resource={resource}>
        {ticket ? (
          <article className="panel detail">
            <div className="overview">
              <h1>{ticket.title}</h1>
              <Created value={ticket.createdAt} />
            </div>
            <div className="columns">
              <div>
                <h2>Description</h2>
                <p>{ticket.description}</p>
                {ticket.helpfulNotes && (
                  <section className="notes">
                    <h2>
                      <NotebookText />
                      AI triage notes
                    </h2>
                    <p>{ticket.helpfulNotes}</p>
                  </section>
                )}
              </div>
              <dl>
                <dt>Status</dt>
                <dd>
                  <Status value={ticket.status} />
                </dd>
                {ticket.priority && (
                  <>
                    <dt>Priority</dt>
                    <dd>
                      <Priority value={ticket.priority} />
                    </dd>
                  </>
                )}
                <dt>Assigned to</dt>
                <dd>{ticket.assignedTo?.email || "Unassigned"}</dd>
                {!!ticket.relatedSkills?.length && (
                  <>
                    <dt>Related skills</dt>
                    <dd>{ticket.relatedSkills.join(", ")}</dd>
                  </>
                )}
              </dl>
            </div>
          </article>
        ) : (
          <p role="alert">Ticket not found.</p>
        )}
      </ReadState>
    </div>
  );
}
