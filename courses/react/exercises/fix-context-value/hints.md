# Hints

1. React compares the context value with `Object.is`. `{ name, rename }` written
   in the JSX is a new object on each render of `Shop`, and a cart click renders
   `Shop`.
2. Build the object in `useMemo` so it stays the same until something it holds
   changes. List `name` and `rename`, and nothing about the cart.
3. `rename` is a new function on each render too, so the object would still
   change. Wrap it in `useCallback` with an empty list: `setName` never changes.
