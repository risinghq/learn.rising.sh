# The CHSH S value

Write `S_value(evs)` for CHSH. It takes a matrix with rows $chevron.l Z Z
chevron.r$, $chevron.l Z X chevron.r$, $chevron.l X Z chevron.r$, $chevron.l X X
chevron.r$ and returns $S = Z Z - Z X + X Z + X X$ for each column. With
`evs_chsh` the maximum of $| S |$ must pass 2, the classical bound.
