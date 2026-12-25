# Fix the message in the wrong chat

`Inbox` in `fix-chat-draft.jsx` shows one chat at a time. Type half a message to
Ana, press Reply on what Ana wrote, then open Dr. Ruiz's chat. The message and
the quote are both still there, one click away from being sent to Dr. Ruiz.

Fix it so that opening another chat starts with an empty box and no quote. A new
message from Ana that arrives while you type to Ana must leave your text in the
box.
