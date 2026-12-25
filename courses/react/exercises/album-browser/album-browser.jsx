export function AlbumBrowser({ albums, loadAlbum }) {
  return (
    <>
      {albums.map(({ id, title }) => (
        <button key={id} type="button">
          {title}
        </button>
      ))}
    </>
  );
}
