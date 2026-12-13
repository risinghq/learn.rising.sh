def received(script, config):
    return [resource["name"] for resource in config["resources"] if resource["name"] in script]
