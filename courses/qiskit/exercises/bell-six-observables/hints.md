# Hints

1. An Estimator PUB is a tuple `(circuit, observables)`, and `run` takes a list
   of PUBs.
2. `estimator.run([(isa_bell, mapped)]).result()[0].data.evs` holds one value
   per observable, in the same order.
3. Pair `labels` with `evs` using `dict(zip(labels, evs))`.
