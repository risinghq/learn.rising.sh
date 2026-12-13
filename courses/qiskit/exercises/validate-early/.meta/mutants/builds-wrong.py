COST = {"stages": 0}


def my_function(inputs):
    COST["stages"] += 1
    if inputs.get("t_steps", 0) < 1:
        raise ValueError("t_steps must be a positive integer")
    return inputs["t_steps"]
