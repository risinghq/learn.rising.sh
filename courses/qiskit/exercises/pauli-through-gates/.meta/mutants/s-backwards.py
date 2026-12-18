def pauli_through_gates(label, gates):
    sign = label.startswith("-")
    letters = label.lstrip("+-")[::-1]
    x = [c in "XY" for c in letters]
    z = [c in "ZY" for c in letters]
    for name, qubits in gates:
        a = qubits[0]
        if name == "h":
            sign ^= x[a] and z[a]
            x[a], z[a] = z[a], x[a]
        elif name == "s":
            sign ^= x[a] and not z[a]
            z[a] ^= x[a]
        elif name == "cx":
            b = qubits[1]
            sign ^= x[a] and z[b] and x[b] == z[a]
            x[b] ^= x[a]
            z[a] ^= z[b]
    letters = "".join("IZXY"[2 * xq + zq] for xq, zq in zip(x, z))
    return ("-" if sign else "+") + letters[::-1]


circuit = [("h", [0]), ("cx", [0, 1]), ("cx", [1, 2]), ("s", [2]), ("h", [2])]
for row in ["IIZ", "IZI", "ZII"]:
    print(row, "->", pauli_through_gates(row, circuit))
