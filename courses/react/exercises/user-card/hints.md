# Hints

1. Loading data is an effect that depends on `id`. Keep the status and the user
   in state.
2. Set the state back to loading at the start of the effect, then start the
   request with `fetchUser(id).then(onSuccess, onFailure)`.
3. The effect's cleanup runs before the next effect. Make it flip a
   `let current = true` flag to `false`, and set state in the callbacks only
   while `current` is true.
