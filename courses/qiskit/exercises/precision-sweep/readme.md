# Precision sweep

Write `spreads(precisions)`. For each `eps` in the tuple it receives, use an
estimator with 60 seeds and return a dictionary
`eps -> (ceil(1 / eps**2), standard_deviation)`.
