import { useState } from "react";
import { X } from "lucide-react";
import { request } from "../lib/client";
import SubmitForm from "./SubmitForm";

export default function NewTicket({ dialog, onCreated }) {
  const [saving, setSaving] = useState(false);
  const [formKey, setFormKey] = useState(0);
  function close() {
    dialog.current.close();
  }
  async function create(fields) {
    if (!fields.title.trim() || !fields.description.trim())
      throw new Error("Enter a title and description for your ticket.");
    setSaving(true);
    try {
      await request("/tickets", fields);
      onCreated();
    } finally {
      setSaving(false);
    }
  }
  return (
    <dialog
      className="compose"
      ref={dialog}
      aria-labelledby="compose-title"
      onCancel={(e) => {
        if (saving) e.preventDefault();
      }}
      onClose={() => setFormKey((n) => n + 1)}
    >
      <div className="section-heading">
        <h2 id="compose-title">New ticket</h2>
        <button aria-label="Close" onClick={close} disabled={saving}>
          <X />
        </button>
      </div>
      <SubmitForm
        key={formKey}
        onSave={create}
        cancel={close}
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
            rows="5"
            placeholder="What happened? Include any steps or error messages."
            required
          />
        </label>
      </SubmitForm>
    </dialog>
  );
}
