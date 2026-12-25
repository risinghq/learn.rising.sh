# Messages that come and go

Write `ToastProvider` and `useToast` in `toasts.jsx`. Any component inside the
provider can show a short message:

```jsx
function SaveButton() {
  const showToast = useToast();
  return <button onClick={() => showToast("Saved")}>Save</button>;
}
```

The messages are in one `<section aria-label="Messages" aria-live="polite">`,
the oldest first. The section is there from the start, also when it is empty,
and a portal puts it at the end of `document.body`, so no box of the page can
cut it off.

Each message is an element with the class `toast`. It holds the text and a
button with the label `Dismiss` that removes this message.

A message goes away on its own after `duration` milliseconds, a prop of the
provider that is `5000` when nobody passes it. Each message has its own time: a
new one does not make the others stay longer.

While the pointer is over a message, or the focus is inside it, its time does
not run. When both have left, it gets its full `duration` again.
