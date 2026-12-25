import { useEffect, useState } from "react";

function Chat({ person, onSend }) {
  const [draft, setDraft] = useState("");
  const [quote, setQuote] = useState(null);

  useEffect(() => setDraft(""), [person.id]);

  function handleSubmit(event) {
    event.preventDefault();
    onSend({ to: person.id, text: draft, quote });
    setDraft("");
    setQuote(null);
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{person.name}</h2>
      <ul>
        {person.messages.map((message) => (
          <li key={message}>
            {message}{" "}
            <button type="button" onClick={() => setQuote(message)}>
              Reply
            </button>
          </li>
        ))}
      </ul>
      {quote && <blockquote>{quote}</blockquote>}
      <label>
        Message
        <input value={draft} onChange={(e) => setDraft(e.target.value)} />
      </label>
      <button>Send</button>
    </form>
  );
}

export function Inbox({ people, onSend }) {
  const [openId, setOpenId] = useState(people[0].id);
  const person = people.find((p) => p.id === openId);

  return (
    <>
      <nav>
        {people.map((p) => (
          <button key={p.id} onClick={() => setOpenId(p.id)}>
            {p.name}
          </button>
        ))}
      </nav>
      <Chat person={person} onSend={onSend} />
    </>
  );
}
