import test from "node:test";
import assert from "node:assert/strict";
import { createPuzzle, evaluateCircuit, rotateTile } from "../lib/puzzleEngine.js";

function rotateMany(grid, row, col, turns) {
  let result = grid;
  for (let turn = 0; turn < turns; turn += 1) {
    result = rotateTile(result, row, col);
  }
  return result;
}

function solvePresetZero(grid) {
  return rotateMany(rotateMany(rotateMany(rotateMany(grid, 1, 0, 2), 1, 1, 1), 1, 3, 1), 2, 3, 1);
}

function solvePresetOne(grid) {
  let result = grid;
  for (const [row, col, turns] of [
    [0, 0, 3],
    [0, 1, 1],
    [1, 1, 1],
    [1, 2, 1],
    [2, 2, 1],
    [2, 3, 1],
    [3, 3, 1],
  ]) {
    result = rotateMany(result, row, col, turns);
  }
  return result;
}

test("both 4x4 presets begin unsolved and can power OUT", () => {
  for (const [preset, solve] of [[0, solvePresetZero], [1, solvePresetOne]]) {
    const initial = createPuzzle(preset);
    assert.equal(initial.length, 4);
    assert.ok(initial.every((row) => row.length === 4));
    assert.equal(evaluateCircuit(initial).solved, false);
    const result = evaluateCircuit(solve(initial));
    assert.equal(result.solved, true);
    assert.ok(result.poweredCells.length >= 2);
  }
});

test("rotation is clockwise, preserves its input, and returns a fresh grid", () => {
  const initial = createPuzzle(0);
  const rotated = rotateTile(initial, 1, 1);
  assert.deepEqual(initial[1][1].ports, ["N", "S"]);
  assert.deepEqual(rotated[1][1].ports, ["E", "W"]);
  assert.notEqual(rotated, initial);
  assert.notEqual(rotated[0], initial[0]);
});

test("the circuit reports only input-reachable tiles and reset starts unsolved", () => {
  const initial = createPuzzle(0);
  assert.deepEqual(evaluateCircuit(initial).poweredCells, [[1, 0]]);
  const solved = solvePresetZero(initial);
  assert.equal(evaluateCircuit(solved).solved, true);
  assert.equal(evaluateCircuit(createPuzzle(0)).solved, false);
});

test("invalid presets, grids, terminals, and tile coordinates are rejected", () => {
  assert.throws(() => createPuzzle(2), RangeError);
  assert.throws(() => rotateTile([], 0, 0), TypeError);
  assert.throws(() => rotateTile(createPuzzle(), 4, 0), RangeError);
  assert.throws(
    () => rotateTile(Array.from({ length: 4 }, () => Array(3).fill({ ports: [] })), 0, 0),
    TypeError,
  );
  const invalidPorts = createPuzzle();
  invalidPorts[0][0].ports = ["X"];
  assert.throws(() => rotateTile(invalidPorts, 0, 0), TypeError);
  invalidPorts[0][0].ports = ["constructor"];
  assert.throws(() => rotateTile(invalidPorts, 0, 0), TypeError);
  assert.throws(() => evaluateCircuit([[{ ports: [] }]]), TypeError);
  assert.throws(() => evaluateCircuit(Array.from({ length: 4 }, () =>
    Array.from({ length: 4 }, () => ({ ports: [], terminal: null })),
  )), TypeError);
});
