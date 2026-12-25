import { Code, Source } from "../kit/Code.tsx";
import { Commit, Graph, Label, Line } from "../kit/Graph.tsx";
import { Heading } from "../kit/Heading.tsx";
import { fadesOut, pops, rises, stroke } from "../kit/motion.ts";
import { Output, Terminal } from "../kit/Terminal.tsx";
import styles from "./Origin.module.css";
import { ENERGY } from "./source.ts";
import { at } from "./storyboard.ts";

/** The inner loop of the function, as Numba really compiled it. */
const MACHINE_CODE = [
  "vsubsd    (%r9,%r8,8), %xmm4, %xmm5",
  "vucomisd  %xmm0, %xmm5",
  "jne       .LBB0_9",
  "incq      %r8",
  "vandpd    %xmm2, %xmm5, %xmm5",
  "vdivsd    %xmm5, %xmm3, %xmm5",
  "vaddsd    %xmm5, %xmm1, %xmm1",
  "cmpq      %r8, %rax",
  "jne       .LBB0_6",
];

const LINE = { from: 360, to: 1560, y: 520 };
const NUMPY = 620;
const NUMBA = 1300;

function History() {
  const pen = stroke(at("3a", 0.1), 2.4);
  const reached = (x: number) =>
    pen.reaches((x - LINE.from) / (LINE.to - LINE.from));

  return (
    <div ref={fadesOut(at("3b", -0.1))}>
      <Heading class={styles.heading} ref={rises(at("3a", 0.2))}>
        Two projects by Travis Oliphant
      </Heading>
      <Graph width={1920} height={900} class={styles.history}>
        <Line {...LINE} ref={pen.draws} />
        <Commit x={NUMPY} y={LINE.y} ref={pops(reached(NUMPY))} />
        <Label x={NUMPY} y={LINE.y - 80} ref={rises(reached(NUMPY))}>
          NumPy
        </Label>
        <Label x={NUMPY} y={LINE.y + 110} ref={rises(reached(NUMPY))}>
          2006
        </Label>
        <Commit x={NUMBA} y={LINE.y} tone="orange" ref={pops(reached(NUMBA))} />
        <Label x={NUMBA} y={LINE.y - 80} ref={rises(reached(NUMBA))}>
          Numba
        </Label>
        <Label x={NUMBA} y={LINE.y + 110} ref={rises(reached(NUMBA))}>
          2012
        </Label>
      </Graph>
    </div>
  );
}

/** "Numba translates it into machine code, and that's what you were waiting for." */
function Translation() {
  return (
    <>
      <Code
        title="energy.py"
        class={styles.python}
        ref={rises(at("3b", 0.1), 30)}
      >
        <Source>{`@njit\n${ENERGY}`}</Source>
      </Code>
      <Terminal
        title="machine code"
        class={styles.machine}
        ref={rises(at("3b", 1.2), 30)}
      >
        <Output at={at("3b", 1.8)} step={0.2} lines={MACHINE_CODE} />
      </Terminal>
    </>
  );
}

/** "Numba was started by the same person who created NumPy" */
export function Origin() {
  return (
    <>
      <History />
      <Translation />
    </>
  );
}
