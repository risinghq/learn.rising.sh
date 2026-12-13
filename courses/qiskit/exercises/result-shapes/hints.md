# Hints

1. Shapes pair up by broadcasting, starting from the last axis.
2. Look at the shape of the observables and of the parameter values in each PUB.
   In `product` one has an axis of size 1 and the other stretches it.
3. Write `((shape_of_pairwise), (shape_of_product))`, with one tuple per sweep.
