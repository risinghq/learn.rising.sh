import { useState } from "react";

export function LikeButton({ initial, save }) {
  const [shown, setShown] = useState(initial);
  const [failed, setFailed] = useState(false);

  async function handleClick() {
    const liked = !shown.liked;
    const likes = shown.likes + (liked ? 1 : -1);
    setFailed(false);
    setShown({ liked, likes });
    try {
      setShown(await save(liked));
    } catch {
      setFailed(true);
    }
  }

  return (
    <>
      <button type="button" aria-pressed={shown.liked} onClick={handleClick}>
        Like ({shown.likes})
      </button>
      {failed && <p role="alert">Could not save your like</p>}
    </>
  );
}
