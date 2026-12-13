# Hints

1. Widen three things in the pattern: the name, the quotes and the minimum
   value.
2. A non-capturing group such as `(?:api_?key|token)` allows several names. The
   opening and closing quotes must match.
3. Capture the opening quote with `(["'])` and require the same one at the end
   with `\1`.
