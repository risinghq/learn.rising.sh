from text_drawing import circuit, drawing


def drawn_text():
    return str(drawing)


def test_drawing_has_no_barriers():
    assert "░" not in drawn_text(), "The barriers (`░`) still show in the drawing."


def test_qubit_0_is_at_the_bottom():
    text = drawn_text()
    assert "q_2" in text and "q_0" in text, "The drawing must be text and show all three qubits."
    assert text.index("q_2") < text.index("q_0"), "q₀ is still at the top of the drawing."


def test_circuit_keeps_its_barrier():
    ops = dict(circuit.count_ops())
    assert ops.get("barrier") == 1 and ops.get("measure") == 3, (
        f"`circuit` now has the operations {ops}; drawing should not change it."
    )
