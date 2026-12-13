from create_target import create_target


def instructions():
    return sorted(create_target([(0, 1), (1, 2)]).operation_names)


def cz_pairs(pairs):
    return sorted(create_target(pairs).qargs_for_operation_name("cz"))


def test_target_has_the_five_instructions():
    got = instructions()
    assert got == ["cz", "measure", "rz", "sx", "x"], (
        f"`create_target` defines the instructions {got}."
    )


def test_cz_joins_the_given_pairs():
    got = cz_pairs([(0, 1), (1, 2)])
    assert got == [(0, 1), (1, 2)], (
        f"With the pairs [(0, 1), (1, 2)], `create_target` puts the CZ on {got}."
    )


def test_cz_only_on_given_pairs():
    got = cz_pairs([(1, 2)])
    assert got == [(1, 2)], f"With the pairs [(1, 2)], `create_target` puts the CZ on {got}."
