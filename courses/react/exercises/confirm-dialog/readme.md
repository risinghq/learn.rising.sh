# Are you sure?

Write `ConfirmDialog` in `confirm-dialog.jsx`. A page opens it with a prop and
hears when it has closed:

```jsx
<button onClick={() => setAsking(true)}>Delete</button>
<ConfirmDialog
  open={asking}
  title="Delete this recipe?"
  onConfirm={deleteRecipe}
  onClose={() => setAsking(false)}
>
  You cannot get it back.
</ConfirmDialog>
```

It renders a `<dialog>` with `title` in an `<h2>`, then `children` in a `<p>`,
then the buttons `Cancel` and `Confirm`. The `<h2>` gives the dialog its name,
through `aria-labelledby`.

- When `open` becomes true, the dialog opens as a modal. When it becomes false,
  the dialog closes.
- `Cancel` closes the dialog. `Confirm` calls `onConfirm` once and closes it.
- The browser closes a modal by itself when the user presses Escape.
- However it closes, the page hears it through `onClose`, so the dialog can open
  again.

The tests run in a DOM without a real keyboard for dialogs. They close the
element with its `close()` method, which is what Escape ends in.
