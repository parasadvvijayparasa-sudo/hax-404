import test from "node:test";
import assert from "node:assert/strict";
import { formatLogEntry, logger } from "../lib/logger.js";

test("formatLogEntry serializes the level, message, timestamp, and context", () => {
  const entry = JSON.parse(formatLogEntry("info", "ready", { service: "api" }));

  assert.equal(entry.level, "info");
  assert.equal(entry.message, "ready");
  assert.deepEqual(entry.context, { service: "api" });
  assert.ok(Number.isFinite(Date.parse(entry.timestamp)));
});

for (const level of ["info", "warn", "error"]) {
  test(`logger.${level} emits a structured JSON entry`, () => {
    let output;
    const stream = level === "warn" || level === "error"
      ? globalThis.process.stderr
      : globalThis.process.stdout;
    const original = stream.write;
    stream.write = (line) => {
      output = line;
    };

    try {
      logger[level]("request handled", { status: 200 });
    } finally {
      stream.write = original;
    }

    const entry = JSON.parse(output.trim());
    assert.equal(entry.level, level);
    assert.equal(entry.message, "request handled");
    assert.deepEqual(entry.context, { status: 200 });
  });
}
