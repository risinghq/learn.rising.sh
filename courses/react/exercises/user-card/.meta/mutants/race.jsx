import { useEffect, useState } from "react";

export function UserCard({ id, fetchUser }) {
  const [state, setState] = useState({ status: "loading" });

  useEffect(() => {
    setState({ status: "loading" });
    fetchUser(id).then(
      (user) => setState({ status: "ready", user }),
      () => setState({ status: "failed" }),
    );
  }, [id, fetchUser]);

  if (state.status === "loading") return <p>Loading...</p>;
  if (state.status === "failed") return <p>Could not load</p>;
  return <p>{state.user.name}</p>;
}
