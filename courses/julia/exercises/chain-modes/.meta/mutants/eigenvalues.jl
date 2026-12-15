using LinearAlgebra

chain_frequencies(n) = eigvals(SymTridiagonal(fill(2.0, n), fill(-1.0, n - 1)))
