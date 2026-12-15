import { useReducer, useState } from "react";

export function todoReducer(todos, action) {
  switch (action.type) {
    case "add": {
      const id = Math.max(0, ...todos.map((todo) => todo.id)) + 1;
      todos.push({ id, text: action.text, done: false });
      return [...todos];
    }
    case "toggle":
      return todos.map((todo) => {
        if (todo.id === action.id) todo.done = !todo.done;
        return todo;
      });
    case "remove":
      return todos.filter((todo) => todo.id !== action.id);
    default:
      return todos;
  }
}

export function Todos() {
  const [todos, dispatch] = useReducer(todoReducer, []);
  const [text, setText] = useState("");
  const left = todos.filter((todo) => !todo.done).length;

  function add(event) {
    event.preventDefault();
    dispatch({ type: "add", text });
    setText("");
  }

  return (
    <div>
      <form onSubmit={add}>
        <label>
          New todo
          <input value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <button>Add</button>
      </form>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            <label>
              <input
                type="checkbox"
                checked={todo.done}
                onChange={() => dispatch({ type: "toggle", id: todo.id })}
              />
              {todo.text}
            </label>
            <button onClick={() => dispatch({ type: "remove", id: todo.id })}>
              Remove {todo.text}
            </button>
          </li>
        ))}
      </ul>
      <p>{left} left</p>
    </div>
  );
}
