def suggest(diff):
    diff = round(diff)
    techniques = []
    if diff < 90:
        techniques.append("PEA")
    if diff < 80:
        techniques.append("ZNE")
    return techniques


for diff in (95, 90, 85, 50):
    print(f"{diff} %: {suggest(diff)}")
