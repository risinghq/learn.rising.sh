using LinearAlgebra

function solve_poisson(f, n)
    # your code here
    return zeros(n)
end

println("u at the midpoint: ", solve_poisson(x -> 1.0, 3)[2])
