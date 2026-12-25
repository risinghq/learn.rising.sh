# Hints

1. `Tabs` renders a context around its `children`. Put three things in it: the
   open value, the function that changes it, and an id from `useId`.
2. A tab and its panel both know their `value` and the id in the context. Build
   the tab's `id` from the two, the same way in both components.
3. Handle the arrows in one `onKeyDown` on the list. `event.currentTarget` is
   the list, and `querySelectorAll('[role="tab"]')` gives its tabs in order.
4. For the position after the last one, use the remainder:
   `(index + step + count) % count`. It also works when `step` is `-1`.
5. Once you have the element of the next tab, `focus()` moves the cursor. The
   same element has a method that opens it.
