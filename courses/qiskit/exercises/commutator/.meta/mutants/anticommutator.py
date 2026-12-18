def commutator(a, b):
    return (a @ b + b @ a).simplify()
