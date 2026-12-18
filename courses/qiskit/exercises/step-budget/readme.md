# The best step count

Complete `best_steps(n, trotter, cz_error)`. `trotter[r - 1]` is the Trotter
error of a run with $r$ steps on a chain of $n$ spins, for $r = 1, 2, dots$ up
to the length of the list. Each step costs $2 (n - 1)$ CZ, and each CZ fails
with probability `cz_error`. Return the number of steps $r$ that makes the total
error $1 - (1 - epsilon_T) (1 - epsilon_g)$ smallest, counting from 1.
