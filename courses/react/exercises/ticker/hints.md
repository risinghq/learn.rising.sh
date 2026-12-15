# Hints

1. A timer is a side effect, so it belongs in `useEffect`, not in the body of
   the component.
2. The effect starts the timer and returns a function that clears it. React
   calls that function before the next run and when the component unmounts.
3. List `interval` in the dependency array, so a new delay restarts the timer.
4. `setInterval(() => setTicks((t) => t + 1), interval)` counts without reading
   an old `ticks`.
