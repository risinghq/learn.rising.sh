# One part fails, the page stays

Write `ErrorBoundary` in `error-boundary.jsx`. It goes around a part of the page
that may fail:

```jsx
<ErrorBoundary message="Could not load the album" onRetry={forgetAlbum}>
  <Album />
</ErrorBoundary>
```

- As long as nothing inside fails, it shows its `children`.
- When a component inside throws while it renders, it shows `message` in an
  element with `role="alert"`, and a button `Try again`. The rest of the page
  stays as it was.
- `Try again` calls `onRetry`, if there is one, and then renders the `children`
  again. If they fail once more, the message comes back.

A boundary has to be a class. The starting file has one, with the state and the
methods left out.
