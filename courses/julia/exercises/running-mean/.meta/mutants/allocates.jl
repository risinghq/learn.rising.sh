function running_mean!(out, xs)
    out .= cumsum(xs) ./ (1:length(xs))
    return out
end
