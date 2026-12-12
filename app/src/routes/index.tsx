import { Meta, Title } from "@solidjs/meta";
import type { RouteDefinition } from "@solidjs/router";
import { createMemo } from "solid-js";
import { Catalog } from "../Catalog";
import { getCards } from "../lib/courses";
import { catalog } from "../words";

export const route = {
  preload: () => void getCards(),
} satisfies RouteDefinition;

export default function Home() {
  const cards = createMemo(() => getCards());
  return (
    <>
      <Title>rising</Title>
      <Meta name="description" content={catalog.description} />
      <Catalog cards={cards()} />
    </>
  );
}
