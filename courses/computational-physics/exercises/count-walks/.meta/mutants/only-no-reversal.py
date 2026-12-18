def count_walks(n):
    if n == 0:
        return 1
    return 4 * 3 ** (n - 1)
