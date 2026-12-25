# Hints

1. `useActionState` takes a function and a first state, and gives you the state,
   the function for the form's `action`, and a flag that is true while it runs.
2. Your function gets the old state and the form's data. What it returns is the
   new state, also when you return it from a `catch`.
3. React empties the fields after an action, back to their `defaultValue`. So
   return the text along with the error, and use it as the `defaultValue`.
4. The four results fit in one object, such as `{ status, text, problem }`.
