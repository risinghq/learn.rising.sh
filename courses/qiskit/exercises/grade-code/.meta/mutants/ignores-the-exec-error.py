def passes(code, expected):
    namespace = {}
    try:
        exec(code, namespace)
    except Exception:
        pass
    try:
        return bool(namespace["value"]() == expected)
    except Exception:
        return False
