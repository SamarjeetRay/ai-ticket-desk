import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search, Pencil } from "lucide-react";
import { useResource, request } from "../lib/client";
import SubmitForm from "../components/SubmitForm";
import ReadState from "../components/ReadState";

function Editor({ draft, setDraft, onClose, onSaved }) {
  function changeField(event) {
    setDraft({ ...draft, [event.target.name]: event.target.value });
  }
  async function update(fields) {
    const skills = fields.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
    await request("/auth/update-user", {
      email: draft.email,
      role: fields.role,
      skills,
    });
    onSaved();
  }
  return (
    <SubmitForm
      label="Save changes"
      pending="Saving…"
      onSave={update}
      cancel={onClose}
    >
      <div className="fields">
        <label>
          Role
          <select
            id="edit-role"
            name="role"
            value={draft.role}
            onChange={changeField}
          >
            <option value="user">User</option>
            <option value="moderator">Moderator</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label>
          Skills (comma-separated)
          <input
            name="skills"
            value={draft.skills}
            onChange={changeField}
            placeholder="React, Node.js"
          />
        </label>
      </div>
    </SubmitForm>
  );
}

export default function People() {
  const users = useResource("/auth/users");
  // Keep pending changes even if the email filter temporarily hides this row.
  const [draft, setDraft] = useState(null);
  const [query, setQuery] = useState("");
  const results = (users.data || []).filter((person) =>
    person.email.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function openEditor(person) {
    setDraft({
      id: person._id,
      email: person.email,
      role: person.role,
      skills: person.skills?.join(", ") || "",
    });
    requestAnimationFrame(() => document.getElementById("edit-role")?.focus());
  }
  function closeEditor() {
    const id = draft.id;
    setDraft(null);
    requestAnimationFrame(() => document.getElementById("edit-" + id)?.focus());
  }
  return (
    <div className="inner">
      <Link className="back" to="/">
        <ArrowLeft />
        Back to tickets
      </Link>
      <div className="section-heading">
        <h1>Manage users</h1>
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="Search by email"
            placeholder="Search by email"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>
      <div className="panel">
        <ReadState resource={users}>
          {results.length ? (
            <ul>
              {results.map((person) => (
                <li key={person._id} className="person">
                  <div className="person-line">
                    <div>
                      <h2>{person.email}</h2>
                      <p>Skills: {person.skills?.join(", ") || "None"}</p>
                    </div>
                    <span className="role" data-role={person.role}>
                      {person.role}
                    </span>
                    {draft?.id !== person._id && (
                      <button
                        id={"edit-" + person._id}
                        className="secondary"
                        onClick={() => openEditor(person)}
                      >
                        <Pencil />
                        Edit user
                      </button>
                    )}
                  </div>
                  {draft?.id === person._id && (
                    <Editor
                      draft={draft}
                      setDraft={setDraft}
                      onClose={closeEditor}
                      onSaved={() => {
                        closeEditor();
                        users.reload();
                      }}
                    />
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="notice">No users found.</p>
          )}
        </ReadState>
      </div>
    </div>
  );
}
