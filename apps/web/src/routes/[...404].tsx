import { Title } from "@solidjs/meta";
import { httpStatus } from "@solidjs/web";

export default function NotFound() {
  httpStatus(404);
  return (
    <main class="missing">
      <Title>Not found · rising.sh / Learn</Title>
      <h1>This page does not exist</h1>
      <a class="missing-back" href="/">
        ← See the courses
      </a>
    </main>
  );
}
