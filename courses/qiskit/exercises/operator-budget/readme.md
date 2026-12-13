# Operator budget

Fix `terms_with_budget(limit)`. It creates the OBP budget from the limit it
receives and returns `(terms, depth, value)` without exceeding that limit.
