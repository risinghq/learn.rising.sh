using LinearAlgebra

function backward_euler(A, y0, dt, n)
    y = y0
    for _ in 1:n
        y = y .+ dt .* (A * y)
    end
    return y
end
