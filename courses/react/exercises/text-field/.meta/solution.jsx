import { useId } from "react";

export function TextField({ label, hint, error, ...rest }) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error || hint;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        {...rest}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? noteId : undefined}
      />
      {note && <p id={noteId}>{note}</p>}
    </div>
  );
}
