# A packing list you can follow

Write `PackingList` in `packing-list.jsx`. It takes the things to pack:

```jsx
<PackingList
  items={[
    { id: "p", name: "Passport" },
    { id: "s", name: "Socks" },
  ]}
/>
```

- Each thing is an `<li>` with two buttons. One has the name of the thing and
  `aria-pressed`, which is `true` when it is packed. A click packs it, and
  another click takes it out again. The other button has the label
  `Remove Passport`, with the name of its thing, and takes it off the list.
- Things that are not packed come first, then the packed ones. In both groups
  they keep the order of `items`.
- A line says `2 left to pack`, and `All packed` when nothing is left. It counts
  the whole list, also when you see only a part of it.
- A field with the label `Find` shows only the things whose name contains the
  text, in capitals or not.

Packing and removing move the rows, so that you can see where a thing went.
Typing in the field moves nothing: the list changes at once.

The tests have no screen, so they check whether React asks the browser for the
movement. To see it, put the component in your own app.
