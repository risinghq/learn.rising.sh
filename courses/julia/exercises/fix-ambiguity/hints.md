# Hints

1. The error names the call, `+(::Feet, ::Feet)`. The `(Feet, Length)` method is
   narrower in the first argument and the `(Length, Feet)` method in the second,
   so neither wins.
2. A method narrower than both in every argument wins over both. Only one
   signature is: `(a::Feet, b::Feet)`.
3. Both values are already in feet, so add them: `Feet(a.v + b.v)`.
