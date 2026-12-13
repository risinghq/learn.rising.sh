def measure_in_y(preparation):
    qc = preparation.copy()
    qc.s(0)
    qc.h(0)
    qc.measure_all()
    return qc
