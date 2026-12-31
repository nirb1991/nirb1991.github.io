import {
  sudokuCandidates,
  checkMathCrossword,
  normalizeAnswer,
  createMaze,
  moveInMaze,
  mazeSolution,
} from "./lesson-core.mjs";

const sudoku = document.querySelector("[data-sudoku-lesson]");
if (sudoku) {
  const board = JSON.parse(sudoku.dataset.board);
  const candidates = sudokuCandidates(board, 0, 0);
  sudoku.querySelectorAll("[data-digit]").forEach((button) =>
    button.addEventListener("click", () => {
      const chosen = Number(button.dataset.digit);
      const correct = candidates.includes(chosen);
      sudoku.querySelector("[data-sudoku-status]").textContent = correct
        ? "Yes: 1 is the only candidate. The row needs 1 or 3, but the first column already contains 3."
        : chosen === 3
          ? "The row allows 3, but the first column already has a 3. Keep 1 as the only note."
          : "That digit is already present in the highlighted row. Try checking the missing numbers first.";
      sudoku.querySelector("[data-sudoku-target]").textContent = correct
        ? "1"
        : "?";
      sudoku
        .querySelectorAll("[data-digit]")
        .forEach((item) =>
          item.setAttribute("aria-pressed", String(item === button)),
        );
    }),
  );
}
const math = document.querySelector("[data-math-lesson]");
if (math) {
  const status = math.querySelector("[data-math-status]");
  const inputs = [...math.querySelectorAll("select")];
  math.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    const values = inputs.map((input) =>
      input.value === "" ? NaN : Number(input.value),
    );
    status.textContent = checkMathCrossword(values)
      ? "Solved. Across: 2 + 7 = 9 and 6 + 5 = 11. Down: 2 + 6 = 8 and 7 + 5 = 12."
      : "Use each tile exactly once and check both directions. The left column must total 8.";
  });
  inputs.forEach((input) =>
    input.addEventListener("change", () => {
      status.textContent =
        "Check both rows and both columns when you are ready.";
    }),
  );
  math.querySelector("[data-math-reset]").addEventListener("click", () => {
    inputs.forEach((input) => {
      input.value = "";
    });
    status.textContent = "Place 2, 5, 6 and 7. Use every number once.";
  });
}
const word = document.querySelector("[data-word-lesson]");
if (word) {
  let selected = null;
  word.querySelectorAll("[data-word]").forEach((button) =>
    button.addEventListener("click", () => {
      selected = button;
      word
        .querySelectorAll("[data-word]")
        .forEach((item) =>
          item.setAttribute("aria-pressed", String(item === button)),
        );
      word.querySelector("[data-word-status]").textContent =
        `Selected ${button.textContent}. Now choose its category.`;
    }),
  );
  word.querySelectorAll("[data-category]").forEach((button) =>
    button.addEventListener("click", () => {
      const status = word.querySelector("[data-word-status]");
      if (!selected) {
        status.textContent = "Choose a word first, then a category.";
        return;
      }
      if (selected.dataset.group !== button.dataset.category) {
        status.textContent = `${selected.textContent} does not fit ${button.textContent}. Try the other category.`;
        return;
      }
      const chosen = selected.textContent;
      selected.disabled = true;
      selected.setAttribute("aria-pressed", "false");
      selected = null;
      const remaining = word.querySelectorAll(
        "[data-word]:not(:disabled)",
      ).length;
      status.textContent = remaining
        ? `${chosen} fits. ${remaining} words to go.`
        : "All six sorted. In the app, hidden cards and available space add the solitaire challenge.";
    }),
  );
  word.querySelector("[data-word-reset]").addEventListener("click", () => {
    selected = null;
    word.querySelectorAll("[data-word]").forEach((button) => {
      button.disabled = false;
      button.setAttribute("aria-pressed", "false");
    });
    word.querySelector("[data-word-status]").textContent =
      "Choose a word, then choose its category.";
  });
}
const emoji = document.querySelector("[data-emoji-lesson]");
if (emoji) {
  emoji.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    let correct = 0,
      answered = 0;
    emoji.querySelectorAll("[data-emoji-answer]").forEach((input) => {
      const response = normalizeAnswer(input.value);
      const match = response === input.dataset.emojiAnswer;
      if (response) answered += 1;
      if (match) correct += 1;
      input.setAttribute("aria-invalid", String(Boolean(response) && !match));
      const number = input.getAttribute('aria-label').match(/\d+/)[0];
      let feedback = input.parentElement.querySelector('[data-answer-feedback]');
      if (!feedback) {
        feedback = document.createElement('span');
        feedback.dataset.answerFeedback = '';
        feedback.id = `answer-feedback-${number}`;
        input.after(feedback);
        input.setAttribute('aria-describedby', feedback.id);
      }
      feedback.textContent = !response ? 'Not answered.' : match ? 'Correct.' : 'Check this clue. The answer key explains the compound word.';
    });
    emoji.querySelector("[data-emoji-status]").textContent =
      `${correct} of 12 correct; ${answered} answered. Open the answer key below for explanations. Spaces and hyphens do not matter.`;
    emoji.querySelector('[aria-invalid="true"]')?.focus();
  });
  emoji.querySelectorAll("input").forEach((input) =>
    input.addEventListener("input", () => {
      input.removeAttribute("aria-invalid");
      const feedback = input.parentElement.querySelector('[data-answer-feedback]');
      if (feedback) feedback.textContent = '';
      emoji.querySelector("[data-emoji-status]").textContent =
        "Your answers changed. Check them again when you are ready.";
    }),
  );
}
const nameCards = document.querySelector("[data-name-lesson]");
if (nameCards) {
  const input = nameCards.querySelector("input");
  const status = nameCards.querySelector("[data-name-status]");
  nameCards.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (!/^[a-zA-Z][a-zA-Z '\-]{0,23}$/.test(value)) {
      input.setAttribute('aria-invalid', 'true');
      status.textContent =
        "Use 1–24 English letters, with optional spaces, apostrophes or hyphens.";
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    nameCards.querySelector("[data-name-display]").textContent = value;
    nameCards.querySelector("[data-name-upper]").textContent =
      value.toUpperCase();
    nameCards.querySelector("[data-name-lower]").textContent =
      value.toLowerCase();
    const tiles = nameCards.querySelector("[data-name-tiles]");
    tiles.replaceChildren();
    [...value.toUpperCase()]
      .filter((letter) => /[A-Z]/.test(letter))
      .forEach((letter) => {
        const tile = document.createElement("span");
        tile.textContent = letter;
        tiles.append(tile);
      });
    status.textContent =
      "Cards ready. Print them, then cut out and mix the letter tiles. Nothing is saved or sent.";
  });
  input.addEventListener("input", () => {
    input.removeAttribute('aria-invalid');
    status.textContent = "Choose Make cards to update the printable sheet.";
  });
}
const clipboard = document.querySelector("[data-clipboard-lesson]");
if (clipboard) {
  const input = clipboard.querySelector("input");
  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    let count = 0;
    clipboard.querySelectorAll("[data-example-clip]").forEach((clip) => {
      clip.hidden = !clip.textContent.toLowerCase().includes(query);
      if (!clip.hidden) count += 1;
    });
    clipboard.querySelector("[data-clipboard-status]").textContent =
      `${count} example clip${count === 1 ? "" : "s"}. This demonstration never reads your clipboard.`;
  });
}
const mazeRoot = document.querySelector("[data-maze-lesson]");
if (mazeRoot) {
  let maze = JSON.parse(mazeRoot.dataset.maze),
    position = 0,
    moves = 0;
  const svg = mazeRoot.querySelector("svg");
  const status = mazeRoot.querySelector("[data-maze-status]");
  const ns = "http://www.w3.org/2000/svg";
  const directions = ['up', 'right', 'down', 'left'];
  function locationText() {
    const exits = directions.filter((_, direction) => moveInMaze(maze, position, direction) !== position);
    return `Row ${Math.floor(position / maze.size) + 1}, column ${position % maze.size + 1}. Open directions: ${exits.join(', ')}. Exit: row ${maze.size}, column ${maze.size}.`;
  }
  function node(name, attrs) {
    const element = document.createElementNS(ns, name);
    Object.entries(attrs).forEach(([key, value]) =>
      element.setAttribute(key, String(value)),
    );
    return element;
  }
  function render() {
    svg.replaceChildren();
    const unit = 360 / maze.size;
    const walls = node("g", {
      stroke: "#172c27",
      "stroke-width": 2,
      fill: "none",
    });
    maze.cells.forEach((cell, index) => {
      const x = (index % maze.size) * unit,
        y = Math.floor(index / maze.size) * unit;
      [
        [x, y, x + unit, y],
        [x + unit, y, x + unit, y + unit],
        [x, y + unit, x + unit, y + unit],
        [x, y, x, y + unit],
      ].forEach((line, direction) => {
        if (cell[direction])
          walls.append(
            node("line", {
              x1: line[0],
              y1: line[1],
              x2: line[2],
              y2: line[3],
            }),
          );
      });
    });
    svg.append(walls);
    const start = node("text", {
      x: unit * 0.18,
      y: unit * 0.32,
      "font-size": 10,
      fill: "#172c27",
    });
    start.textContent = "S";
    svg.append(start);
    const points = mazeSolution(maze)
      .map(
        (index) =>
          `${((index % maze.size) + 0.5) * unit},${(Math.floor(index / maze.size) + 0.5) * unit}`,
      )
      .join(" ");
    svg.append(
      node("polyline", {
        points,
        stroke: "#17878e",
        "stroke-width": 4,
        fill: "none",
        "data-maze-route": "",
        visibility: "hidden",
      }),
    );
    const exit = node("text", {
      x: 360 - unit / 2,
      y: 360 - unit / 2 + 5,
      "text-anchor": "middle",
      "font-size": 15,
      fill: "#172c27",
    });
    exit.textContent = "E";
    svg.append(exit);
    svg.append(
      node("circle", {
        cx: unit / 2,
        cy: unit / 2,
        r: unit * 0.2,
        fill: "#087e87",
        "data-maze-player": "",
      }),
    );
    position = 0;
    moves = 0;
    status.textContent = locationText();
    mazeRoot.querySelector('[data-maze-solution-text]').hidden = true;
    mazeRoot
      .querySelector("[data-maze-solution]")
      .setAttribute("aria-pressed", "false");
  }
  function move(direction) {
    const next = moveInMaze(maze, position, direction);
    if (next === position) {
      status.textContent = `A wall blocks ${directions[direction]}. ${locationText()}`;
      return;
    }
    position = next;
    moves += 1;
    const unit = 360 / maze.size,
      player = svg.querySelector("[data-maze-player]");
    player.setAttribute("cx", ((position % maze.size) + 0.5) * unit);
    player.setAttribute("cy", (Math.floor(position / maze.size) + 0.5) * unit);
    status.textContent =
      position === maze.cells.length - 1
        ? `Exit reached in ${moves} moves. Try a new maze, or continue in Amaze.`
        : `${moves} move${moves === 1 ? "" : "s"}. ${locationText()}`;
  }
  mazeRoot
    .querySelectorAll("[data-maze-direction]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        move(Number(button.dataset.mazeDirection)),
      ),
    );
  const keys = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
  mazeRoot
    .querySelector("[data-maze-board]")
    .addEventListener("keydown", (event) => {
      if (Object.hasOwn(keys, event.key)) {
        event.preventDefault();
        move(keys[event.key]);
      }
    });
  mazeRoot.querySelector("[data-maze-new]").addEventListener("click", () => {
    maze = createMaze(9);
    render();
    status.textContent = `New maze ready. ${locationText()}`;
  });
  mazeRoot
    .querySelector("[data-maze-solution]")
    .addEventListener("click", (event) => {
      const shown = event.currentTarget.getAttribute("aria-pressed") !== "true";
      event.currentTarget.setAttribute("aria-pressed", String(shown));
      svg
        .querySelector("[data-maze-route]")
        .setAttribute("visibility", shown ? "visible" : "hidden");
      status.textContent = shown
        ? "Solution shown. Hide it for a fresh try or an unsolved printout."
        : "Solution hidden. Find the exit yourself.";
      const text = mazeRoot.querySelector('[data-maze-solution-text]');
      const route = mazeSolution(maze);
      const offsets = [-maze.size, 1, maze.size, -1];
      text.textContent = 'Solution from start: ' + route.slice(1).map((cell, index) => directions[offsets.indexOf(cell - route[index])]).join(', ') + '.';
      text.hidden = !shown;
    });
  status.textContent = locationText();
}
// Print only the chosen activity, with the guide URL for a return visit.
document.querySelectorAll("[data-print-lesson]").forEach((button) =>
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.printLesson);
    if (!target) return;
    document
      .querySelectorAll(".print-this-lesson")
      .forEach((element) => element.classList.remove("print-this-lesson"));
    target.classList.add("print-this-lesson");
    document.body.classList.add("printing-lesson");
    window.print();
  }),
);
window.addEventListener("afterprint", () => {
  document.body.classList.remove("printing-lesson");
  document
    .querySelectorAll(".print-this-lesson")
    .forEach((element) => element.classList.remove("print-this-lesson"));
});
