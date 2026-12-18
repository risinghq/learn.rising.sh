import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { newAddress, oldLesson, sitemap } from "./addresses";
import { siteContent } from "./build";
import { outline } from "./outline";
import { Syllabus } from "./syllabus";

const qiskit = outline(
  siteContent(new Syllabus(join(import.meta.dir, "../../../courses/qiskit")))
    .course,
);

function follow(address: string): string | undefined {
  const old = oldLesson(new URL(address, "https://learn.rising.sh"));
  return old && newAddress(old, old.slug === "qiskit" ? qiskit : undefined);
}

describe("addresses of the first site", () => {
  test("a numbered lesson leads to the lesson that kept its name", () => {
    expect(follow("/qiskit/lesson?l=02-circuits")).toBe("/qiskit/circuits");
    expect(follow("/qiskit/lesson.html?l=circuits")).toBe("/qiskit/circuits");
    expect(follow("/lesson.html?l=02-circuits")).toBe("/qiskit/circuits");
  });

  test("a lesson that is gone leads to its course", () => {
    expect(follow("/qiskit/lesson?l=02-circuitos")).toBe("/qiskit/");
  });

  test("an unknown course leads home", () => {
    expect(follow("/nothing/lesson?l=circuits")).toBe("/");
  });

  test("today's addresses are left alone", () => {
    expect(follow("/qiskit/circuits")).toBeUndefined();
    expect(follow("/qiskit/lesson")).toBeUndefined();
    expect(follow("/qiskit/circuits/lesson?l=x")).toBeUndefined();
  });
});

test("the sitemap lists home, the course and each lesson once", () => {
  const found = [...sitemap([qiskit]).matchAll(/<loc>(.*?)<\/loc>/g)].map(
    (match) => match[1],
  );
  expect(found).toContain("https://learn.rising.sh/qiskit/circuits");
  expect(new Set(found).size).toBe(found.length);
  expect(found).toHaveLength(qiskit.lessons.length + 2);
});
