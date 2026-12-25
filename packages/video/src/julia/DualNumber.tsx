import { Code, Source } from "../kit/Code.tsx";
import { appears, lights, rises, unlights, vanishes } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import { Pane, shows, Windows } from "../kit/Windows.tsx";
import styles from "./DualNumber.module.css";
import { Pendulum } from "./Pendulum.tsx";
import { at } from "./storyboard.ts";
import { Times } from "./Times.tsx";

const FUNCTION = `\
function swing(x, v, dt, n)
    for step in 1:n
        v -= dt * sin(x)
        x += dt * v
    end
    return x
end`;

const ADD =
  "Base.:+(a::Dual, b::Dual) = Dual(a.value + b.value, a.slope + b.slope)\n\n";
const MULTIPLY = `\
Base.:*(a::Dual, b::Dual) =
    Dual(a.value * b.value, a.slope * b.value + a.value * b.slope)

`;
const SINE = "Base.sin(a::Dual) = Dual(sin(a.value), a.slope * cos(a.value))";

/** "one that carries its own slope" */
function NewNumber() {
  return (
    <Code title="dual.jl" class={styles.number}>
      <Source at={at("2a", 1)} pace={0.035}>
        {"struct Dual <: Real\n    value::Float64\n    "}
      </Source>
      <Source
        at={at("2a", 3)}
        pace={0.035}
        ref={[lights(at("2a", 3.8), 0.25), unlights(at("2b"), 0.25)]}
      >
        slope::Float64
      </Source>
      <Source at={at("2a", 3.8)}>{"\nend\n\n"}</Source>
      <Source at={at("2b", 0.7)} pace={0.012}>
        {ADD}
      </Source>
      <Source at={at("2b", 1.7)} pace={0.012}>
        {MULTIPLY}
      </Source>
      <Source at={at("2b", 2.95)} pace={0.012}>
        {SINE}
      </Source>
    </Code>
  );
}

/** A line typed after Julia's prompt. */
const input = (start: number, code: string) => (
  <>
    <Source ref={appears(start - 0.2)}>{"julia> "}</Source>
    <Source at={start} pace={0.03}>
      {code}
    </Source>
  </>
);

/** "Then you give it to the same function, and the derivative comes out" */
function Session() {
  return (
    <div ref={appears(at("2b"))}>
      <Code title="Julia" class={styles.session}>
        {input(at("2c", 0.6), "x = Dual(1, 1);\n")}
        {input(at("2c", 1.3), "y = swing(x, 0, 0.01, 1000);\n")}
        {input(at("2c", 3.8), "y.slope\n")}
        <Source ref={[appears(at("2c", 4.4)), lights(at("2c", 5.4), 0.25)]}>
          -0.949255360365174
        </Source>
      </Code>
      <Note tone="good" class={styles.right} ref={rises(at("2c", 5.6))}>
        Right to 14 digits
      </Note>
    </div>
  );
}

/** The function stays on screen, and the new number is made in the window beside it. */
export function DualNumber() {
  return (
    <Windows ref={[shows(at("2a"), 1), shows(at("2c"), 0), shows(at("3a"), 2)]}>
      <Pane>
        <Code title="pendulum.jl" class={styles.function}>
          <Source
            at={0.15}
            pace={0.016}
            ref={[lights(at("2c", 2.1), 0.25), unlights(at("2c", 3.6), 0.25)]}
          >
            {FUNCTION}
          </Source>
        </Code>
        <div ref={vanishes(at("2b"))}>
          <Pendulum />
        </div>
        <Session />
      </Pane>
      <Pane>
        <NewNumber />
      </Pane>
      <Pane>
        <Times />
      </Pane>
    </Windows>
  );
}
