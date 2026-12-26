import { useState } from "react";

export function Note({ text, onGone }) {
  const [leaving, setLeaving] = useState(false);

  function dismiss() {
    setLeaving(true);
    onGone();
  }

  function handleTransitionEnd(event) {
    if (leaving && event.target === event.currentTarget) onGone();
  }

  return (
    <div
      role="status"
      className={leaving ? "note leaving" : "note"}
      onTransitionEnd={handleTransitionEnd}
    >
      <p>{text}</p>
      <button type="button" onClick={dismiss}>
        Dismiss
      </button>
    </div>
  );
}
