def run_function(backend_name="fake_fez"):
    return {
        "kind": "circuit",
        "states": ["QUEUED", "INITIALIZING", "RUNNING", "DONE"],
        "value": 0.0,
    }
