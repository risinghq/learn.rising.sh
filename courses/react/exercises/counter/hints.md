# Hints

1. `const [count, setCount] = useState(0)` keeps the number between renders.
2. Give the number its label with `<output aria-label="count">{count}</output>`.
3. `onClick={() => setCount(count + 1)}` runs when the button is clicked.
4. `Math.max(0, count - 1)` stops at zero.
