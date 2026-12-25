# Split the costs of a trip

Write `Trip` in `trip-expenses.jsx`. It takes `people`, an array of names such
as `["Ana", "Luis", "Mei"]`, and shows a form, the expenses and the balances.

**The form** has a field `What`, a select `Paid by` with every person, a field
`Amount` and a button `Add`. The button and Enter both add the expense. Then
`What` and `Amount` are empty, and the focus is on `What`.

The form refuses a wrong expense. It adds nothing, shows a message in an element
with `role="alert"` and puts the focus on the field to fix. The message leaves
once an expense is added.

- An empty `What`: `Say what it was for`.
- An `Amount` that is not a number above zero: `Enter an amount above zero`.

**The expenses** are a `<ul aria-label="Expenses">`. Each item holds a `<span>`
such as `Taxi: 30.00, paid by Luis` and two buttons, `Edit Taxi` and
`Delete Taxi`.

- Delete removes the expense.
- Edit fills the form with the expense, and the button reads `Save`. Save
  changes that expense where it is in the list, and the form is empty again.

**The balances** are a `<ul aria-label="Balances">` with one item per person, in
the order of `people`: what they paid minus their share of every expense. If Ana
pays 30.00 for three people, the items are `Ana +20.00`, `Luis -10.00` and
`Mei -10.00`. A person who is even has `0.00`.

Not every amount divides. Count in cents, and let the first people of the list
pay one cent more until nothing is left. Of 0.05 between three people, the first
two pay 0.02 and the last pays 0.01.

**The expenses stay** after a reload, in `localStorage` under the key
`trip-expenses`.
