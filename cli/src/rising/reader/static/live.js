// Polls the learner's progress and updates every state on the page.
// The page carries its words as JSON in #labels: todo, done and count ("{done} of N ...").
const labels = JSON.parse(document.getElementById("labels").textContent);

function setState(node, state) {
  node.dataset.state = state;
  const pill = node.querySelector(".state");
  if (pill) {
    pill.dataset.state = state;
    pill.textContent = labels[state];
  }
}

function showExercises(solved) {
  for (const node of document.querySelectorAll("[data-ex]")) {
    setState(node, solved.has(node.dataset.ex) ? "done" : "todo");
  }
}

function showGroups(solved) {
  for (const node of document.querySelectorAll("[data-group]")) {
    const names = node.dataset.group.split(" ");
    const count = names.filter((name) => solved.has(name)).length;
    const tally = node.querySelector(".tally");
    tally.textContent = `${count}/${names.length}`;
    tally.dataset.state = count === names.length ? "done" : "todo";
  }
}

function showTotals(solved) {
  const count = document.getElementById("count");
  if (count) count.textContent = labels.count.replace("{done}", solved.size);
  const meter = document.getElementById("meter");
  if (meter) meter.value = solved.size;
}

async function refresh() {
  try {
    const response = await fetch("/status.json", { cache: "no-store" });
    const solved = new Set((await response.json()).solved);
    showExercises(solved);
    showGroups(solved);
    showTotals(solved);
  } catch {
    // The server is gone or restarting. Keep the last state shown.
  }
}

setInterval(refresh, 2000);
