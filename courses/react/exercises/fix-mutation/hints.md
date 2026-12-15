# Hints

1. React compares the new state with the old one by reference. A reducer that
   returns the same array it received tells React that nothing changed.
2. Build a new array for every change, and a new object for every line that
   changes.
3. `cart.map((line) => (line.name === name ? { ...line, qty: line.qty + 1 } : line))`
   replaces one line. `[...cart, { name, qty: 1 }]` appends one.
