# Hints

1. There are two things to keep: what the server last said, and what the user
   should see meanwhile. The first is ordinary state.
2. `useOptimistic(saved)` gives you the second. It equals `saved`, until you set
   it inside an action, and equals `saved` again when the action is over.
3. The action is an async function in `startTransition`. Set the optimistic
   value first, then `await` the server.
4. A failure needs no code to go back. If the action ends and `saved` did not
   change, the old value returns. You only add the message.
5. Work out the next value from what the button shows, not from `saved`.
