import { Suspense, use, useMemo } from "react";

function Weather({ city, weatherPromise }) {
  const { degrees } = use(weatherPromise);
  return (
    <p>
      {city}: {degrees} degrees
    </p>
  );
}

export function WeatherPage({ city, fetchWeather }) {
  const weatherPromise = useMemo(
    () => fetchWeather(city),
    [city, fetchWeather],
  );

  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Weather city={city} weatherPromise={weatherPromise} />
    </Suspense>
  );
}
