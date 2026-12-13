def conflicts(values):
    return sorted(
        {
            (short, long)
            for short in values
            for long in values
            if short != long and short in long
        }
    )
