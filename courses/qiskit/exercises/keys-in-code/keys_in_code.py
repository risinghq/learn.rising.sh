import re

pattern = re.compile(r'apikey\s*=\s*"([^"]{20,})"')


def files_with_keys(files):
    return sorted(name for name, text in files.items() if pattern.search(text))
