import { useEffect, useState } from "react";

const timer = { current: null };

function stop() {
  clearInterval(timer.current);
  timer.current = null;
}

export function Stopwatch() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => stop, []);

  function start() {
    if (timer.current !== null) return;
    timer.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  }

  return (
    <section>
      <output aria-label="seconds">{seconds}</output>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </section>
  );
}
