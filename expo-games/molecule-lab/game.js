const elements = {
  H: { name: "Водород", valence: 1 },
  O: { name: "Кислород", valence: 2 },
  C: { name: "Углерод", valence: 4 },
};

// Coordinates in the diagram's shared 700 × 400 viewBox.
// Each target is [first atom index, second atom index, bond order].
const molecules = [
  {
    name: "Вода",
    formula: "H2O",
    title: "Собери воду",
    atoms: [["O", 350, 133], ["H", 211, 267], ["H", 489, 267]],
    targets: [[0, 1, 1], [0, 2, 1]],
    intro: "У кислорода две отметки, у каждого водорода одна. Каждая отметка показывает место для одной линии связи.",
    step: "Одна линия связи занимает по одной отметке у каждого из двух атомов.",
    done: "В молекуле воды кислород образует две одинарные связи, а каждый водород — одну.",
    tryInstead: "В воде оба атома водорода соединены с кислородом.",
  },
  {
    name: "Метан",
    formula: "CH4",
    title: "Собери метан",
    atoms: [["C", 350, 200], ["H", 195, 86], ["H", 505, 86], ["H", 195, 314], ["H", 505, 314]],
    targets: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]],
    intro: "У углерода четыре отметки. У каждого водорода по-прежнему одна. Как разместить четыре связи?",
    step: "Посмотри, сколько свободных отметок осталось у углерода.",
    done: "В метане у углерода четыре одинарные связи. В пространстве атомы водорода расположены вокруг него как вершины тетраэдра.",
    tryInstead: "В метане каждый водород соединён с углеродом.",
  },
  {
    name: "Углекислый газ",
    formula: "CO2",
    title: "Собери углекислый газ",
    atoms: [["C", 350, 200], ["O", 140, 200], ["O", 560, 200]],
    targets: [[0, 1, 2], [0, 2, 2]],
    intro: "У углерода четыре отметки, а у каждого кислорода две. Хватит ли по одной линии между атомами?",
    step: "Если у обоих атомов остались отметки, выбери эту пару ещё раз. Две линии между атомами — двойная связь.",
    done: "В CO₂ углерод соединён с каждым кислородом двойной связью. Каждая из этих связей занимает по две отметки на каждом из двух атомов.",
    tryInstead: "В углекислом газе оба атома кислорода соединены с углеродом.",
  },
];

const board = document.querySelector("#board");
const boardLabel = document.querySelector("#bench-label");
const bondCount = document.querySelector("#bond-count");
const undo = document.querySelector("#undo");
const boardFooter = undo.parentElement;
const reset = document.querySelector("#reset");
const progress = [...document.querySelectorAll("#progress li")];
const formula = document.querySelector("#formula");
const missionTitle = document.querySelector("#mission-title");
const prompt = document.querySelector("#prompt");
const science = document.querySelector("#science");
const feedback = prompt.parentElement;
const next = document.querySelector("#next");

let levelIndex = 0;
let level;
let selected;
let bonds;
let history;
let atomButtons;
let wiring;
let finished;

function setFeedback(instruction, explanation, state = "") {
  feedback.dataset.state = state;
  prompt.textContent = instruction;
  science.textContent = explanation;
}

function formatFormula(container, text) {
  container.replaceChildren(...Array.from(text, (character) => {
    if (!/\d/.test(character)) return character;
    const subscript = document.createElement("sub");
    subscript.textContent = character;
    return subscript;
  }));
}

function svg(tag, attributes = {}) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

function bondLines(atoms, first, second, order, animate = false) {
  const [, x1, y1] = atoms[first];
  const [, x2, y2] = atoms[second];
  const length = Math.hypot(x2 - x1, y2 - y1);
  const offsets = order === 2 ? [-8, 8] : [0];
  return offsets.map((offset) => {
    const dx = (y1 - y2) / length * offset;
    const dy = (x2 - x1) / length * offset;
    return svg("line", {
      x1: x1 + dx, y1: y1 + dy,
      x2: x2 + dx, y2: y2 + dy,
      class: animate ? "bond bond-new" : "bond",
      "vector-effect": "non-scaling-stroke",
    });
  });
}

function updateProgress() {
  progress.forEach((entry, index) => {
    if (index === levelIndex) entry.setAttribute("aria-current", "step");
    else entry.removeAttribute("aria-current");
    entry.toggleAttribute("data-done", index < levelIndex);
  });
}

function usedValence(index) {
  return level.targets.reduce((used, [first, second], targetIndex) => {
    return first === index || second === index ? used + bonds[targetIndex] : used;
  }, 0);
}

function freeValence(index) {
  return elements[level.atoms[index][0]].valence - usedValence(index);
}

function renderAtoms() {
  atomButtons.forEach((button, index) => {
    const [symbol] = level.atoms[index];
    const { name, valence } = elements[symbol];
    const used = usedValence(index);
    const ordinal = level.atoms.slice(0, index + 1).filter(([element]) => element === symbol).length;
    button.setAttribute("aria-label", `${name} ${ordinal} (${symbol}). Занято отметок: ${used} из ${valence}.`);
    button.setAttribute("aria-pressed", index === selected);
    button.disabled = finished;
    [...button.querySelector(".marks").children].forEach((mark, markIndex) => {
      mark.classList.toggle("used", markIndex < used);
    });
  });
}

function renderBonds(changedIndex = -1) {
  const lines = level.targets.flatMap(([first, second], index) => {
    const order = bonds[index];
    return order ? bondLines(level.atoms, first, second, order, changedIndex === index) : [];
  });
  wiring.replaceChildren(...lines);
  bondCount.textContent = `Линии связи: ${history.length} / ${level.targets.reduce((sum, target) => sum + target[2], 0)}`;
  undo.disabled = history.length === 0;
  next.hidden = !finished;
}

function selectAtom(index) {
  if (index === selected) {
    selected = null;
    setFeedback("Выбери два атома.", history.length ? level.step : level.intro);
    renderAtoms();
    return;
  }
  if (freeValence(index) === 0) {
    setFeedback("У этого атома все отметки заняты.", "Выбери атом со свободной отметкой или отмени последнюю связь.", "error");
    return;
  }
  if (selected === null) {
    selected = index;
    setFeedback("Теперь выбери второй атом.", history.length ? level.step : level.intro);
    renderAtoms();
    return;
  }

  const targetIndex = level.targets.findIndex(([first, second]) =>
    (first === selected && second === index) || (first === index && second === selected));
  if (targetIndex === -1) {
    setFeedback("Попробуй другую пару.", level.tryInstead, "error");
    selected = null;
    renderAtoms();
    return;
  }
  if (bonds[targetIndex] === level.targets[targetIndex][2]) {
    setFeedback("Эта связь уже готова.", "Выбери другую пару атомов.", "error");
    selected = null;
    renderAtoms();
    return;
  }

  bonds[targetIndex]++;
  history.push(targetIndex);
  selected = null;
  finished = level.targets.every(([, , order], bondIndex) => bonds[bondIndex] === order);
  if (finished) {
    setFeedback("Молекула собрана!", level.done, "success");
  } else {
    const label = bonds[targetIndex] === 2 ? "Готова двойная связь." : "Готова одинарная связь.";
    setFeedback(label, level.step);
  }
  renderBonds(targetIndex);
  if (finished) next.focus();
  renderAtoms();
}

function startLevel(index, moveFocus = true) {
  levelIndex = index;
  level = molecules[index];
  selected = null;
  bonds = level.targets.map(() => 0);
  history = [];
  finished = false;
  boardLabel.textContent = "Поле сборки";
  boardFooter.hidden = false;
  undo.hidden = false;
  reset.hidden = false;
  formula.hidden = false;
  formatFormula(formula, level.formula);
  formula.removeAttribute("aria-label");
  missionTitle.textContent = level.title;
  next.textContent = index === molecules.length - 1 ? "Посмотреть итог" : `Дальше: ${molecules[index + 1].name.toLowerCase()}`;
  setFeedback("Коснись двух атомов, чтобы связать их.", level.intro);

  const scene = document.createElement("div");
  scene.className = "scene";
  scene.setAttribute("role", "group");
  scene.setAttribute("aria-label", level.title);
  wiring = svg("svg", { class: "wiring", viewBox: "0 0 700 400", preserveAspectRatio: "none", "aria-hidden": "true" });
  atomButtons = level.atoms.map(([symbol, x, y], atomIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `atom atom-${symbol.toLowerCase()}`;
    button.style.setProperty("--x", `${x / 7}%`);
    button.style.setProperty("--y", `${y / 4}%`);
    const label = document.createElement("span");
    label.className = "atom-symbol";
    label.textContent = symbol;
    const marks = document.createElement("span");
    marks.className = "marks";
    marks.setAttribute("aria-hidden", "true");
    for (let mark = 0; mark < elements[symbol].valence; mark++) {
      marks.append(document.createElement("i"));
    }
    button.append(label, marks);
    button.addEventListener("click", () => selectAtom(atomIndex));
    return button;
  });
  scene.append(wiring, ...atomButtons);
  board.replaceChildren(scene);
  updateProgress();
  renderAtoms();
  renderBonds();
  if (moveFocus) {
    window.scrollTo(0, 0);
    atomButtons[0].focus({ preventScroll: true });
  }
}

function showResults() {
  levelIndex = molecules.length;
  updateProgress();
  boardLabel.textContent = "Коллекция молекул";
  bondCount.textContent = "";
  boardFooter.hidden = true;
  formula.hidden = true;
  missionTitle.textContent = "Три молекулы готовы!";
  setFeedback("Что такое валентность?", "В этих моделях валентность — число линий связи у атома. Одинарную связь считаем за одну линию, двойную — за две.");
  next.textContent = "Сыграть ещё раз";

  const gallery = document.createElement("ul");
  gallery.className = "gallery";
  for (const { atoms, name, formula: text, targets } of molecules) {
    const item = document.createElement("li");
    const specimen = document.createElement("figure");
    specimen.className = "specimen";
    const diagram = svg("svg", { viewBox: "82 36 536 328", "aria-hidden": "true" });
    for (const target of targets) diagram.append(...bondLines(atoms, ...target));
    for (const [symbol, x, y] of atoms) {
      diagram.append(svg("circle", {
        cx: x, cy: y, r: symbol === "H" ? 34 : 43, class: `diagram-atom atom-${symbol.toLowerCase()}`,
      }));
      const label = svg("text", { x, y, class: "diagram-symbol", "text-anchor": "middle", "dominant-baseline": "central" });
      label.textContent = symbol;
      diagram.append(label);
    }
    const caption = document.createElement("figcaption");
    const value = document.createElement("strong");
    formatFormula(value, text);
    caption.append(value, name);
    specimen.append(diagram, caption);
    item.append(specimen);
    gallery.append(item);
  }
  board.replaceChildren(gallery);
  window.scrollTo(0, 0);
  missionTitle.focus({ preventScroll: true });
}

undo.addEventListener("click", () => {
  const last = history.pop();
  if (last === undefined) return;
  bonds[last]--;
  finished = false;
  selected = null;
  setFeedback("Последняя линия убрана.", history.length ? level.step : level.intro);
  renderAtoms();
  if (history.length === 0) atomButtons[0].focus({ preventScroll: true });
  renderBonds();
});

reset.addEventListener("click", () => startLevel(0));
next.addEventListener("click", () => {
  if (levelIndex === molecules.length) startLevel(0);
  else if (levelIndex === molecules.length - 1) showResults();
  else startLevel(levelIndex + 1);
});

startLevel(0, false);
