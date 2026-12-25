import { useActionState } from "react";

const START = { status: "idle", text: "" };

export function FeedbackForm({ send }) {
  const [state, submit, isPending] = useActionState(sendFeedback, START);

  async function sendFeedback(previous, formData) {
    const text = formData.get("message");
    if (text.trim() === "") {
      return { status: "failed", text, problem: "Write something first" };
    }

    try {
      await send(text);
      return { status: "sent", text: "" };
    } catch (error) {
      const problem = `Could not send: ${error.message}`;
      return { status: "failed", text, problem };
    }
  }

  return (
    <form action={submit}>
      <label>
        Message
        <textarea name="message" defaultValue={state.text} />
      </label>
      <button disabled={isPending}>{isPending ? "Sending…" : "Send"}</button>
      {state.status === "failed" && <p role="alert">{state.problem}</p>}
      {state.status === "sent" && <p role="status">Thank you</p>}
    </form>
  );
}
