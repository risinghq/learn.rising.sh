# Hints

1. `Trip` holds two pieces of state: the array of expenses and the id of the one
   being edited. The balances are computed in the render.
2. An expense can be `{ id, what, payer, cents }`. Turn the text into cents when
   the form is submitted, and back into text with `toFixed(2)` to show it.
3. For each expense, `Math.floor(cents / people.length)` is the share and
   `cents % people.length` is how many people pay one cent more. Add the whole
   amount to the payer, then take each person's share away.
4. Make the form a component with its own state for the fields and the error.
   Its `useState` calls can start from an `expense` prop, or empty without one.
5. `useState` reads that prop only once. To start the form over for another
   expense, look back at the chat that kept its draft.
6. Read `localStorage` in the function you pass to `useState` or `useReducer`,
   and write to it in an effect that depends on the expenses. `getItem` returns
   `null` the first time.
7. `crypto.randomUUID()` gives an id that no saved expense has. A counter would
   start again after a reload.
