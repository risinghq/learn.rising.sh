import { useRef, useState } from "react";

export function GuestForm({ onAdd }) {
  const [name, setName] = useState("");
  const [seats, setSeats] = useState("");
  const [error, setError] = useState(null);
  const nameRef = useRef(null);
  const seatsRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();

    if (name.trim() === "") {
      setError("Enter a name");
      nameRef.current.focus();
      return;
    }
    if (!(Number(seats) >= 1)) {
      setError("Enter at least one seat");
      seatsRef.current.focus();
      return;
    }

    onAdd({ name: name.trim(), seats: Number(seats) });
    setName("");
    setSeats("");
    setError(null);
    nameRef.current.focus();
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Name
        <input
          ref={nameRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label>
        Seats
        <input
          ref={seatsRef}
          value={seats}
          onChange={(e) => setSeats(e.target.value)}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button>Add</button>
    </form>
  );
}
