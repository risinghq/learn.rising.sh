import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const UserContext = createContext(null);

export function useUser() {
  const value = useContext(UserContext);
  if (value === null) throw new Error("useUser must be used inside Shop");
  return value;
}

export function Shop({ children }) {
  const [cart, setCart] = useState(0);
  const [name, setName] = useState("Ana");
  const rename = useCallback((next) => setName(next.trim()), []);
  const value = useMemo(() => ({ name, rename }), [name, rename, cart]);

  return (
    <UserContext value={value}>
      <button onClick={() => setCart((n) => n + 1)}>Cart: {cart}</button>
      {children}
    </UserContext>
  );
}
