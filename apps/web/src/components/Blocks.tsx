import { createEffect, createSignal, For } from "solid-js";
import type { Block } from "@learn/course/blocks";
import { fileUrl } from "@learn/course/layout";
import { useCourse } from "../lib/course-context";
import { GitPlayground } from "../play/GitPlayground";
import { Playground } from "../play/Playground";
import { Checked, Written } from "./Answer";
import { Guess } from "./Guess";
import { Passage, Prose } from "./Reading";

/** One step of a lesson's text. */
export function Blocks(props: {
  blocks: Block[];
  lesson: string;
  lede?: boolean;
}) {
  const course = useCourse();
  const playgrounds = () =>
    props.blocks.filter((block) => block.kind === "playground");

  const draw = (block: Block) => {
    switch (block.kind) {
      case "prose":
        return <Passage html={block.html} />;
      case "playground":
        return (
          <div data-playground={block.runs}>
            <Playground
              kind={block.runs}
              index={playgrounds().indexOf(block)}
              original={block.files}
              expected={block.output}
            />
          </div>
        );
      case "git":
        return (
          <div data-git>
            <GitPlayground scene={block.scene} />
          </div>
        );
      case "figure":
        return <Figure name={block.name} still={block.still} />;
      case "pick":
        return (
          <Guess
            options={block.options}
            answer={block.answer}
            explanation={block.explanation}
          />
        );
      case "number":
        return (
          <Checked
            answer={block.answer}
            absolute={block.absolute}
            relative={block.relative}
            reference={block.reference}
          />
        );
      case "written":
        return (
          <Written
            id={`${props.lesson}/${block.id}`}
            slug={course.outline.slug}
            rubric={block.rubric}
            reference={block.reference}
          />
        );
    }
  };

  return (
    <Prose lede={props.lede}>
      <For each={props.blocks}>{(block) => draw(block)}</For>
    </Prose>
  );
}

/** A figure's first picture comes with the page, so the page has its full height before the
 * figure's script loads and takes over. */
function Figure(props: { name: string; still?: string }) {
  const course = useCourse();
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(
    () =>
      [
        root(),
        fileUrl(
          course.outline.slug,
          course.outline.revision,
          `figures/${props.name}.js`,
        ),
      ] as const,
    ([node, url]) => {
      if (node) void drawFigure(url, node);
    },
  );
  return (
    <div data-figure={props.name} ref={setRoot} innerHTML={props.still ?? ""} />
  );
}

async function drawFigure(url: string, root: HTMLElement): Promise<void> {
  const figure = (await import(/* @vite-ignore */ url)) as {
    default: (root: HTMLElement) => void;
  };
  root.replaceChildren();
  figure.default(root);
}
