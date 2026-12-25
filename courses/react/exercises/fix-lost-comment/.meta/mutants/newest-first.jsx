import { useState } from "react";

export function Comments({ initial, postComment }) {
  const [comments, setComments] = useState(initial);
  const [text, setText] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setText("");
    const comment = await postComment(text);
    setComments((now) => [comment, ...now]);
  }

  return (
    <>
      <ul>
        {comments.map((comment) => (
          <li key={comment.id}>{comment.text}</li>
        ))}
      </ul>
      <form onSubmit={handleSubmit}>
        <label>
          Your comment
          <input value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <button>Post</button>
      </form>
    </>
  );
}
