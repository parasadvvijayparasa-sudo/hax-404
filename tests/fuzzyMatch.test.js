import test from "node:test";
import assert from "node:assert/strict";
import { levenshteinDistance, suggestRoutes } from "../lib/fuzzyMatch.js";
import { routes } from "../lib/routes.js";

test("levenshteinDistance handles exact, edited, empty, and Unicode strings", () => {
  assert.equal(levenshteinDistance("kitten", "sitting"), 3);
  assert.equal(levenshteinDistance("", "abc"), 3);
  assert.equal(levenshteinDistance("same", "same"), 0);
  assert.equal(levenshteinDistance("😀", "😃"), 1);
  assert.equal(levenshteinDistance(null, "x"), 1);
});

test("suggestRoutes ranks likely typo corrections with confidence scores", () => {
  for (const [query, expected] of [
    ["/docz", "/docs"],
    ["/projcts", "/projects"],
    ["/abut", "/about"],
    ["stat", "/status"],
  ]) {
    const suggestions = suggestRoutes(query, routes);
    assert.equal(suggestions[0].path, expected);
    assert.ok(suggestions[0].confidence > 0.5 && suggestions[0].confidence <= 1);
  }
});

test("suggestRoutes matches aliases, respects limits, and handles empty input", () => {
  assert.equal(suggestRoutes("documentation", routes)[0].path, "/docs");
  assert.equal(suggestRoutes("work", routes)[0].path, "/projects");
  assert.equal(suggestRoutes("docs", routes, 1).length, 1);
  assert.equal(
    suggestRoutes("test", [{ path: "/test", title: "Test", description: "Test" }])[0].confidence,
    1,
  );
  assert.equal(
    suggestRoutes("test", [
      { path: "/test", title: "Test", description: "Test", aliases: ["test", null] },
    ])[0].confidence,
    1,
  );
  assert.deepEqual(suggestRoutes("  ", routes), []);
  assert.deepEqual(suggestRoutes("docs", null), []);
  assert.deepEqual(suggestRoutes("docs", routes, 0), []);
  assert.deepEqual(suggestRoutes("docs", routes, Number.NaN), []);
});
