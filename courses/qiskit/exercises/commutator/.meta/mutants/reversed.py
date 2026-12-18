def commutator(a, b):
    return (b @ a - a @ b).simplify()
