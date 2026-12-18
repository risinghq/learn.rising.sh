# A request that refuses late answers

`Profile` in `fetch-status.jsx` loads a user when you press `Load`, and `Cancel`
stops waiting. Its state is one of four:

- `{ status: "idle" }`
- `{ status: "loading" }`
- `{ status: "success", data }`
- `{ status: "error", error }`

`fetchReducer` accepts every action in every state. Press `Load`, then `Cancel`,
and when the answer lands the name appears anyway.

Change `fetchReducer` so that it only takes the actions that make sense now:

- `fetch` starts loading from idle, success or error. The new state holds no old
  `data` or `error`.
- `resolve`, `reject` and `cancel` apply only while loading. `cancel` returns to
  idle.
- Any other action, in any state, returns `state` itself, so React skips the
  render.

Leave `Profile` as it is.
