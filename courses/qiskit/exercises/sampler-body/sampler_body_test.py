import json

from sampler_body import parameters, prediction, sampler_body


def test_pub_is_openqasm_3_text_none_and_500():
    pub = sampler_body["params"]["pubs"][0]
    assert pub[0].startswith("OPENQASM 3") and pub[1] is None and pub[2] == 500, (
        f"The PUB carries {pub[1:]} after the circuit."
    )


def test_your_bet_matches_parameters():
    real = repr(parameters)
    assert prediction == real, f"You bet {prediction}, but `parameters` is {real}."


def test_body_is_json():
    assert json.loads(json.dumps(sampler_body)) == sampler_body, "`sampler_body` changes when it goes through JSON."
    sent = json.dumps(sampler_body["params"]["pubs"][0][1])
    assert sent == "null", f"In JSON, `parameters` is sent as {sent}."
