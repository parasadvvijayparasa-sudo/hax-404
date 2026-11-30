import test from "node:test";
import assert from "node:assert/strict";
import { getRouteBySlug, routes } from "../lib/routes.js";

test("the canonical route table contains all supported destinations", () => {
  assert.deepEqual(
    routes.map(({ path }) => path),
    ["/", "/docs", "/projects", "/about", "/status"],
  );
  for (const route of routes) {
    assert.ok(route.title);
    assert.ok(route.description);
    assert.ok(Array.isArray(route.aliases));
  }
});

test("route lookup accepts canonical slugs, paths, aliases, and root", () => {
  assert.equal(getRouteBySlug("docs"), routes[1]);
  assert.equal(getRouteBySlug("/projects/"), routes[2]);
  assert.equal(getRouteBySlug("documentation"), routes[1]);
  assert.equal(getRouteBySlug("/"), routes[0]);
});

test("route lookup rejects unknown and non-string values", () => {
  assert.equal(getRouteBySlug("missing"), null);
  assert.equal(getRouteBySlug(null), null);
});
