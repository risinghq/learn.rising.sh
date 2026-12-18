using LinearAlgebra

function solve_columns(A, B)
    return pinv(A) * B
end
