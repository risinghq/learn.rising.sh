# Bring one fix to the paper's branch

The branch `paper` holds the version you sent to the journal, tagged
`submitted`. Work went on in `main`, and one of its commits,
`Fix the sign of the drift`, corrects a mistake that is also in the paper.

Bring that fix to `paper`, and nothing else:

- `paper` has one new commit on top of `submitted`, with the same first line in
  its message;
- `drift.py` on `paper` has the fix, and no other change from `main`;
- `main` and the tag `submitted` have not moved.
