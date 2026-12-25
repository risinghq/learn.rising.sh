import { useState } from "react";

export function TipJar() {
  const [total, setTotal] = useState(0);
  const [amount, setAmount] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setTotal(total + parseInt(amount, 10));
    setAmount("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Tip
        <input value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      <button>Add</button>
      <p role="status">Total: {total}</p>
    </form>
  );
}
