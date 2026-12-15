import { useEffect, useState } from "react";

export function UserCard({ id, fetchUser }) {
  const [state, setState] = useState({ status: "loading" });

  useEffect(() => {
    let current = true;
    setState({ status: "loading" });
    fetchUser(id)
      .then((user) => current && setState({ status: "ready", user }))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [id, fetchUser]);

  if (state.status === "loading") return <p>Loading...</p>;
  return <p>{state.user.name}</p>;
}
