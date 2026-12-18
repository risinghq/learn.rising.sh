# A cart click that renders every reader

`Shop` in `fix-context-value.jsx` holds a cart count and the user's name. It
shares `{ name, rename }` through a context, and `useUser()` reads it. `rename`
trims the new name before it stores it.

Every click on the cart button renders every component that calls `useUser()`,
though the name did not change. Make a cart click render none of them.

- A rename still reaches every reader, and still trims the name.
- The cart still counts clicks.
- `useUser` outside a `Shop` still throws `useUser must be used inside Shop`.
