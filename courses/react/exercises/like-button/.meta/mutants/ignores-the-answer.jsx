import { startTransition, useOptimistic, useState } from "react";

export function LikeButton({ initial, save }) {
  const [saved, setSaved] = useState(initial);
  const [shown, setShown] = useOptimistic(saved);
  const [failed, setFailed] = useState(false);

  function handleClick() {
    const liked = !shown.liked;
    const likes = shown.likes + (liked ? 1 : -1);
    setFailed(false);

    startTransition(async () => {
      setShown({ liked, likes });
      try {
        const answer = await save(liked);
        startTransition(() => setSaved({ liked, likes }));
      } catch {
        startTransition(() => setFailed(true));
      }
    });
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
