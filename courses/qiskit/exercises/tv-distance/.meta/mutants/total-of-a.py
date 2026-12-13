def tv_distance(a, b):
    na, nb = sum(a.values()), sum(b.values())
    total = 0.0
    for bitstring in set(a) | set(b):
        total += abs(a.get(bitstring, 0) / na - b.get(bitstring, 0) / na)
    return total / 2


print(tv_distance({"00": 5, "11": 5}, {"00": 50, "11": 50}))
print(tv_distance({"00": 10}, {"11": 10}))
