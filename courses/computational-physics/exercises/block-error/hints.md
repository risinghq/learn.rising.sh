# Hints

1. The number of whole blocks is `len(series) // size`.
2. Block `b` holds `series[b * size : (b + 1) * size]`.
3. Standard error: `sqrt(sum((m - mean)**2) / (nb - 1) / nb)`.
