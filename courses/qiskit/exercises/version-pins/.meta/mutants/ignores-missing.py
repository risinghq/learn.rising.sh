def moved(pins, installed):
    names = []
    for line in pins.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        name, version = line.split("==")
        if name in installed and installed[name] != version:
            names.append(name)
    return sorted(names)
