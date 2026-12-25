export function FeedbackForm({ send }) {
  return (
    <form>
      <label>
        Message
        <textarea name="message" />
      </label>
      <button>Send</button>
    </form>
  );
}
