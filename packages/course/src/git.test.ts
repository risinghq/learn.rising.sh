import { expect, test } from "bun:test";
import { INITIAL, matches, referenced, run, scene, type Repo } from "./git";

function repo(line: string): Repo {
  const result = run(INITIAL, line);
  if (!result.repo) throw new Error(result.error);
  return result.repo;
}

const diverged =
  "git switch -c tuning; git commit; git commit; git switch main; git commit";

test("rebase copies the branch's commits onto the target and orphans the originals", () => {
  const after = repo(`${diverged}; git switch tuning; git rebase main`);
  expect(after.branches).toEqual({ main: "C3", tuning: "C2'" });
  expect(after.commits.slice(-2)).toEqual([
    { id: "C1'", parents: ["C3"] },
    { id: "C2'", parents: ["C1'"] },
  ]);
  expect(referenced(after).has("C1")).toBe(false);
});

test("merge fast-forwards when it can, unless told not to", () => {
  const ahead = "git switch -c tuning; git commit; git switch main";
  expect(run(repo(ahead), "git merge tuning")).toEqual({
    repo: expect.objectContaining({ branches: { main: "C1", tuning: "C1" } }),
    message: "Fast-forward",
  });
  expect(repo(`${ahead}; git merge --no-ff tuning`).commits.at(-1)).toEqual({
    id: "C2",
    parents: ["C0", "C1"],
  });
  expect(run(repo(diverged), "git merge --ff-only tuning")).toEqual({
    error: "git merge --ff-only tuning: not possible to fast-forward, aborting",
  });
});

test("HEAD~n and ^n walk first and second parents", () => {
  const merged = repo(`${diverged}; git merge tuning`);
  expect(
    repo(`${diverged}; git merge tuning; git switch --detach main^2~1`).head,
  ).toEqual({ commit: "C1" });
  expect(run(merged, "git switch main~9")).toEqual({
    error: "git switch main~9: main~9 goes past the first commit",
  });
});

test("a goal matches by shape, so a route that numbers commits differently still counts", () => {
  const { start, goal } = scene(
    `start: ${diverged}\nsolution: git switch tuning; git rebase main`,
  );
  const picked = repo(
    `${diverged}; git commit; git reset HEAD~1; git switch -c tmp main; ` +
      "git cherry-pick C1 C2; git branch -f tuning tmp; git switch tuning",
  );
  expect(matches(picked, goal!, start)).toBe(true);
  const retyped = repo(
    `${diverged}; git switch tuning; git reset main; git commit; git commit`,
  );
  expect(matches(retyped, goal!, start)).toBe(false);
});

test("a scene names the line that fails or does nothing", () => {
  expect(() => scene("start: git commit\nsolution: git switch main")).toThrow(
    "the solution leaves the graph as it starts",
  );
  expect(() => scene("goal: git commit")).toThrow(
    '"goal: git commit" is not a start:, solution: or hint: line',
  );
  expect(scene("start: git commit").goal).toBeUndefined();
});
