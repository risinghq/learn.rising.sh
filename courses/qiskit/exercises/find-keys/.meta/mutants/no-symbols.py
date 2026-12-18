import re

KEY = re.compile(r"(?<![A-Za-z0-9])[A-Za-z0-9]{44}(?![A-Za-z0-9])")


def lines_with_keys(text):
    lines = enumerate(text.splitlines(), start=1)
    return [number for number, line in lines if KEY.search(line)]
