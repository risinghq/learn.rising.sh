# The expense nobody added

`ExpenseForm` in `fix-double-submit.jsx` adds an expense to a trip. When the
category you need is missing, "New category" opens a second form, and Save adds
the category and picks it.

Users found expenses in their trip that they never added. It happens when they
are still typing one and save a new category: the half-written expense is added
too.

The second form is in a portal, so in the page it is not inside the first one.
Find out how a submit gets from one to the other, and stop it.
