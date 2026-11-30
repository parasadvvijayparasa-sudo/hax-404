import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeInput, sanitizePath } from "../lib/sanitize.js";

test("sanitizeInput removes controls, HTML tags, quotes, and script schemes", () => {
  assert.equal(sanitizeInput('\u0000 <script>alert("x")</script> javascript:run()'), "alert(x) run()");
});

test("sanitizeInput trims, clamps by code point, and handles empty or invalid input", () => {
  assert.equal(sanitizeInput("  abcdef  ", 4), "abcd");
  assert.equal(sanitizeInput(""), "");
  assert.equal(sanitizeInput("long", 0), "");
  assert.equal(sanitizeInput("😀x", 1), "😀");
  assert.equal(sanitizeInput(null), "");
});

test("sanitizePath collapses slashes and strips path injection characters", () => {
  assert.equal(sanitizePath(' //docs///<script>"x"</script> '), "/docs/x");
  assert.equal(sanitizePath("/very/long/path", 8), "/very/lo");
});

test("sanitizePath safely handles unusual limits and non-string values", () => {
  assert.equal(sanitizePath("/path", -1), "");
  assert.equal(sanitizePath("/path", Number.POSITIVE_INFINITY), "");
  assert.equal(sanitizePath(undefined), "");
});
