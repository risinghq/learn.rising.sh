import { expect, test } from "bun:test";
import {
  EMPTY,
  PAGE,
  VALUE_MAX,
  adopt,
  edit,
  receive,
  unsent,
  type Row,
  type Saved,
} from "./saved";

const KEY = "git/note/one";
const valueOf = (saved: Saved) => saved.entries[KEY]?.value;

/** The account's side: the newer edit of a key wins, and every accepted edit gets a revision. */
function account() {
  const rows = new Map<string, Row>();
  let rev = 0;
  return (saved: Saved): Saved => {
    const sent = unsent(saved);
    for (const change of sent)
      if (change.changedAt > (rows.get(change.key)?.changedAt ?? -1))
        rows.set(change.key, { ...change, rev: ++rev });
    const news = [...rows.values()]
      .filter((row) => row.rev > saved.rev)
      .toSorted((a, b) => a.rev - b.rev);
    return receive(saved, sent, news);
  };
}

test("an edit and then its deletion reach the learner's other device", () => {
  const exchange = account();
  let laptop = exchange(edit(EMPTY, KEY, "a"));
  let phone = exchange(EMPTY);
  expect(valueOf(phone)).toBe("a");

  phone = exchange(edit(phone, KEY, null));
  laptop = exchange(laptop);
  expect(laptop.entries).toEqual({});
  expect(phone.entries).toEqual({});
});

test("two devices that edit the same note agree on the later edit", () => {
  const exchange = account();
  const shared = exchange(edit(EMPTY, KEY, "a"));
  const early = edit(shared, KEY, "early");
  const late = edit(edit(shared, KEY, "draft"), KEY, "late");
  expect(late.entries[KEY]!.changedAt).toBeGreaterThan(
    early.entries[KEY]!.changedAt,
  );

  exchange(late);
  const laptop = exchange(early);
  expect(valueOf(laptop)).toBe("late");
  expect(unsent(laptop)).toEqual([]);
});

test("an edit made while an exchange is under way is still sent", () => {
  const before = edit(EMPTY, KEY, "a");
  const sent = unsent(before);
  const during = edit(before, KEY, "b");
  const after = receive(during, sent, [{ ...sent[0]!, rev: 1 }]);
  expect(valueOf(after)).toBe("b");
  expect(unsent(after)).toHaveLength(1);
});

test("signing in keeps the newer of the guest's edit and the account's", () => {
  const old = edit(EMPTY, KEY, "old");
  const recent = edit(old, KEY, "recent");
  expect(valueOf(adopt(old, recent))).toBe("recent");
  expect(valueOf(adopt(recent, old))).toBe("recent");
});

test("a request carries one page and leaves out what the account refuses", () => {
  let saved = edit(EMPTY, "git/note/long", "x".repeat(VALUE_MAX));
  for (let i = 0; i < PAGE + 1; i++) saved = edit(saved, `git/note/${i}`, "a");
  const sent = unsent(saved);
  expect(sent).toHaveLength(PAGE);
  expect(sent.some((change) => change.key === "git/note/long")).toBe(false);
});
