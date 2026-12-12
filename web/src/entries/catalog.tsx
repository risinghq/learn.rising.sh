// The prerendered home page of learn.rising.sh, hydrated with the same course list.
import "../styles/index.css";
import { hydrate } from "@solidjs/web";
import { catalogApp } from "../App";
import type { Card } from "../course";

fetch("/courses.json")
  .then((response) => {
    if (!response.ok)
      throw new Error(`/courses.json answered ${response.status}`);
    return response.json() as Promise<Card[]>;
  })
  .then(
    (cards) => hydrate(catalogApp(cards), document.getElementById("app")!),
    // The prerendered page stays readable without it.
    (error: unknown) => console.error(error),
  );
