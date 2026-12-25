# A field with a label

Write `TextField` in `text-field.jsx`, the text field that every form of an app
will use. It shows a label, an input and one line of help:

```jsx
<TextField
  label="Email"
  hint="We send the ticket here"
  error={error}
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>
```

- `label` is the text of a `<label>` that belongs to the input, so a click on it
  moves the cursor there.
- `hint` is a line of text below the input. When there is an `error`, the error
  takes its place. With neither, there is no line.
- The input's `aria-describedby` points at that line, so a screen reader reads
  it with the field. With no line, the attribute is not there.
- With an `error`, the input has `aria-invalid="true"`.
- Every other prop goes to the `<input>`, and that includes `ref`.

A page may show many of these fields, and each label must find its own input.
