function running_mean!(out, xs)
    for i in 2:length(xs)
        xs[i] += xs[i-1]
    end
    out .= xs ./ (1:length(xs))
    return out
end
