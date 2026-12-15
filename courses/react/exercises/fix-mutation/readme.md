# The cart that does not update

`Cart` in `fix-mutation.jsx` has two buttons, `Add apple` and `Add pear`. Each
click sends an `add` action to `cartReducer`. The list and the item count on the
screen never change, and no error appears.

Find why and fix `cartReducer`. After a fix, a click on `Add apple` twice shows
`apple x2`, and the old cart is never modified.
