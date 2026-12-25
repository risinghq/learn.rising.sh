import { useEffect, useId, useRef } from "react";

export function ConfirmDialog({ open, title, onConfirm, onClose, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (open) {
      dialogRef.current.showModal();
    } else {
      dialogRef.current.close();
    }
  }, [open]);

  function handleConfirm() {
    onConfirm();
    dialogRef.current.close();
  }

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose}>
      <h2 id={titleId}>{title}</h2>
      <p>{children}</p>
      <button type="button" onClick={() => dialogRef.current.close()}>
        Cancel
      </button>
      <button type="button" onClick={handleConfirm}>
        Confirm
      </button>
    </dialog>
  );
}
