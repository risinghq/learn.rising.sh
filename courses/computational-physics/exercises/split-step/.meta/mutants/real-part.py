import numpy as np


def split_step(psi, V, x, dt):
    k = 2 * np.pi * np.fft.fftfreq(len(x), d=x[1] - x[0])
    half_potential = np.exp(-0.5j * V * dt)
    kinetic = np.exp(-0.5j * k**2 * dt)
    psi = half_potential * psi
    psi = np.fft.ifft(kinetic * np.fft.fft(psi)).real
    return half_potential * psi
