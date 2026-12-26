import { useState } from "react";

export function Note({ text, onGone }) {
  const [leaving, setLeaving] = useState(false);

  return (
    <div
      role="status"
      className={leaving ? "note leaving" : "note"}
      onTransitionEnd={() => onGone()}
    >
      <p>{text}</p>
      <button type="button" onClick={() => setLeaving(true)}>
        Dismiss
      </button>
    </div>
  );
}
