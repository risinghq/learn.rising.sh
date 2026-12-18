import { useEffect, useState } from "react";

export function useDebounced(value, delay) {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), 0);
    return () => clearTimeout(timer);
  }, [value]);

  return settled;
}
