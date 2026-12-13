# A sequence of four pulses

Change `sequence` to four X pulses, which is also the identity. You get twice as
many pulses in each gap: more protection against slow drift, but each pulse can
also fail. `sequence_pulses` must be twice `base`, and the circuit must still do
the same operation.
