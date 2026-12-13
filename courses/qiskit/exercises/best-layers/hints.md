# Hints

1. Try the values of `k` in increasing order and keep the last one that fits.
2. In each try, backpropagate `layers[-k:]` over the same observable.
3. Stop the loop when the observable's size goes over the limit.
