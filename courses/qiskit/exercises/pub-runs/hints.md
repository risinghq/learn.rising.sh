# Hints

1. The shape of the PUB has one dimension per batch of parameters.
2. Multiply all the dimensions of `pub.shape`.
3. The total is `math.prod(pub.shape) * pub.shots`.
