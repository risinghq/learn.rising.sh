# Hints

1. The shape of the PUB has one dimension per batch of parameters.
2. Multiply all the dimensions of `pub.shape`. `math.prod` does it for a tuple.
3. Each of those circuits runs `pub.shots` times.
