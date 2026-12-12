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
      <Title>No encontrado · rising</Title>
      <h1>Esta página no existe</h1>
      <a class="missing-back" href="/">
        ← Ver los cursos
      </a>
    </main>
  );
}
