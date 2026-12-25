# Hints

1. The state is one flag: did something fail? A class sets its first state in a
   field, `state = { … }`, and reads it as `this.state`.
2. React calls `static getDerivedStateFromError(error)` when a component inside
   throws. What it returns is merged into the state.
3. `this.setState({ … })` changes the state from a handler. Setting the flag
   back is enough to render the children again.
4. Call `onRetry` before that. The children read the cache as they render, so
   the failed request must be gone by then.
5. Write the handler as an arrow function in a field, `retry = () => { … }`. A
   plain method loses `this` when it is passed to `onClick`.
