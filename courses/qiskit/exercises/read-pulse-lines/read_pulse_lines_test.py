from read_pulse_lines import parse_lines

RAW = """main,rz_0,Qubit 0,1393,0,shift_phase
main,sx_0,Qubit 0,1393,9,play
main,measure_0,Qubit 0,1402,64,play
main,measure_0,AWGR0_0,1523,325,capture"""


def test_reads_four_lines_and_converts_the_numbers():
    got = parse_lines(RAW)
    assert len(got) == 4 and got[0]["start"] == 1393 and got[-1]["duration"] == 325, (
        f"With the lines from the lesson, `parse_lines` returns {got}."
    )


def test_another_line():
    text = "branch,pulse,channel,7,11,play"
    got = parse_lines(text)
    assert got == [
        {
            "branch": "branch",
            "instruction": "pulse",
            "channel": "channel",
            "start": 7,
            "duration": 11,
            "pulse": "play",
        }
    ], f"With text = {text!r}, `parse_lines` returns {got}."
