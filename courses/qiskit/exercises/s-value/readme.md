# The CHSH S value

Write `S_value(evs)` for CHSH. It takes a matrix with rows $\langle ZZ\rangle$,
$\langle ZX\rangle$, $\langle XZ\rangle$, $\langle XX\rangle$ and returns
$S=ZZ-ZX+XZ+XX$ for each column. With `evs_chsh` the maximum of $|S|$ must pass
2, the classical bound.
