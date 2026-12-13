# Hints

1. Between one shot and the next, the qubit resets and waits. That time is QPU
   time too.
2. The variable `wait` already adds the `reset` and `default_rep_delay`. You
   only need to use it in the `usage +=` line.
3. The form is `usage += (___ + ___) * shots`.
