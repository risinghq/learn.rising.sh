# Tell us what you think

Write `FeedbackForm` in `feedback-form.jsx`. It takes `send`, a function that
gets the text and returns a promise. The promise resolves when the server has
the text, and rejects with an error when it does not.

The form has a `<textarea>` with the label `Message` and one button, `Send`.

- While the text is on its way, the button says `Sending…` and is disabled.
- When it has arrived, the field is empty and an element with `role="status"`
  says `Thank you`.
- When it fails, an element with `role="alert"` says `Could not send: ` and the
  message of the error. The text is still in the field, so nobody writes it
  twice.
- A text that is empty, or only spaces, is not sent. The alert says
  `Write something first`.

An old alert or thank-you leaves when the next result arrives.
