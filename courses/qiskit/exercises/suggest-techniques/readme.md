# Which techniques to suggest

Write `suggest(diff)`. It receives the mean difference as a percentage and
returns the list of techniques the guide suggests. With a difference above 90,
no mitigation probably helps: `[]`. Below 90, PEA probably improves the result:
`["PEA"]`. Below 80, also ZNE with gate folding: `["PEA", "ZNE"]`. The limits do
not count: with 90 it returns `[]` and with 80, `["PEA"]`.
