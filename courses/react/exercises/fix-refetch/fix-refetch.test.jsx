import { expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import { WeatherPage } from "./fix-refetch.jsx";

const DEGREES = Object.freeze({ Lima: 19, Cusco: 11 });
const tick = () => new Promise((done) => setTimeout(done, 0));

function server() {
  const asked = [];
  let waiting = [];

  function fetchWeather(city) {
    asked.push(city);
    return new Promise((resolve) => {
      waiting.push(() => resolve({ degrees: DEGREES[city] }));
    });
  }

  const answer = () =>
    act(async () => {
      const ready = waiting;
      waiting = [];
      for (const send of ready) send();
      await tick();
    });

  return { asked, fetchWeather, answer };
}

const text = () => screen.getByText(/degrees|Loading/).textContent;

test("the page says Loading… until the answer arrives", async () => {
  const { fetchWeather, answer } = server();
  await act(async () => {
    render(<WeatherPage city="Lima" fetchWeather={fetchWeather} />);
  });
  expect(text()).toBe("Loading…");
  await answer();
  expect(text()).toBe("Lima: 19 degrees");
});

test("one city takes one request", async () => {
  const { asked, fetchWeather, answer } = server();
  const page = <WeatherPage city="Lima" fetchWeather={fetchWeather} />;
  render(page);
  await answer();
  expect(asked).toEqual(["Lima"]);
});

test("another city is loaded and shown", async () => {
  const { asked, fetchWeather, answer } = server();
  const { rerender } = render(
    <WeatherPage city="Lima" fetchWeather={fetchWeather} />,
  );
  await answer();
  // React drops the work of a component that waits for a promise unless `act` is awaited.
  await act(async () => {
    rerender(<WeatherPage city="Cusco" fetchWeather={fetchWeather} />);
  });
  await answer();
  expect(text()).toBe("Cusco: 11 degrees");
  expect(asked).toEqual(["Lima", "Cusco"]);
});
