// Original, local exercises for the marketing guides. No application code is used.
export function sudokuCandidates(board, row, column) {
  const used = new Set();
  for (let index = 0; index < 9; index += 1) {
    used.add(board[row * 9 + index]);
    used.add(board[index * 9 + column]);
  }
  const firstRow = Math.floor(row / 3) * 3;
  const firstColumn = Math.floor(column / 3) * 3;
  for (let r = firstRow; r < firstRow + 3; r += 1)
    for (let c = firstColumn; c < firstColumn + 3; c += 1)
      used.add(board[r * 9 + c]);
  return Array.from({ length: 9 }, (_, index) => index + 1).filter(
    (number) => !used.has(number),
  );
}
export function checkMathCrossword(values) {
  if (values.length !== 4 || values.some((value) => !Number.isInteger(value)))
    return false;
  if ([...values].sort((a, b) => a - b).join(",") !== "2,5,6,7") return false;
  const [a, b, c, d] = values;
  return a + b === 9 && c + d === 11 && a + c === 8 && b + d === 12;
}
export function normalizeAnswer(value) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}
// Walls are top/right/bottom/left, in that order. Depth-first carving creates a tree.
export function createMaze(size = 9, random = Math.random) {
  const cells = Array.from({ length: size * size }, () => [
    true,
    true,
    true,
    true,
  ]);
  const visited = new Set([0]);
  const stack = [0];
  while (stack.length) {
    const current = stack[stack.length - 1];
    const row = Math.floor(current / size),
      column = current % size;
    const choices = [
      [row > 0, current - size, 0],
      [column < size - 1, current + 1, 1],
      [row < size - 1, current + size, 2],
      [column > 0, current - 1, 3],
    ].filter(([valid, next]) => valid && !visited.has(next));
    if (!choices.length) {
      stack.pop();
      continue;
    }
    const [, next, direction] = choices[Math.floor(random() * choices.length)];
    cells[current][direction] = false;
    cells[next][(direction + 2) % 4] = false;
    visited.add(next);
    stack.push(next);
  }
  return { size, cells };
}
export function moveInMaze(maze, position, direction) {
  if (maze.cells[position][direction]) return position;
  return position + [-maze.size, 1, maze.size, -1][direction];
}
export function mazeSolution(maze) {
  const parents = new Map([[0, null]]);
  const queue = [0];
  for (let index = 0; index < queue.length; index += 1) {
    const current = queue[index];
    if (current === maze.cells.length - 1) break;
    for (let direction = 0; direction < 4; direction += 1) {
      const next = moveInMaze(maze, current, direction);
      if (next !== current && !parents.has(next)) {
        parents.set(next, current);
        queue.push(next);
      }
    }
  }
  const route = [];
  let current = maze.cells.length - 1;
  if (!parents.has(current)) return [];
  while (current !== null) {
    route.unshift(current);
    current = parents.get(current);
  }
  return route;
}
