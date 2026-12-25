import { Suspense, use, useMemo } from "react";

function Weather({ city, fetchWeather }) {
  const weatherPromise = useMemo(
    () => fetchWeather(city),
    [city, fetchWeather],
  );
  const { degrees } = use(weatherPromise);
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
