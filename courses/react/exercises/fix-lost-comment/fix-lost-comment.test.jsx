import { expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Comments } from "./fix-lost-comment.jsx";

const INITIAL = Object.freeze([{ id: 1, text: "Where is this?" }]);

function start() {
  const requests = [];
  const postComment = (text) =>
    new Promise((resolve) => {
      const comment = { id: requests.length + 2, text };
      requests.push(() => resolve(comment));
    });
  render(<Comments initial={INITIAL} postComment={postComment} />);
  const user = userEvent.setup();

  async function post(text) {
    await user.type(screen.getByLabelText("Your comment"), text);
    await user.click(screen.getByRole("button", { name: "Post" }));
  }
  const answer = (index) => act(async () => requests[index]());
  return { post, answer };
}

const comments = () =>
  screen.getAllByRole("listitem").map((item) => item.textContent);

test("a comment joins the list when the server has it", async () => {
  const { post, answer } = start();
  await post("Lovely");
  expect(comments()).toEqual(["Where is this?"]);
  expect(screen.getByLabelText("Your comment").value).toBe("");
  await answer(0);
  expect(comments()).toEqual(["Where is this?", "Lovely"]);
});

test("two comments posted quickly both stay", async () => {
  const { post, answer } = start();
  await post("Lovely");
  await post("Is it Cusco?");
  await answer(0);
  await answer(1);
  expect(comments()).toEqual(["Where is this?", "Lovely", "Is it Cusco?"]);
});
