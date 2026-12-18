def moved(pins, installed):
    names = []
    for line in pins.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        name, version = line.split("==")
        if installed.get(name) != version:
            names.append(name)
    return sorted(names)
