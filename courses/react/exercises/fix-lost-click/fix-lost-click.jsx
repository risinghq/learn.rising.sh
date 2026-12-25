import { useState } from "react";

export function AddButton({ children, ...rest }) {
  const [added, setAdded] = useState(0);

  function handleClick() {
    setAdded(added + 1);
  }

  return (
    <button type="button" onClick={handleClick} {...rest}>
      {children}
      {added > 0 && ` (${added})`}
    </button>
  );
}
