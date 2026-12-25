import { Suspense, use } from "react";

function Weather({ city, fetchWeather }) {
  const { degrees } = use(fetchWeather(city));
  return (
    <p>
      {city}: {degrees} degrees
    </p>
  );
}

export function WeatherPage({ city, fetchWeather }) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Weather city={city} fetchWeather={fetchWeather} />
    </Suspense>
  );
}
