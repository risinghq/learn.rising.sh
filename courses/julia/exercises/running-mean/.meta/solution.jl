function running_mean!(out, xs)
    total = zero(eltype(out))
    for i in eachindex(xs, out)
        total += xs[i]
        out[i] = total / i
    end
    return out
end

xs = rand(1_000_000)
out = similar(xs)
running_mean!(out, xs)
println("bytes allocated by a second call: ", @allocated running_mean!(out, xs))
