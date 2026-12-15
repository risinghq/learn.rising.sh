using LinearAlgebra

function solve_poisson(f, n)
    h = 1 / (n + 1)
    x = h .* (1:n)
    A = Matrix(Tridiagonal(fill(-1.0, n - 1), fill(2.0, n), fill(-1.0, n - 1)))
    return A \ (h^2 .* f.(x))
end
