using LinearAlgebra

function backward_euler(A, y0, dt, n)
    # your code here
    return y0
end

A = [-500.5 499.5; 499.5 -500.5]
println(backward_euler(A, [2.0, 0.0], 0.01, 100))
