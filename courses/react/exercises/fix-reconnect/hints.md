# Hints

1. React compares each dependency with `Object.is`. Is `options` the same object
   on two renders?
2. An object literal in the body of the component is a new object on every
   render, so the effect runs after every render.
3. Build the options inside the effect, and list the plain values it reads:
   `[host, room, connect]`.
