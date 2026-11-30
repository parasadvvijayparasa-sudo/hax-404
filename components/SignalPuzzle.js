"use client";

import { useState } from "react";
import { playTone } from "../lib/audio.js";
import { createPuzzle, evaluateCircuit, rotateTile } from "../lib/puzzleEngine.js";

const RAYS = {
  N: { x2: 24, y2: 5 },
  E: { x2: 43, y2: 24 },
  S: { x2: 24, y2: 43 },
  W: { x2: 5, y2: 24 },
};

export default function SignalPuzzle() {
  const [preset, setPreset] = useState(0);
  const [grid, setGrid] = useState(() => createPuzzle(0));
  const [moves, setMoves] = useState(0);
  const [muted, setMuted] = useState(true);
  const [showTrace, setShowTrace] = useState(false);
  const [statusText, setStatusText] = useState("Rotate tiles to connect IN to OUT.");
  const circuit = evaluateCircuit(grid);

  function handleRotate(row, col) {
    if (circuit.solved) return;
    const nextGrid = rotateTile(grid, row, col);
    const result = evaluateCircuit(nextGrid);
    setGrid(nextGrid);
    setMoves((count) => count + 1);
    setStatusText(result.solved
      ? "Circuit complete. The IN signal reached OUT."
      : `${result.poweredCells.length} tiles powered. Keep routing the signal.`);
    if (result.solved) playTone("success", muted);
  }

  function resetPuzzle() {
    setGrid(createPuzzle(preset));
    setMoves(0);
    setStatusText("Puzzle reset. Route the signal from IN to OUT.");
  }

  function nextPreset() {
    const nextPresetIndex = (preset + 1) % 2;
    setPreset(nextPresetIndex);
    setGrid(createPuzzle(nextPresetIndex));
    setMoves(0);
    setStatusText(`Preset ${nextPresetIndex + 1} loaded. Route the signal from IN to OUT.`);
  }

  return (
    <section className="puzzle-panel" aria-labelledby="puzzle-title">
      <div className="puzzle-heading">
        <div>
          <p className="eyebrow">OFFLINE MINI-GAME / PRESET {preset + 1}</p>
          <h2 id="puzzle-title">Patch the Route</h2>
          <p>Rotate cable tiles until the input signal reaches the output.</p>
        </div>
        <button
          aria-pressed={!muted}
          className="button button-small button-outline"
          onClick={() => setMuted((value) => !value)}
          type="button"
        >
          {muted ? "Unmute chimes" : "Mute chimes"}
        </button>
      </div>

      <div className="puzzle-layout">
        <div className="signal-grid" role="group" aria-label="Four by four cable tile puzzle">
          {grid.flatMap((line, row) => line.map((tile, col) => (
            <button
              aria-label={`Row ${row + 1}, column ${col + 1}: ${tile.terminal ? `${tile.terminal} terminal, ` : ""}${tile.ports.length ? tile.ports.join(" and ") : "no"} connections. Rotate clockwise.`}
              className={`cable-tile${tile.terminal ? " terminal-tile" : ""}${circuit.poweredCells.some(([poweredRow, poweredCol]) => poweredRow === row && poweredCol === col) ? " powered-tile" : ""}`}
              disabled={circuit.solved}
              key={`${row}-${col}`}
              onClick={() => handleRotate(row, col)}
              type="button"
            >
              <svg aria-hidden="true" viewBox="0 0 48 48">
                {tile.ports.map((port) => (
                  <line key={port} x1="24" y1="24" {...RAYS[port]} />
                ))}
                <circle cx="24" cy="24" r="4" />
              </svg>
              {tile.terminal && <span className="terminal-label">{tile.terminal}</span>}
            </button>
          )))}
        </div>
        <div className="puzzle-controls">
          <div className="move-count"><span>MOVES</span><strong>{moves}</strong></div>
          <p className="live-status" aria-live="polite" aria-atomic="true">{statusText}</p>
          <button className="button button-primary" onClick={resetPuzzle} type="button">Reset Puzzle</button>
          <button className="button button-outline" onClick={nextPreset} type="button">Next Preset</button>
          <button
            aria-expanded={showTrace}
            aria-label={showTrace ? "Hide diagnostic trace" : "Reveal diagnostic trace"}
            className="trace-trigger"
            onClick={() => setShowTrace((value) => !value)}
            type="button"
          >404</button>
          {showTrace && <p className="diagnostic-trace" role="status">TRACE: signal sampled · route table checked · recovery channel open.</p>}
        </div>
      </div>
    </section>
  );
}
