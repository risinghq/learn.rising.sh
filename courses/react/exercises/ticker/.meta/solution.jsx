import { useEffect, useState } from "react";

export function Ticker({ interval }) {
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTicks((t) => t + 1), interval);
    return () => clearInterval(id);
  }, [interval]);

  return <output aria-label="ticks">{ticks}</output>;
}
