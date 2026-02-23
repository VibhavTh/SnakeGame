import {
  GRID_SIZE,
  TICK_MS,
  createInitialState,
  isCellOnSnake,
  positionsEqual,
  stepGame,
} from "./gameLogic.js";

const boardEl = document.getElementById("board");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const restartBtn = document.getElementById("restartBtn");
const pauseBtn = document.getElementById("pauseBtn");
const touchButtons = document.querySelectorAll("[data-dir]");

let pendingDirection = null;
let state = createInitialState(GRID_SIZE);

boardEl.style.setProperty("--grid-size", String(state.gridSize));

function setDirection(dir) {
  pendingDirection = dir;
}

function updateStatusText() {
  if (state.over) {
    statusEl.textContent = "Game Over";
    return;
  }
  statusEl.textContent = state.paused ? "Paused" : "Running";
}

function renderBoard() {
  const fragment = document.createDocumentFragment();
  const total = state.gridSize * state.gridSize;

  for (let i = 0; i < total; i += 1) {
    const x = i % state.gridSize;
    const y = Math.floor(i / state.gridSize);
    const cell = document.createElement("div");
    cell.className = "cell";

    if (isCellOnSnake({ x, y }, state.snake)) {
      cell.classList.add("snake");
      if (positionsEqual({ x, y }, state.snake[0])) cell.classList.add("head");
    } else if (state.food && positionsEqual({ x, y }, state.food)) {
      cell.classList.add("food");
    }

    fragment.appendChild(cell);
  }

  boardEl.replaceChildren(fragment);
}

function render() {
  scoreEl.textContent = String(state.score);
  pauseBtn.textContent = state.paused ? "Resume" : "Pause";
  updateStatusText();
  renderBoard();
}

function restart() {
  state = createInitialState(GRID_SIZE);
  pendingDirection = null;
  render();
}

function togglePause() {
  if (state.over) return;
  state = { ...state, paused: !state.paused };
  render();
}

function tick() {
  state = stepGame(state, pendingDirection);
  pendingDirection = null;
  render();
}

function onKeyDown(event) {
  const key = event.key.toLowerCase();
  if (key === "arrowup" || key === "w") setDirection("up");
  if (key === "arrowdown" || key === "s") setDirection("down");
  if (key === "arrowleft" || key === "a") setDirection("left");
  if (key === "arrowright" || key === "d") setDirection("right");
  if (key === " " || key === "p") togglePause();
  if (key === "r") restart();
}

document.addEventListener("keydown", onKeyDown);
restartBtn.addEventListener("click", restart);
pauseBtn.addEventListener("click", togglePause);
touchButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const dir = button.getAttribute("data-dir");
    setDirection(dir);
  });
});

setInterval(tick, TICK_MS);
render();
