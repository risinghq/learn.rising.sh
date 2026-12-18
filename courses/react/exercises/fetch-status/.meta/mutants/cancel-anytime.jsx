import { useReducer } from "react";

export function fetchReducer(state, action) {
  if (state.status === "loading") {
    switch (action.type) {
      case "resolve":
        return { status: "success", data: action.data };
      case "reject":
        return { status: "error", error: action.error };
      case "cancel":
        return { status: "idle" };
      default:
        return state;
    }
  }
  if (action.type === "fetch") return { status: "loading" };
  if (action.type === "cancel") return { status: "idle" };
  return state;
}

export function Profile({ load }) {
  const [state, dispatch] = useReducer(fetchReducer, { status: "idle" });

  function start() {
    dispatch({ type: "fetch" });
    load().then(
      (data) => dispatch({ type: "resolve", data }),
      (error) => dispatch({ type: "reject", error: error.message }),
    );
  }

  return (
    <div>
      <button onClick={start} disabled={state.status === "loading"}>
        Load
      </button>
      <button onClick={() => dispatch({ type: "cancel" })}>Cancel</button>
      {state.status === "idle" && <p>Not loaded</p>}
      {state.status === "loading" && <p>Loading...</p>}
      {state.status === "success" && <p>{state.data.name}</p>}
      {state.status === "error" && <p role="alert">{state.error}</p>}
    </div>
  );
}
