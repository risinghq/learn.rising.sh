import { expect, test } from "bun:test";
import { toHtml } from "./to-html.jsx";

function Badge({ count }) {
  return <b className="badge">{count}</b>;
}

function Card({ title, children }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

test("1. a text and a number are themselves", () => {
  expect(toHtml("Hello")).toBe("Hello");
  expect(toHtml(12)).toBe("12");
  expect(toHtml(0)).toBe("0");
});

test("2. null, undefined, true and false are nothing", () => {
  expect([null, undefined, true, false].map((node) => toHtml(node))).toEqual([
    "",
    "",
    "",
    "",
  ]);
});

test("3. a text cannot bring its own tags", () => {
  expect(toHtml("<b> & </b>")).toBe("&lt;b&gt; &amp; &lt;/b&gt;");
});

test("4. a tag holds what is inside", () => {
  expect(toHtml(<p>Hello</p>)).toBe("<p>Hello</p>");
  expect(toHtml(<p />)).toBe("<p></p>");
  expect(
    toHtml(
      <p>
        You have <em>{3}</em> messages
      </p>,
    ),
  ).toBe("<p>You have <em>3</em> messages</p>");
});

test("5. className becomes class", () => {
  expect(toHtml(<p className="big">Hello</p>)).toBe('<p class="big">Hello</p>');
});

test("6. an array and a fragment are their items", () => {
  const names = ["Ana", "Luis"].map((name) => <li key={name}>{name}</li>);
  expect(toHtml(<ul>{names}</ul>)).toBe("<ul><li>Ana</li><li>Luis</li></ul>");
  expect(
    toHtml(
      <>
        <i>a</i>
        <i>b</i>
      </>,
    ),
  ).toBe("<i>a</i><i>b</i>");
});

test("7. a component is what it returns for its props", () => {
  expect(toHtml(<Badge count={0} />)).toBe('<b class="badge">0</b>');
});

test("8. components hold other components", () => {
  const drafts = [];
  const page = (
    <Card title="Inbox">
      <Badge count={2} />
      {drafts.length > 0 && <p>You have drafts</p>}
    </Card>
  );
  expect(toHtml(page)).toBe(
    '<section><h2>Inbox</h2><b class="badge">2</b></section>',
  );
});

test("9. any other object is an error", () => {
  expect(() => toHtml(<p>{{ name: "Ana" }}</p>)).toThrow(
    "Objects are not valid as a child",
  );
});
