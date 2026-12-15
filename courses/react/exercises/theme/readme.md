# Share a theme

`ThemeButton` in `theme.jsx` is a button that shows the current theme and
switches it. Write the two things it needs:

- `ThemeProvider` takes `children` and an optional `initial` theme, `"light"` by
  default. It holds the theme in state and shares it with everything inside.
- `useTheme()` returns `{ theme, toggle }`. `toggle` switches between `"light"`
  and `"dark"`. Every component inside one provider sees the same theme.

Used outside a `ThemeProvider`, `useTheme` throws an error whose message says
`useTheme must be used inside ThemeProvider`.
