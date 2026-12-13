from job_per_shots import sampler, isa, shots


def test_each_pub_keeps_its_number_of_shots():
    assert shots == [64, 128], f"`shots` is {shots}."


def test_default_shots_untouched():
    got = sampler.run([isa]).result()[0].data.meas.num_shots
    assert got == 4000, f"`sampler.run([isa])` uses {got} shots."
