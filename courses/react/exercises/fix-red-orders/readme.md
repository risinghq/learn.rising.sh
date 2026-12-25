# Every order is red

A kitchen shows its orders on a screen. `Order` in `fix-red-orders.jsx` takes
`dish`, `minutes`, the time since it was ordered, and an optional `className`.

After 20 minutes an order is late and turns red. This morning every order on the
screen is red, also the one that came in a minute ago, and the frame around each
of them is gone.

The stylesheet is fine. It has three classes: `order` draws the frame,
`order-late` makes it red and `order-new` makes it green. Find the line that
picks the wrong ones and fix it.

- Every order has the class `order`.
- An order of 20 minutes or more also has `order-late`, and a younger one has
  `order-new`.
- A `className` from outside is added after those. Without one, nothing is
  added.
