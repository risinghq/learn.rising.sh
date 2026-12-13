import re

pattern = re.compile(r"""(?:api_?key|token)\s*=\s*(["']?)([^"'\s]{4,})\1""")


def files_with_keys(files):
    return sorted(name for name, text in files.items() if pattern.search(text))
