import os
import tempfile
from pathlib import Path

from qiskit import QuantumCircuit, transpile
from qiskit.user_config import get_config

from settings_conf import config_text


def with_config(text):
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / "settings.conf"
        path.write_text(text, encoding="utf-8")
        os.environ["QISKIT_SETTINGS"] = str(path)
        try:
            read = get_config()
            two_h = QuantumCircuit(1)
            two_h.h(0)
            two_h.h(0)
            ops = dict(transpile(two_h).count_ops())
        except Exception:
            return None, None
        finally:
            del os.environ["QISKIT_SETTINGS"]
    return read, ops


def test_qiskit_reads_mpl_as_the_default_drawer():
    read, _ = with_config(config_text())
    got = "a file Qiskit cannot read" if read is None else read.get("circuit_drawer")
    assert got == "mpl", f"With the `settings.conf` from `config_text`, the default drawer is {got}."


def test_hadamards_are_kept():
    _, ops = with_config(config_text())
    got = "a file Qiskit cannot read" if ops is None else ops
    assert got == {"h": 2}, (
        f"With the `settings.conf` from `config_text`, `transpile` leaves {got} on a circuit with two `h`."
    )
