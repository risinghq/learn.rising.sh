import { useEffect, useRef, useState } from "react";

export function Stopwatch() {
  const [seconds, setSeconds] = useState(0);
  const timer = { current: null };

  useEffect(() => () => clearInterval(timer.current), []);

  function start() {
    if (timer.current !== null) return;
    timer.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  }

  function stop() {
    clearInterval(timer.current);
    timer.current = null;
  }

  return (
    <section>
      <output aria-label="seconds">{seconds}</output>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </section>
  );
}
