def measurement_bases(observable):
    return [label.replace("I", "Z") for label in observable.paulis.to_labels()]
