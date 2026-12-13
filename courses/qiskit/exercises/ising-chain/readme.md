# Ising chain

Write `ising_chain(n, steps, theta_x, theta_zz)`. Each step adds `rx` to every
qubit, then `rzz` on the odd pairs, then `rzz` on the even pairs, then a
barrier.
