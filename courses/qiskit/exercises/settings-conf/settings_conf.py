def config_text():
    # TODO: fix the options so the default drawer is mpl and transpile does not optimize
    return """[default]
circuit_drawer = text
transpile_optimization_level = 1
"""
