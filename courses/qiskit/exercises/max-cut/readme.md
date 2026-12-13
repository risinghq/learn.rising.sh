# Max-cut with a QUBO

Write `max_cut(edges, n)`. Build the QUBO dictionary with
`2*x_i*x_j - x_i - x_j` for each edge. Find the binary assignment with the
lowest energy. Return `(qubo, assignment, number_of_cut_edges)`.
