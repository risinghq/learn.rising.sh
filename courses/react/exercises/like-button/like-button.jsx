export function LikeButton({ initial, save }) {
  return (
    <button type="button" aria-pressed={initial.liked}>
      Like ({initial.likes})
    </button>
  );
}
