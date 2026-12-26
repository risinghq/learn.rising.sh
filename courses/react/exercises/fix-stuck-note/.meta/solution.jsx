import { useState } from "react";

const LESS_MOTION = "(prefers-reduced-motion: reduce)";

export function Note({ text, onGone }) {
  const [leaving, setLeaving] = useState(false);

  function dismiss() {
    if (window.matchMedia(LESS_MOTION).matches) onGone();
    else setLeaving(true);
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
