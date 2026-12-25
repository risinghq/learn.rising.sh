export function ConfirmDialog({ open, title, onConfirm, onClose, children }) {
  return (
    <dialog>
      <h2>{title}</h2>
      <p>{children}</p>
      <button type="button">Cancel</button>
      <button type="button">Confirm</button>
    </dialog>
  );
}
