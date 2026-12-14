# Compile the pair energy

`pair_energy.py` holds `energy(x)`, the electrostatic energy of charges on a
line in units where every charge and Coulomb's constant are 1:

$$E = \sum_{i < j} \frac{1}{|x_i - x_j|}$$

It returns the right answer, slowly. Make it at least 100 times as fast as the
plain Python loop on 1,000 charges, without changing what it returns.
