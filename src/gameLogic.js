export const GRID_SIZE = 16;
export const INITIAL_DIRECTION = "right";
export const TICK_MS = 140;

const DIRECTION_VECTORS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITES = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function createInitialSnake() {
  return [
    { x: 5, y: 8 },
    { x: 4, y: 8 },
    { x: 3, y: 8 },
  ];
}

export function isInsideGrid(pos, gridSize = GRID_SIZE) {
  return pos.x >= 0 && pos.y >= 0 && pos.x < gridSize && pos.y < gridSize;
}

export function positionsEqual(a, b) {
  return a.x === b.x && a.y === b.y;
}

export function isCellOnSnake(cell, snake) {
  return snake.some((segment) => positionsEqual(segment, cell));
}

export function nextDirection(current, requested) {
  if (!requested) return current;
  if (!DIRECTION_VECTORS[requested]) return current;
  if (OPPOSITES[current] === requested) return current;
  return requested;
}

export function getNextHead(head, direction) {
  const vector = DIRECTION_VECTORS[direction];
  return { x: head.x + vector.x, y: head.y + vector.y };
}

export function spawnFood(snake, gridSize = GRID_SIZE, random = Math.random) {
  const freeCells = [];
  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const cell = { x, y };
      if (!isCellOnSnake(cell, snake)) freeCells.push(cell);
    }
  }
  if (freeCells.length === 0) return null;
  const idx = Math.floor(random() * freeCells.length);
  return freeCells[idx];
}

export function createInitialState(gridSize = GRID_SIZE, random = Math.random) {
  const snake = createInitialSnake();
  return {
    gridSize,
    snake,
    direction: INITIAL_DIRECTION,
    score: 0,
    over: false,
    paused: false,
    food: spawnFood(snake, gridSize, random),
  };
}

export function stepGame(state, requestedDirection, random = Math.random) {
  if (state.over || state.paused) return state;

  const direction = nextDirection(state.direction, requestedDirection);
  const nextHead = getNextHead(state.snake[0], direction);
  const hitWall = !isInsideGrid(nextHead, state.gridSize);
  const hitSelf = isCellOnSnake(nextHead, state.snake);

  if (hitWall || hitSelf) {
    return { ...state, direction, over: true };
  }

  const ateFood = state.food && positionsEqual(nextHead, state.food);
  const nextSnake = [nextHead, ...state.snake];
  if (!ateFood) nextSnake.pop();

  const nextFood = ateFood ? spawnFood(nextSnake, state.gridSize, random) : state.food;
  return {
    ...state,
    snake: nextSnake,
    direction,
    food: nextFood,
    score: state.score + (ateFood ? 1 : 0),
    over: nextFood === null ? true : false,
  };
}
