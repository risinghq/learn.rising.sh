# The options copy

`est` must use 5000 shots, but `opts` is copied when the `Estimator` is created,
so changing it afterwards has no effect. Fix the code so that `est` uses 5000
shots.
