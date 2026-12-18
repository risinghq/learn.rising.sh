# Count the nodes

In `count_nodes.py`, write `count_nodes(psi)`. It takes a NumPy array of wave
function values on a grid and returns the number of nodes, as an `int`.

A node is a place where `psi` changes sign. Count each change between one value
and the next one of the opposite sign. A value that is exactly zero is not a
sign: skip it, and compare the values on either side of it.

The ground state has no node, the first excited state has one, and so on.
