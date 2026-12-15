using LinearAlgebra

function chain_frequencies(n)
    stiffness = SymTridiagonal(fill(2.0, n), fill(-1.0, n - 1))
    return sqrt.(eigvals(stiffness))
end

println("two masses: ", chain_frequencies(2))
