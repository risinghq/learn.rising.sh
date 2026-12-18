# Peak frequency

In `peak_frequency.py`, write `peak_frequency(samples, rate)`. The file already
holds a working `dft(samples)`.

Return the strongest frequency in Hz, as a float rounded to 2 decimals. The
samples were taken `rate` times a second. Ignore bin 0 and bins above half the
sample rate. Bin $n$ stands for $n R / N$ Hz, where $N$ is the number of
samples.

For 64 samples of a 10 Hz sine taken at 64 Hz the answer is 10.0.
