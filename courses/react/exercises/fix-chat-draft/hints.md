# Hints

1. React keeps the state of `Chat` because the same component stays in the same
   place. Tell React that another person means another chat.
2. The change goes where `Chat` is used, in `Inbox`. Inside `Chat` it is too
   late: the state already belongs to that `Chat`.
3. `<Chat ___={person.___} person={person} onSend={onSend} />`. Pick a value
   that stays the same when Ana writes again.
