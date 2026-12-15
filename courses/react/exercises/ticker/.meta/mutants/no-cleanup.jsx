import { useEffect, useState } from "react";

export function Ticker({ interval }) {
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    setInterval(() => setTicks((t) => t + 1), interval);
  }, [interval]);

  return <output aria-label="ticks">{ticks}</output>;
}
