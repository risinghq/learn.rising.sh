def environment(qpu, config):
    defined = {resource["name"]: resource for resource in config["resources"]}
    received = sorted(
        (defined[n] for n in qpu.split(",") if n in defined), key=lambda r: r["name"]
    )
    env = {
        "SLURM_JOB_QPU_RESOURCES": ",".join(r["name"] for r in received),
        "SLURM_JOB_QPU_TYPES": ",".join(r["type"] for r in received),
    }
    for r in received:
        for variable, value in r["environment"].items():
            env[f"{r['name']}_{variable}"] = value
    return env
