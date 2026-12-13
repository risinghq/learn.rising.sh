# Hints

1. The guard computes the cost even when it will block the submission, and every
   shot waits for the reset.
2. Read the reset duration from `backend.target`, and join the two conditions in
   the `return`.
3. The shapes are `backend.target["reset"][(0,)].duration + backend.___` and
   `enabled and usage_s <= ___`.
