# Fix the reader role

`reader_role(writer)` derives the reader role from the writer. It removes the
actions that end in `cancel`, `delete` or `update`, and returns the permissions
that remain, without duplicates and sorted. But it lets one permission through
that it should not. Fix it.
