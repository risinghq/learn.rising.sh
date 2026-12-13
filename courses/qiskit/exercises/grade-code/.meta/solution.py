def passes(code, expected):
    namespace = {}
    try:
        exec(code, namespace)
        return bool(namespace["value"]() == expected)
    except Exception:
        return False
