# Stop absorbing

Write `best_cut(cuts, shots)`. Each cut is `(k, bias, variances)`: the number of
absorbed layers, the error the device noise leaves, and the variance of one shot
in each measurement group. The `shots` are split equally between the groups.
Return the `k` with the smallest total error, the square root of the bias
squared plus the variance of the estimate. The trap: a cut with more groups
gives fewer shots to each one.
