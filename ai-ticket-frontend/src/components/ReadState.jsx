export default function ReadState({ resource, children }) {
  if (resource.error)
    return (
      <div className="notice">
        <p role="alert">{resource.error}</p>
        <button className="secondary" onClick={resource.reload}>
          Try again
        </button>
      </div>
    );
  if (!resource.data)
    return (
      <p className="notice" role="status">
        Loading…
      </p>
    );
  return children;
}
