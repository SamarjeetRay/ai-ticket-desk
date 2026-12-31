import { useState } from "react";

// Shared submit state keeps retries on the same form with the original input.
export default function SubmitForm({
  onSave,
  children,
  label,
  pending,
  cancel,
  alternative,
  className,
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    setBusy(true);
    setMessage("");
    try {
      await onSave(Object.fromEntries(new FormData(form)), form);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className={className} onSubmit={submit}>
      <fieldset disabled={busy}>
        {children}
        {message && <p role="alert">{message}</p>}
        <div className="actions">
          <button type="submit" className="primary">
            {busy ? pending : label}
          </button>
          {alternative}
          {cancel && (
            <button type="button" className="secondary" onClick={cancel}>
              Cancel
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
}
