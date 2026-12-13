import re


def received(script, config):
    requested = re.search(r"--qpu=(\S+)", script).group(1).split(",")
    defined = {resource["name"] for resource in config["resources"]}
    return [name for name in requested if name in defined]
