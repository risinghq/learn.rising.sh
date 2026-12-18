# The chat that keeps reconnecting

`ChatRoom` in `fix-reconnect.jsx` opens a connection with
`connect({ url, retries: 3 })` and closes it in the effect's cleanup. The url is
`wss://HOST/ROOM`. Every time its parent renders, the chat drops the connection
and opens a new one, even when nothing changed.

Fix `ChatRoom` so that:

- rendering again with the same `host`, `room` and `connect` keeps the
  connection;
- a new `host` or `room` closes the old connection and opens one for the new
  url;
- leaving the screen closes the connection.
