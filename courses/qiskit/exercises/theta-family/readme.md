# A family of circuits in theta

Complete `base` only once: an RX with the parameter `theta` on qubit 0, a CX
from 0 to 1, and the measurement of everything. Then fill `family` with 21
circuits derived from `base`, with $theta$ from 0 to $pi$ (both ends included),
so that $P ( 11 ) = sin^2 ( theta / 2 )$. Catch: no circuit in `family` keeps
`theta` free, but `base` does.
