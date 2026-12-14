# Hints

1. Read the props from the function's argument:
   `function Greeting({ name, unread })`.
2. Put a value in JSX with braces: `<h1>Hello, {name}!</h1>`.
3. `{unread > 0 && <p>…</p>}` renders the paragraph only when there is something
   to count. Write `unread > 0`, not `unread`: React renders the number `0` as
   text.
4. Pick the word with a condition: `unread === 1 ? "message" : "messages"`.
