from qasm_instruction_count import imported, prediction


def test_your_bet_is_the_number_of_instructions_of_imported():
    assert prediction == len(imported.data), (
        "Your bet does not match `len(imported.data)`. A `measure` on a 2-bit register is two instructions."
    )


def test_same_program():
    ops = dict(imported.count_ops())
    assert ops == {"h": 1, "cx": 1, "measure": 2}, (
        f"`imported` now has the operations {ops}; the program from the lesson changed."
    )
