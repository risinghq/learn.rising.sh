using LinearAlgebra

chain_frequencies(n) = reverse(sqrt.(eigvals(SymTridiagonal(fill(2.0, n), fill(-1.0, n - 1)))))
