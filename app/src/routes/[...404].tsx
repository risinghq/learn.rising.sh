import { Title } from "@solidjs/meta";
import type { RouteDefinition } from "@solidjs/router";
import { httpStatus } from "@solidjs/web";

export const route = {
  preload: () => httpStatus(404),
} satisfies RouteDefinition;

/** An address that leads to no course. */
export default function NotFound() {
  return (
    <main class="missing">
      <Title>Not found · rising</Title>
      <h1>This page does not exist</h1>
      <a class="missing-back" href="/">
        ← See the courses
      </a>
    </main>
  );
}
