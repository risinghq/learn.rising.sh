# Undo the measurement flips

Write `undo_flips(item)`. Executor returns the bits as they came out, and
measurement twirling flipped some at random and noted which in
`item["measurement_flips.meas"]`. Return the corrected measurements, with the
same shape as `item["meas"]`.
