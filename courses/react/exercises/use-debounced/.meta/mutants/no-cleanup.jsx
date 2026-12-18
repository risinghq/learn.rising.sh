import { useEffect, useState } from "react";

export function useDebounced(value, delay) {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    setTimeout(() => setSettled(value), delay);
  }, [value, delay]);

  return settled;
}
