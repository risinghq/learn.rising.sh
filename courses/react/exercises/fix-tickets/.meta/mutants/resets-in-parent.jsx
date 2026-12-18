let next = 0;

function Ticket({ name }) {
  next = next + 1;
  return (
    <li>
      {next}. {name}
    </li>
  );
}

export function Tickets({ names }) {
  next = 0;
  return (
    <ol>
      {names.map((name) => (
        <Ticket key={name} name={name} />
      ))}
    </ol>
  );
}
