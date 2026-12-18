# Fix the ticket numbers

`Tickets` in `fix-tickets.jsx` lists names as numbered tickets. The first render
looks right. Render it again, or inside `<StrictMode>`, and the numbers climb
past the length of the list. Fix it so that every render numbers the tickets 1,
2, 3 in order.
