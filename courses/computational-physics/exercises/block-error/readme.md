# Block error

In `block_error.py`, write `block_error(series, size)`. Neighbouring
measurements are correlated, so a plain error bar is too small. Group them
instead.

Cut the series into blocks of `size` values. Drop the leftover values at the
end. Take the average of each block. Return the standard error of those block
averages: their sample standard deviation (divide by `nb - 1`) over `sqrt(nb)`,
where `nb` is the number of blocks.
