using LinearAlgebra

function solve_columns(A, B)
    return A \ B
end

println(solve_columns([2.0 1.0; 1.0 3.0], [1.0 0.0; 2.0 1.0]))
