import { useState } from "react";
import { createPortal } from "react-dom";

function CategoryForm({ onSave }) {
  const [name, setName] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    event.stopPropagation();
    onSave(name);
  }

  return createPortal(
    <form aria-label="New category" onSubmit={handleSubmit}>
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <button>Save</button>
    </form>,
    document.body,
  );
}

export function ExpenseForm({ onAdd }) {
  const [what, setWhat] = useState("");
  const [categories, setCategories] = useState(["Food", "Travel"]);
  const [category, setCategory] = useState("Food");
  const [naming, setNaming] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    onAdd({ what, category });
    setWhat("");
  }

  function saveCategory(name) {
    setCategories([...categories, name]);
    setCategory(name);
    setWhat("");
    setNaming(false);
  }

  return (
    <form aria-label="New expense" onSubmit={handleSubmit}>
      <label>
        What
        <input value={what} onChange={(e) => setWhat(e.target.value)} />
      </label>
      <label>
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <button type="button" onClick={() => setNaming(true)}>
        New category
      </button>
      <button>Add</button>
      {naming && <CategoryForm onSave={saveCategory} />}
    </form>
  );
}
