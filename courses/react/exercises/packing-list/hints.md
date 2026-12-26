# Hints

1. Write it without movement first. Only the last three tests look at that.
2. Keep three things in state: which ids are packed, which are removed, and the
   text of the field. The rows and the count follow from those.
3. For the order, filter the rows twice, once for each group, and join the two.
4. Two parts make a row move: `ViewTransition` around the `<li>`, with the key,
   and `startTransition` around the change.
5. The text of the field changes outside `startTransition`.
