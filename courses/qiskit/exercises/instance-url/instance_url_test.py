from instance_url import instance_url

BASE = "https://resource-controller.cloud.ibm.com/v2/resource_instances/"


def test_the_lesson_crn_is_encoded_in_the_path():
    crn = "crn:v1:bluemix:public:quantum-computing:us-east:a/0123456789abcdef::"
    got = instance_url(crn)
    expected = (
        BASE
        + "crn%3Av1%3Abluemix%3Apublic%3Aquantum-computing%3Aus-east%3Aa%2F0123456789abcdef%3A%3A"
    )
    assert got == expected, f"With crn = {crn!r}, `instance_url` returns {got!r}."


def test_other_region_and_account():
    crn = "crn:v1:bluemix:public:quantum-computing:eu-de:a/fedcba9876543210:3f2b::"
    got = instance_url(crn)
    expected = (
        BASE
        + "crn%3Av1%3Abluemix%3Apublic%3Aquantum-computing%3Aeu-de%3Aa%2Ffedcba9876543210%3A3f2b%3A%3A"
    )
    assert got == expected, f"With crn = {crn!r}, `instance_url` returns {got!r}."


def test_nothing_left_to_encode():
    crn = "crn:v1:bluemix:public:quantum-computing:us-east:a/0123456789abcdef:ab12::"
    got = instance_url(crn)
    path = got[len(BASE) :] if got.startswith(BASE) else got
    left = sorted({c for c in path if c in ":/"})
    assert not left, (
        f"With crn = {crn!r}, `instance_url` returns {got!r}, with {left} not encoded in the path."
    )
