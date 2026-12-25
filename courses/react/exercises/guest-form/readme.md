# A form that puts you in the right place

Write `GuestForm` in `guest-form.jsx`. It takes a function `onAdd` and shows a
form with two fields, `Name` and `Seats`, and a button `Add`.

The button and Enter both call `onAdd({ name, seats })`, with `seats` as a
number. Then the fields are empty, and the focus is on `Name`, ready for the
next guest. The browser must not load the page again.

The form refuses a wrong guest. It does not call `onAdd`, it shows a message in
an element with `role="alert"`, and it puts the focus on the field to fix:

- `Enter a name`, when the name is empty.
- `Enter at least one seat`, when `Seats` is not a number from 1 up.

The message leaves once a guest is added.
