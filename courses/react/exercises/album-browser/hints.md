# Hints

1. The state is the id of the open album. A small component inside the
   `Suspense` takes the promise for that id and reads it with `use`.
2. On its own, a click would bring `Loading…` back and hide the old songs. React
   keeps them when the change of state happens in a transition.
3. `const [isPending, startTransition] = useTransition()` gives you both: a
   function to wrap the change in, and a flag for `aria-busy`.
4. During the transition, the page still renders with the old id. So
   `aria-pressed` can compare with the state, and it is right by itself.
