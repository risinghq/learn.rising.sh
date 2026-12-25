# The page that never stops loading

`WeatherPage` in `fix-refetch.jsx` shows the weather of a city. `fetchWeather`
sends a request and returns a promise of `{ degrees }`.

The page says `Loading…` and stays that way. The network tab of the browser
shows why nobody got an answer they could keep: a new request goes out each time
the last one is done.

Make it send one request for a city, and a new one when `city` changes. The page
must still show `Loading…` while it waits.
