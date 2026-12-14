function running_mean!(out, xs)
    # your code here
    return out
end

xs = rand(1_000_000)
out = similar(xs)
running_mean!(out, xs)
println("bytes allocated by a second call: ", @allocated running_mean!(out, xs))
