using LinearAlgebra

function solve_columns(A, B)
    return (A' * A) \ (A' * B)
end
