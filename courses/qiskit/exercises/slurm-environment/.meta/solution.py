def environment(qpu, config):
    defined = {resource["name"]: resource for resource in config["resources"]}
    received = [defined[name] for name in qpu.split(",") if name in defined]
    env = {
        "SLURM_JOB_QPU_RESOURCES": ",".join(resource["name"] for resource in received),
        "SLURM_JOB_QPU_TYPES": ",".join(resource["type"] for resource in received),
    }
    for resource in received:
        for variable, value in resource["environment"].items():
            env[f"{resource['name']}_{variable}"] = value
    return env
