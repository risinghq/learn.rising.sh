import { useState } from "react";

export function AddButton({ children, onClick }) {
  const [added, setAdded] = useState(0);

  function handleClick(event) {
    setAdded(added + 1);
    onClick?.(event);
  }

  return (
    <button type="button" onClick={handleClick}>
      {children}
      {added > 0 && ` (${added})`}
    </button>
  );
}
