export function Greeting({ name, unread }) {
  return (
    <>
      <h1>Hello, {name}!</h1>
      {unread && (
        <p>
          You have {unread} new {unread === 1 ? "message" : "messages"}
        </p>
      )}
    </>
  );
}
