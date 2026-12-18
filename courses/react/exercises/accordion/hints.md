# Hints

1. A panel cannot close the others with its own state, since a panel does not
   see its siblings. Keep one value in `Accordion`: the index of the open
   section, or `null`.
2. Pass each panel whether it is open, `openIndex === i`, and a function to call
   on a click.
3. On a click, set the index to `null` if that section is already open, and to
   `i` otherwise.
4. `aria-expanded={open}` renders `"true"` or `"false"`.
