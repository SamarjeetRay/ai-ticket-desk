import {
  Clock3,
  Circle,
  CircleDashed,
  CircleCheck,
  CircleDot,
} from "lucide-react";

export function Created({ value }) {
  if (!value) return null;
  const date = new Date(value);
  return (
    <time dateTime={value} title={date.toLocaleString()}>
      <Clock3 />
      {date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })}
    </time>
  );
}

export function Priority({ value }) {
  if (!value) return null;
  return (
    <span className="priority" data-level={value.toLowerCase()}>
      <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
        <rect x="1" y="9" width="3" height="5" rx=".7" />
        <rect x="6" y="5.5" width="3" height="8.5" rx=".7" />
        <rect x="11" y="2" width="3" height="12" rx=".7" />
      </svg>
      <span className="sr">Priority </span>
      {value.toLowerCase()}
    </span>
  );
}

const states = {
  TODO: ["To do", CircleDashed],
  IN_PROGRESS: ["In progress", CircleDot],
  DONE: ["Done", CircleCheck],
  RESOLVED: ["Resolved", CircleCheck],
};
export function Status({ value }) {
  if (!value) return null;
  const [text, Icon] = states[value] || [value.replaceAll("_", " "), Circle];
  return (
    <span className="status" data-status={value}>
      <Icon />
      {text}
    </span>
  );
}
