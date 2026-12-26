# Reducers

An upload fails, and the page says "Could not upload". You press Retry. Now a
spinner turns above the words "Could not upload", and both stay there until the
file is up.

The Retry button sets `isLoading` to true, as it should. Setting `isError` back
to false is a second line, in a second place, and it is missing. Each handler
has to know every rule of the screen, and this one forgot a rule.

A reducer puts those rules in one function. It starts here with a counter and
comes back to the upload once you can write the version that cannot show both.

## useReducer

A reducer takes the current state and an action, and returns the next state:

```jsx
import { useReducer } from "react";

function counter(count, action) {
  switch (action.type) {
    case "add":
      return count + action.amount;
    case "reset":
      return 0;
    default:
      return count;
  }
}

function Counter() {
  const [count, dispatch] = useReducer(counter, 0);
  return (
    <button onClick={() => dispatch({ type: "add", amount: 1 })}>
      {count}
    </button>
  );
}
```

A handler no longer computes the new state. It says what happened, and the
reducer decides what that means. The reducer is a plain function, so a test
calls it without rendering anything.

## An action says what happened

In a todo app, a click ticks a todo, and so does the space bar. One day you want
to show when each one was finished, so you add a date where the click is
handled. It works, until you see todos that are done and have no date. They were
ticked with the space bar.

There was a reducer, and it did not help. This is what both handlers sent to it:

```jsx
dispatch({
  type: "set_todos",
  todos: todos.map((t) => (t.id === todo.id ? { ...t, done: !t.done } : t)),
});
```

What it means to tick a todo is written in the handler, so it is written twice,
and you changed one of them. The reducer only stores what it is given. Send what
the user did, and leave the meaning to the reducer:

```jsx
dispatch({ type: "toggle", id: todo.id });
```

The date now goes into the reducer, in one place, and both ways to tick a todo
have it.

## Never change the old state

React decides whether to render again by comparing the new state with the old
one by reference. A reducer that edits the array it received and returns it
hands React the same reference, and nothing renders:

```jsx
function broken(todos, action) {
  todos.push({ id: 1, text: action.text });
  return todos;
}
```

Return a new value instead. Spread to copy an array or an object, `map` to
replace one item, `filter` to remove one:

```jsx
const added = [...todos, { id: 4, text: "milk" }];
const toggled = todos.map((t) => (t.id === 4 ? { ...t, done: !t.done } : t));
const removed = todos.filter((t) => t.id !== 4);
```

Guess before you read on. `todos` holds 1,000 items, and one of them has id 4.
How many new todo objects does the `toggled` line make?

1. One.
2. 1,000.
3. None.

<details data-answer="1">
<summary>Result</summary>

The first. `map` makes a new array, but for every other todo the function
returns the object it was given.

</details>

Each line leaves `todos` as it was. The copy is shallow: the new array holds the
same todo objects as the old one, except the one you replaced.

Move the slider through six actions. Each step builds a new array, and only the
todo the action touched is a new object. The rest are shared with the step
before. Because the reducer never changes its input, the state after any step is
the reducer run over the actions up to that step. Replay the same actions and
you get the same state.

```figure
reducer-replay
```

Copying sounds expensive, so we measured it on a 2017 laptop CPU. Spreading a
list of 1,000 items into a new array took about 1 µs, and 10,000 items between
10 and 20 µs. Replacing one item with `map` costs more, since it calls a
function for every item: about 13 µs for 1,000 items and 140 µs for 10,000. A
frame at 60 Hz lasts 16.7 ms. The copy starts to matter at around 100,000 items,
where the `map` took 1.4 ms. Lists that long have other problems first.

Try it. Click Add, and a line appears. Then change `reducer` to push onto `list`
and return it: the click stops working.

```jsx playground
import { useReducer } from "react";

function reducer(list, action) {
  if (action.type === "add") return [...list, `item ${list.length + 1}`];
  return list;
}

export default function App() {
  const [list, dispatch] = useReducer(reducer, []);

  return (
    <div>
      <button onClick={() => dispatch({ type: "add" })}>Add</button>
      <ul>
        {list.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
```

```exercise
todos
fix-mutation
```

## One status, not three flags

A request is idle, loading, done or failed. The first version most people write
keeps a flag for each:

```jsx
const [isLoading, setIsLoading] = useState(false);
const [isError, setIsError] = useState(false);
const [data, setData] = useState(null);
```

Loading or not, failed or not, data or not: that makes eight combinations, and
this screen has only four states. The upload with a spinner over its error was
one of the other four. A single `status` field makes those impossible to write:

```jsx
function request(state, action) {
  switch (action.type) {
    case "fetch":
      return { status: "loading" };
    case "resolve":
      return { status: "success", data: action.data };
    case "reject":
      return { status: "error", error: action.error };
    default:
      return state;
  }
}
```

A screen that keeps the old data visible while it loads new data has a fifth
state. Give it a name of its own, such as `refreshing`, and carry the data with
it.

The reducer is also the place to refuse an action that makes no sense now. A
`resolve` that arrives while nothing is loading is a late answer, and the
reducer can return `state` unchanged.

```exercise
fetch-status
```
