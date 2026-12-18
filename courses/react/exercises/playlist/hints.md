# Hints

1. Keep the whole playlist in one state value:
   `const [playlist, setPlaylist] = useState(initial)`.
2. A rename is a new object with the old songs: `{ ...playlist, title }`.
   Leaving out the spread drops the songs.
3. To move a song, copy the array with `[...playlist.songs]`, swap the two
   entries in the copy, then pass `{ ...playlist, songs }` to the setter.
4. To remove a song, `filter` it out. `splice` changes the frozen array.
