import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

const ToastContext = createContext(null);

function Toast({ id, text, duration, onRemove }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const held = hovered || focused;

  useEffect(() => {
    if (held) return undefined;

    const timer = setTimeout(() => onRemove(id), duration);
    return () => clearTimeout(timer);
  }, [held, id, duration, onRemove]);

  return (
    <div
      className="toast"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <p>{text}</p>
      <button type="button" aria-label="Dismiss" onClick={() => onRemove(id)}>
        ×
      </button>
    </div>
  );
}

export function ToastProvider({ duration = 5000, children }) {
  const [toasts, setToasts] = useState([]);
  const lastId = useRef(0);

  const show = useCallback((text) => {
    lastId.current += 1;
    const id = lastId.current;
    setToasts((old) => [...old, { id, text }]);
  }, []);

  const remove = useCallback((id) => {
    setToasts((old) =>
      old.filter(
        (toast) => toast.text !== old.find((other) => other.id === id)?.text,
      ),
    );
  }, []);

  return (
    <ToastContext value={show}>
      {children}
      {createPortal(
        <section aria-label="Messages" aria-live="polite">
          {toasts.map(({ id, text }) => (
            <Toast
              key={id}
              id={id}
              text={text}
              duration={duration}
              onRemove={remove}
            />
          ))}
        </section>,
        document.body,
      )}
    </ToastContext>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
