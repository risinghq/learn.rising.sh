import { useState } from "react";

export function Playlist({ initial }) {
  const [playlist, setPlaylist] = useState(initial);

  function rename(title) {
    setPlaylist({ ...playlist, title });
  }

  function moveUp(index) {
    const songs = [...playlist.songs];
    [songs[index - 1], songs[index]] = [songs[index], songs[index - 1]];
    setPlaylist({ ...playlist, songs });
  }

  function remove(index) {
    setPlaylist({
      ...playlist,
      songs: playlist.songs.filter((_, i) => i !== index),
    });
  }

  return (
    <section>
      <input
        aria-label="Title"
        value={playlist.title}
        onChange={(e) => rename(e.target.value)}
      />
      <h2>{playlist.title}</h2>
      <ol>
        {playlist.songs.map((song, i) => (
          <li key={song}>
            {song}
            <button disabled={i === 0} onClick={() => moveUp(i)}>
              Move {song} up
            </button>
            <button onClick={() => remove(i)}>Remove {song}</button>
          </li>
        ))}
      </ol>
      <p>{playlist.songs.length} songs</p>
    </section>
  );
}
