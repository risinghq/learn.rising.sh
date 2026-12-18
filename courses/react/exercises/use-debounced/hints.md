# Hints

1. Keep the settled value in `useState(value)` and return it.
2. In an effect, start a `setTimeout` that sets the settled value to `value`
   after `delay`. The effect depends on both `value` and `delay`.
3. Return `() => clearTimeout(timer)` from the effect. Each new value then
   cancels the timer of the one before, so only the last one settles.
