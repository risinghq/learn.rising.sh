# Five stars

Write `StarRating` in `star-rating.jsx`. One page uses it in a form and only
wants the stars. Another keeps the rating in its own state, because it shows it
in two places. The component works for both:

```jsx
<StarRating label="Food" defaultValue={3} />
<StarRating label="Service" value={stars} onChange={setStars} />
```

Show a `<fieldset>` with `label` in its `<legend>`, and in it five radio buttons
with the labels `1 star`, `2 stars` and so on up to `5 stars`.

- With no `value`, the component keeps the rating itself. It starts at
  `defaultValue`, or with no star chosen.
- With a `value`, that is the rating, also when it is `0`, which means no star
  chosen. A click changes nothing until the page passes another `value`.
- In both cases a click calls `onChange` with the number of stars, when there is
  an `onChange`.

Two ratings on one page must not disturb each other. Radio buttons with the same
`name` form one group, and choosing one clears the others.
