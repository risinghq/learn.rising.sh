# Reducers

When state has several parts that change in related ways, `useState` spreads the
rules over many handlers. A reducer puts every change in one function.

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

Each line leaves `todos` as it was. The copy is shallow, so the items you did
not touch are shared, which costs nothing.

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

In `todos` you write the reducer of a todo list. In `fix-mutation` a cart does
not update, and you find why.

```exercise
todos
fix-mutation
```
