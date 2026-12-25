# React intro

Length: 67 seconds. React behaves as shown: a test of the same two components
keeps the draft without the key and empties the box with it. The chat's log is
the exercise's own. The app and the diagrams are drawn.

The numbers name the scenes, and the letters name the moments inside one.

## 1. The wrong chat (0:00)

Voice: You're writing a message to Ana, and it's about your boss. You're halfway
through when you click on your boss's chat to check something, and what you
wrote is still there, in the box, ready to send. There's no error, and the code
looks fine.

- 1a: a chat app, and half a message to Ana.
- 1b: the pointer opens Dr. Ruiz's chat. The message is still in the box, next
  to Send.
- 1c: the picture slides to the code, with no errors.

## 2. The same chat (0:15)

Voice: So let's look at it the way React does. Before the click, there's a chat
with a box in it. After the click, there's a chat with a box in it, in the same
place. The name is different, but for React it's still the same chat, so it
keeps what was inside, and that includes your message.

- 2a: the page as React sees it: a chat with a text box in it.
- 2b: the same drawing after the click, in the same place.
- 2c: the message is carried from the first text box to the second.

## 3. The key (0:28)

Voice: The fix is one line. You give the chat a key, which tells React whose
chat it is. When the key changes, React throws the old one away and starts with
an empty box.

- 3a: back at the code, `key={person.id}` is typed into the `Chat` tag.
- 3b: back at the app, the same click opens an empty box.

## 4. Where React comes from (0:39)

Voice: React comes from Facebook, from the team that built the tools for their
ads. The idea was that you describe how the page should look, and React works
out what to change. Most days you don't have to think about how it does that,
and then one day you do.

- 4a: four events, each wired to four parts of the page.
- 4b: the wires now go through your component, and React changes the parts.

## 5. The course (0:53)

Voice: In this course, the components are already broken. There's a cart that
never updates, and a chat that keeps reconnecting, and you fix them on your own
computer until the tests pass.

- 5a: four exercises.
- 5b: a cart that is still empty after two clicks.
- 5c: a chat's log that opens and closes the same room.
- 5d: `rising test` passes on `fix-reconnect`.

## 6. The end card (1:03)

Voice: It takes about four hours, one lesson at a time.

The course cover and the address.

## Credits

Icons: Tabler Icons, MIT.
