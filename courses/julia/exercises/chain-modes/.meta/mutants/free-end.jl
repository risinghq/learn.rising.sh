using LinearAlgebra

function chain_frequencies(n)
    diagonal = fill(2.0, n)
    diagonal[end] = 1.0
    return sqrt.(eigvals(SymTridiagonal(diagonal, fill(-1.0, n - 1))))
end
