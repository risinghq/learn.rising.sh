using LinearAlgebra

function backward_euler(A, y0, dt, n)
    F = lu(I - dt * A)
    y = y0
    for _ in 1:n
        ldiv!(F, y)
    end
    return y
end
