# Commit part of a file

`spectrum.py` has two changes that are not committed:

- `fwhm()` used 2.0 as the factor between the width and sigma. The right factor
  is 2.355. You fixed it.
- `area()` prints its step. You added the print to debug it.

Make one commit, `Use the right factor for the FWHM`, with only the fix. The
print stays in your working tree, not committed, because you still need it.
