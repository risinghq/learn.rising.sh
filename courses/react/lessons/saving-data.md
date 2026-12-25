# Saving data

Your photo page has a heart. A click sends the like to the server, and when the
server says yes, the heart turns red. At home it feels instant.

On the bus, you tap it and nothing happens. So you tap it again. A second later
the heart turns red, and then gray. The server got both taps, a like and its
opposite, and did what you asked.

You could disable the button while it saves. That stops the second tap, and it
makes the heart feel broken for a second on every photo. What went wrong is that
the first tap had no visible result. This lesson is about that second between
the click and the answer, in a form that has to wait, and in a heart that does
not.

## A form that waits

Some answers are worth waiting for. An order is only placed when the server says
so. Then the form should show three things: that it is busy, that it worked, or
what went wrong.

In the forms lesson you passed a function as a form's `action`. That function
may be `async`, and `useActionState` keeps what it returns:

```jsx
import { useActionState } from "react";

function OrderForm({ placeOrder }) {
  const [problem, submit, isPending] = useActionState(async (old, formData) => {
    try {
      await placeOrder(formData.get("dish"));
      return null;
    } catch (error) {
      return error.message;
    }
  }, null);

  return (
    <form action={submit}>
      <input name="dish" aria-label="Dish" />
      <button disabled={isPending}>{isPending ? "Ordering…" : "Order"}</button>
      {problem && <p role="alert">{problem}</p>}
    </form>
  );
}
```

`isPending` is `true` from the submit until the function is done, and you never
set it. The function receives what it returned the last time and the values of
the fields. What it returns now is the new state.

Guess first. You type "Soup" and press Order. The server says that the kitchen
is closed. The message appears. What is in the field?

1. Soup
2. Nothing

<details data-answer="2">
<summary>Result</summary>

Nothing. React empties the fields when the action ends, and this one ended
without throwing. For React, a returned message is a result like any other.

</details>

For one word, that is a nuisance. For a long text, it is the last time that
person writes to you. Emptying a field sets it back to its `defaultValue`, so
return the text too, and give it to the field as that.

```exercise
feedback-form
```

## A heart that does not wait

A like nearly always succeeds. So show the result at once, and correct it in the
rare case that it fails. That is called an optimistic update.

You could set the state first and put it back in a `catch`. But back to what?
After three quick taps, each handler remembers another old value. It is easier
to keep two things apart: what the server last said, and what you show until it
speaks again. `useOptimistic` is made for that:

```jsx
const [saved, setSaved] = useState(false);
const [shown, setShown] = useOptimistic(saved);
```

`shown` is a copy of `saved`. Inside an action, an async function you pass to
`startTransition`, you may set it to something else. When the action ends, it is
a copy of `saved` again.

Try it. This server refuses every second time. Click, and watch the heart answer
at once, and then go back when the server says no.

```jsx playground
import { startTransition, useOptimistic, useState } from "react";

let calls = 0;

async function save(liked) {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  calls = calls + 1;
  if (calls % 2 === 0) throw new Error("offline");
  return liked;
}

export default function App() {
  const [saved, setSaved] = useState(false);
  const [shown, setShown] = useOptimistic(saved);
  const [problem, setProblem] = useState("");

  function handleClick() {
    setProblem("");
    startTransition(async () => {
      setShown(!shown);
      try {
        const answer = await save(!shown);
        startTransition(() => setSaved(answer));
      } catch (error) {
        startTransition(() => setProblem(error.message));
      }
    });
  }

  return (
    <>
      <button aria-pressed={shown} onClick={handleClick}>
        {shown ? "♥ Liked" : "♡ Like"}
      </button>
      <p>The server has: {saved ? "liked" : "not liked"}</p>
      <p role="alert">{problem}</p>
    </>
  );
}
```

No line in the `catch` puts the heart back. The action ended, `saved` had not
changed, and `shown` follows it.

After an `await`, React no longer knows that your code belongs to the
transition. That is why the setters there are in a `startTransition` of their
own.

Be optimistic only where being wrong is cheap. Nobody minds a heart that turns
gray again. "Your payment went through" must wait for the server.

```exercise
like-button
```

## The page has changed while you waited

A second is a long time for a page. While your handler waits, the user types,
clicks and gets other answers. The handler still holds the values from the
render it was made in.

This one adds what the server returns to a list:

```jsx
async function handleAdd(name) {
  const item = await saveItem(name);
  setItems([...items, item]);
}
```

You have seen this in the first unit, when two calls of `setCount(count + 1)`
added one. There, the calls were on two lines below each other. Here, a second
of waiting lies between reading `items` and writing it, and everything that
happened in that second is lost.

```exercise
fix-lost-comment
```

There is one more copy to think of. The cache from the last lesson still holds
the list from before you saved. After a save, call `forget` for each key that
the change touches, so that the next page that asks gets the new list. In
TanStack Query that is called invalidating, and most of what its mutations do is
what you did here by hand.
