# Hints

1. `createContext(null)` makes the channel. The provider puts a value on it, and
   `useContext` reads it anywhere below.
2. `ThemeProvider` calls `useState(initial)` and passes `{ theme, toggle }` to
   `ThemeContext`'s `value` prop.
3. `useTheme` calls `useContext(ThemeContext)`. A `null` result means no
   provider is above, so throw.
4. `toggle` is `() => setTheme((t) => (t === "light" ? "dark" : "light"))`.
