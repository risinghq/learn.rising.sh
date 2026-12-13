def measure_in_y(preparation):
    qc = preparation.copy()
    qc.h(0)
    qc.measure_all()
    return qc
