import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { LANGUAGES } from "@learn/course/languages";
import { exerciseDir, type Course } from "../course";
import { Fail } from "../fail";
import { notice } from "../notice";
import { environment, run } from "../run";
import { onPath } from "../tools";
import type { Language } from ".";
import { runtime } from "./runtimes";
import { parse } from "./tap";

const TIMEOUT = 120_000;
const FLAGS = ["--startup-file=no", "--history-file=no", "--color=no"];
const { source, grading } = LANGUAGES.julia;

/** Loads the learner's file into a module of its own, runs the test file inside it, and
 * prints TAP: one line per top-level testset or bare `@test`, the first failure of a
 * testset as a `#` line under it, and `Bail out!` when the learner's file does not load.
 * TAP goes to its own file, so what the learner's code prints cannot pass for a result. */
const HARNESS = String.raw`
using Test
source, tests, tap = ARGS
const TAP = open(tap, "w")
say(parts...) = (println(TAP, parts...); flush(TAP))
mutable struct Rising <: Test.AbstractTestSet
    description::String
    root::Bool
    failure::Union{Nothing,String}
    count::Int
    failed::Bool
end
Rising(description::AbstractString; _...) = Rising(description, Test.get_testset_depth() == 0, nothing, 0, false)
line(text) = replace(strip(text), r"\s*\n\s*" => " ")
nonblank(text) = filter(!isempty, strip.(split(text, '\n')))
headline(text) = (lines = nonblank(text); isempty(lines) ? "" : lines[1])
tidy(x) = x
function tidy(x::Expr)
    args = [tidy(a) for a in x.args if !(a isa LineNumberNode)]
    x.head === :block && length(args) == 1 && return args[1]
    Expr(x.head, args...)
end
shown(text) = line(try string(tidy(Meta.parse(string(text)))) catch; string(text) end)
function reason(result::Test.Fail)
    expression = shown(result.orig_expr)
    result.data === nothing && return expression
    got = line(string(result.data))
    got == expression ? expression : "$expression, got $got"
end
reason(result::Test.Error) = headline(result.backtrace)
reason(::Test.Result) = nothing
function report(set::Rising, name, failure)
    set.count += 1
    set.failed |= failure !== nothing
    say(failure === nothing ? "ok" : "not ok", " $(set.count) - ", name)
    failure === nothing || say("# ", failure)
end
function bail(text)
    lines = nonblank(text)
    say("Bail out! ", isempty(lines) ? "" : lines[1])
    foreach(rest -> say("# ", rest), lines[2:end])
end
function Test.record(set::Rising, result::Test.Result)
    failure = reason(result)
    if set.root
        if result isa Test.Error && result.test_type === :nontest_error
            bail(result.backtrace)
            set.failed = true
        else
            report(set, shown(result.orig_expr), failure)
        end
    elseif set.failure === nothing
        set.failure = failure
    end
end
function Test.record(set::Rising, child::Rising)
    if set.root
        report(set, child.description, child.failure)
    elseif set.failure === nothing
        set.failure = child.failure
    end
end
function Test.finish(set::Rising)
    Test.get_testset_depth() > 0 ? Test.record(Test.get_testset(), set) : say("1..", set.count)
    set
end
exercise = Module(:Exercise)
Core.eval(exercise, :(using Test))
try
    Base.include(exercise, source)
catch error
    bail(sprint(showerror, error isa LoadError ? error.error : error))
    exit(1)
end
set = @testset Rising "exercise" begin
    Base.include(exercise, tests)
end
exit(set.failed ? 1 : 0)
`;

function forLearner(path: string): boolean {
  return !basename(path).endsWith("_test.jl");
}

function testFile(name: string): string {
  return source(name).replace(/\.jl$/, "_test.jl");
}

function needJulia(): void {
  if (!onPath("julia")) {
    throw new Fail(
      "This course runs Julia, which is not installed. Install it with juliaup, then try again:\n  curl -fsSL https://install.julialang.org | sh",
    );
  }
}

async function instantiate(course: Course, staging: string): Promise<void> {
  needJulia();
  notice(
    `Installing the packages the ${course.title} course uses. This takes a few minutes.`,
  );
  cpSync(join(course.folder, "runtime"), staging, { recursive: true });
  const done = await run(
    "julia",
    [...FLAGS, `--project=${staging}`, "-e", "using Pkg; Pkg.instantiate()"],
    { env: environment() },
  );
  if (done.code !== 0) {
    const why = (done.error ?? done.stderr).trim();
    throw new Fail(`Could not prepare the course's Julia packages.\n${why}`);
  }
}

async function project(course: Course): Promise<Record<string, string>> {
  if (!course.runtime) return {};
  const folder = await runtime(course, (staging) =>
    instantiate(course, staging),
  );
  return { JULIA_PROJECT: folder };
}

export const julia: Language = {
  create(course, name, target) {
    cpSync(exerciseDir(course, name), target, {
      recursive: true,
      filter: forLearner,
    });
    return Promise.resolve("");
  },
  async grade(course, name, target) {
    needJulia();
    const tests = join(exerciseDir(course, name), testFile(name));
    const env = environment({ ...grading, ...(await project(course)) });
    const scratch = mkdtempSync(join(tmpdir(), "rising-"));
    const tap = join(scratch, "report.tap");
    try {
      const done = await run(
        "julia",
        [...FLAGS, "-e", HARNESS, join(target, source(name)), tests, tap],
        { cwd: target, env, timeout: TIMEOUT },
      );
      if (done.timedOut) throw new Fail("The checker did not finish in time.");
      const report = existsSync(tap) ? parse(readFileSync(tap, "utf8")) : null;
      if (!report) {
        const why = (done.error ?? done.stderr).trim();
        throw new Fail(`The checker failed:\n${why}`);
      }
      return {
        passed: done.code === 0 && report.tests.length > 0,
        tests: report.tests,
        stdout: done.stdout + done.stderr,
        error: report.error,
      };
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  },
  async program(course) {
    return { command: "julia", env: await project(course) };
  },
};
