import re


def received(script, config):
    return re.search(r"--qpu=(\S+)", script).group(1).split(",")
