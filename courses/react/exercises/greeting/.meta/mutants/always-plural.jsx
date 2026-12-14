export function Greeting({ name, unread }) {
  return (
    <>
      <h1>Hello, {name}!</h1>
      {unread > 0 && <p>You have {unread} new messages</p>}
    </>
  );
}
