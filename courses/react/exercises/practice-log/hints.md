# Hints

1. The level follows from the minutes, so a small function outside the component
   can work it out.
2. Each level is 15 minutes wide. Divide, round up, and do not let the result
   pass 4.
3. React leaves an attribute out when its value is `undefined`:
   `aria-current={… ? "date" : undefined}`.
4. A custom property goes in the `style` object, with its name in quotes.
