import { useReducer } from "react";

export function cartReducer(cart, action) {
  if (action.type !== "add") return cart;
  if (cart.some((line) => line.name === action.name)) {
    return cart.map((line) =>
      line.name === action.name ? { ...line, qty: line.qty + 1 } : line,
    );
  }
  return [...cart, { name: action.name, qty: 1 }];
}

export function Cart() {
  const [cart, dispatch] = useReducer(cartReducer, []);
  const items = cart.reduce((sum, line) => sum + line.qty, 0);

  return (
    <div>
      {["apple", "pear"].map((name) => (
        <button key={name} onClick={() => dispatch({ type: "add", name })}>
          Add {name}
        </button>
      ))}
      <ul>
        {cart.map((line) => (
          <li key={line.name}>
            {line.name} x{line.qty}
          </li>
        ))}
      </ul>
      <output aria-label="items">{items}</output>
    </div>
  );
}
