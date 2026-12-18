function Ticket({ number, name }) {
  return (
    <li>
      {number}. {name}
    </li>
  );
}

export function Tickets({ names }) {
  return (
    <ol>
      {names.map((name, i) => (
        <Ticket key={name} number={i} name={name} />
      ))}
    </ol>
  );
}
