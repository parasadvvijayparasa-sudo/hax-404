const GRID_SIZE = 4;
const cellKey = (row, col) => row * GRID_SIZE + col;
const DIRECTIONS = [
  { side: "N", opposite: "S", row: -1, col: 0 },
  { side: "E", opposite: "W", row: 0, col: 1 },
  { side: "S", opposite: "N", row: 1, col: 0 },
  { side: "W", opposite: "E", row: 0, col: -1 },
];
const ROTATE = Object.freeze({ N: "E", E: "S", S: "W", W: "N" });
const PRESETS = [
  [
    { row: 1, col: 0, ports: ["W"], terminal: "IN" },
    { row: 1, col: 1, ports: ["N", "S"] },
    { row: 1, col: 2, ports: ["E", "W"] },
    { row: 1, col: 3, ports: ["S", "E"] },
    { row: 2, col: 3, ports: ["W"], terminal: "OUT" },
  ],
  [
    { row: 0, col: 0, ports: ["S"], terminal: "IN" },
    { row: 0, col: 1, ports: ["S", "E"] },
    { row: 1, col: 1, ports: ["N", "W"] },
    { row: 1, col: 2, ports: ["S", "E"] },
    { row: 2, col: 2, ports: ["N", "W"] },
    { row: 2, col: 3, ports: ["S", "E"] },
    { row: 3, col: 3, ports: ["W"], terminal: "OUT" },
  ],
];

function makeGrid(placements) {
  const grid = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => ({ ports: [], terminal: null })),
  );
  for (const placement of placements) {
    grid[placement.row][placement.col] = {
      ports: [...placement.ports],
      terminal: placement.terminal || null,
    };
  }
  return grid;
}

function assertGrid(grid) {
  if (!Array.isArray(grid) || grid.length !== GRID_SIZE) {
    throw new TypeError("Grid must be a 4x4 array.");
  }
  for (const row of grid) {
    if (!Array.isArray(row) || row.length !== GRID_SIZE) {
      throw new TypeError("Grid must be a 4x4 array.");
    }
    for (const tile of row) {
      if (!tile || !Array.isArray(tile.ports) || tile.ports.some((port) => !Object.hasOwn(ROTATE, port))) {
        throw new TypeError("Each tile must have valid ports.");
      }
    }
  }
}

function findTerminal(grid, name) {
  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      if (grid[row][col].terminal === name) return [row, col];
    }
  }
  return null;
}

function enqueueNeighbors(grid, row, col, visited, queue) {
  for (const direction of DIRECTIONS) {
    if (!grid[row][col].ports.includes(direction.side)) continue;
    const nextRow = row + direction.row;
    const nextCol = col + direction.col;
    if (nextRow < 0 || nextRow >= GRID_SIZE || nextCol < 0 || nextCol >= GRID_SIZE) continue;
    const key = cellKey(nextRow, nextCol);
    if (!grid[nextRow][nextCol].ports.includes(direction.opposite) || visited.has(key)) continue;
    visited.add(key);
    queue.push([nextRow, nextCol]);
  }
}

/**
 * Creates a fresh, unsolved 4x4 puzzle from a supported preset.
 * @param {number} [presetIndex=0] Preset index (0 or 1).
 * @returns {Array<Array<{ports: string[], terminal: string | null}>>} Mutable puzzle grid.
 */
export function createPuzzle(presetIndex = 0) {
  if (!Number.isInteger(presetIndex) || !PRESETS[presetIndex]) {
    throw new RangeError("Unknown puzzle preset.");
  }
  return makeGrid(PRESETS[presetIndex]);
}

/**
 * Returns a new grid with one tile rotated 90 degrees clockwise.
 * @param {Array<Array<{ports: string[], terminal: string | null}>>} grid Puzzle grid.
 * @param {number} row Tile row.
 * @param {number} col Tile column.
 * @returns {Array<Array<{ports: string[], terminal: string | null}>>} Rotated grid.
 */
export function rotateTile(grid, row, col) {
  assertGrid(grid);
  if (!Number.isInteger(row) || !Number.isInteger(col) || row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) {
    throw new RangeError("Tile coordinates must be inside the grid.");
  }
  return grid.map((cells, rowIndex) =>
    cells.map((tile, colIndex) => ({
      ...tile,
      ports:
        rowIndex === row && colIndex === col
          ? tile.ports.map((port) => ROTATE[port])
          : [...tile.ports],
    })),
  );
}

/**
 * Finds all tiles connected to IN and reports whether OUT is powered.
 * @param {Array<Array<{ports: string[], terminal: string | null}>>} grid Puzzle grid.
 * @returns {{solved: boolean, poweredCells: Array<[number, number]>}} Circuit status and powered coordinates.
 */
export function evaluateCircuit(grid) {
  assertGrid(grid);
  const start = findTerminal(grid, "IN");
  const finish = findTerminal(grid, "OUT");
  if (!start || !finish) throw new TypeError("Grid must contain IN and OUT terminals.");

  const queue = [start];
  const visited = new Set([cellKey(...start)]);
  for (let head = 0; head < queue.length; head += 1) {
    const [row, col] = queue[head];
    enqueueNeighbors(grid, row, col, visited, queue);
  }

  const poweredCells = queue.map(([row, col]) => [row, col]);
  return { solved: visited.has(cellKey(...finish)), poweredCells };
}
