COST = {"stages": 0}


def build(inputs):
    COST["stages"] += 1
    return [object() for _ in range(inputs["t_steps"] + 1)]


def validate(inputs):
    if not isinstance(inputs.get("t_steps"), int) or inputs["t_steps"] < 1:
        raise ValueError("t_steps must be a positive integer")


def my_function(inputs):
    validate(inputs)
    circuits = build(inputs)
    return len(circuits)
