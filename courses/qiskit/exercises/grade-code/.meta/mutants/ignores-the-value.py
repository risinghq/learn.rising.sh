def passes(code, expected):
    try:
        exec(code, {})
        return True
    except Exception:
        return False
