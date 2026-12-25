import { useEffect, useReducer, useRef, useState } from "react";

const STORAGE_KEY = "trip-expenses";

function load() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
}

function money(cents) {
  return (cents / 100).toFixed(2);
}

function signed(cents) {
  return cents > 0 ? `+${money(cents)}` : money(cents);
}

function balances(people, expenses) {
  const totals = Object.fromEntries(people.map((person) => [person, 0]));

  for (const { payer, cents } of expenses) {
    const share = Math.floor(cents / people.length);
    const left = cents % people.length;

    totals[payer] += cents;
    people.forEach((person, i) => {
      totals[person] -= share + (i < left ? 1 : 0);
    });
  }

  return totals;
}

function reducer(expenses, action) {
  switch (action.type) {
    case "add":
      return [...expenses, action.expense];
    case "change":
      return expenses.map((e) =>
        e.id === action.expense.id ? action.expense : e,
      );
    case "remove":
      return expenses.filter((e) => e.id !== action.id);
    default:
      return expenses;
  }
}

function ExpenseForm({ people, expense, nextId, onSave }) {
  const [what, setWhat] = useState(expense?.what ?? "");
  const [payer, setPayer] = useState(expense?.payer ?? people[0]);
  const [amount, setAmount] = useState(expense ? money(expense.cents) : "");
  const [error, setError] = useState(null);
  const whatRef = useRef(null);
  const amountRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    const cents = Math.round(Number(amount) * 100);

    if (what.trim() === "") {
      setError("Say what it was for");
      whatRef.current.focus();
      return;
    }
    if (!(cents > 0)) {
      setError("Enter an amount above zero");
      amountRef.current.focus();
      return;
    }

    onSave({
      id: expense?.id ?? nextId,
      what: what.trim(),
      payer,
      cents,
    });
    setWhat("");
    setAmount("");
    setError(null);
    whatRef.current.focus();
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        What
        <input
          ref={whatRef}
          value={what}
          onChange={(e) => setWhat(e.target.value)}
        />
      </label>
      <label>
        Paid by
        <select value={payer} onChange={(e) => setPayer(e.target.value)}>
          {people.map((person) => (
            <option key={person}>{person}</option>
          ))}
        </select>
      </label>
      <label>
        Amount
        <input
          ref={amountRef}
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button>{expense ? "Save" : "Add"}</button>
    </form>
  );
}

export function Trip({ people }) {
  const [expenses, dispatch] = useReducer(reducer, null, load);
  const nextId = expenses.length + 1;
  const [editingId, setEditingId] = useState(null);
  const editing = expenses.find((e) => e.id === editingId);
  const totals = balances(people, expenses);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses]);

  function handleSave(expense) {
    dispatch({ type: editing ? "change" : "add", expense });
    setEditingId(null);
  }

  return (
    <main>
      <ExpenseForm
        key={editing?.id ?? "new"}
        people={people}
        expense={editing}
        nextId={nextId}
        onSave={handleSave}
      />
      <ul aria-label="Expenses">
        {expenses.map((e) => (
          <li key={e.id}>
            <span>
              {e.what}: {money(e.cents)}, paid by {e.payer}
            </span>
            <button onClick={() => setEditingId(e.id)}>Edit {e.what}</button>
            <button onClick={() => dispatch({ type: "remove", id: e.id })}>
              Delete {e.what}
            </button>
          </li>
        ))}
      </ul>
      <ul aria-label="Balances">
        {people.map((person) => (
          <li key={person}>
            {person} {signed(totals[person])}
          </li>
        ))}
      </ul>
    </main>
  );
}
