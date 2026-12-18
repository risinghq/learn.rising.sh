import numpy as np


def poisson_fft(rho):
    rho = np.asarray(rho, dtype=float)
    ny, nx = rho.shape
    ky = 2 * np.pi * np.fft.fftfreq(ny)
    kx = 2 * np.pi * np.fft.fftfreq(nx)
    k2 = (2 - 2 * np.cos(kx / 2))[None, :] + (2 - 2 * np.cos(ky / 2))[:, None]
    k2[0, 0] = 1.0
    phat = np.fft.fft2(rho) / k2
    phat[0, 0] = 0.0
    return np.fft.ifft2(phat).real
