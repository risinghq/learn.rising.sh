import { useState } from "react";

export function AddButton({ children, ...rest }) {
  const [added, setAdded] = useState(0);

  return (
    <button type="button" {...rest} onClick={() => setAdded(added + 1)}>
      {children}
      {added > 0 && ` (${added})`}
    </button>
  );
}
