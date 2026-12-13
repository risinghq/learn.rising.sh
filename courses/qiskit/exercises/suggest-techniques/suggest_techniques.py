def suggest(diff):
    techniques = []
    # TODO: add "PEA" if diff < 90 and also "ZNE" if diff < 80
    return techniques


for diff in (95, 90, 85, 50):
    print(f"{diff} %: {suggest(diff)}")
