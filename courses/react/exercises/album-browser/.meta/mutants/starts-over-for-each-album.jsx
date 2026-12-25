import { Suspense, use, useState, useTransition } from "react";

function Songs({ albumPromise }) {
  const { songs } = use(albumPromise);
  return (
    <ul>
      {songs.map((song) => (
        <li key={song}>{song}</li>
      ))}
    </ul>
  );
}

export function AlbumBrowser({ albums, loadAlbum }) {
  const [openId, setOpenId] = useState(albums[0].id);
  const [isPending, startTransition] = useTransition();

  return (
    <>
      {albums.map(({ id, title }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === openId}
          onClick={() => startTransition(() => setOpenId(id))}
        >
          {title}
        </button>
      ))}
      <div aria-busy={isPending}>
        <Suspense key={openId} fallback={<p>Loading…</p>}>
          <Songs albumPromise={loadAlbum(openId)} />
        </Suspense>
      </div>
    </>
  );
}
