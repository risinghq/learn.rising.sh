export function TextField({ label, hint, error, ...rest }) {
  const note = error || hint;

  return (
    <div className="field">
      <label htmlFor="field">{label}</label>
      <input
        {...rest}
        id="field"
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? "note" : undefined}
      />
      {note && <p id="note">{note}</p>}
    </div>
  );
}
