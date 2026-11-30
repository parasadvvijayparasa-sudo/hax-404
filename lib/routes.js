const defineRoute = (path, title, description, aliases) =>
  Object.freeze({ path, title, description, aliases: Object.freeze(aliases) });

/** Canonical route metadata and accepted user-facing aliases. */
export const routes = Object.freeze([
  defineRoute("/", "Home", "Return to the Signal 404 switchboard.", ["home", "index"]),
  defineRoute("/docs", "Docs", "Read the Signal 404 documentation.", ["documentation", "guide"]),
  defineRoute("/projects", "Projects", "Explore the project directory.", ["project", "work"]),
  defineRoute("/about", "About", "Learn about the Signal 404 team.", ["team"]),
  defineRoute("/status", "Status", "Check service and route status.", ["health", "uptime"]),
]);

/**
 * Finds a canonical route by path slug or alias.
 * @param {string} slug Route path, slug, or alias to look up.
 * @returns {typeof routes[number] | null} The matching route, or null.
 */
export function getRouteBySlug(slug) {
  if (typeof slug !== "string") return null;
  const normalized = slug.trim().replace(/\/+/g, "/").replace(/^\/|\/$/g, "").toLowerCase();
  return routes.find(
    (route) =>
      route.path.slice(1) === normalized ||
      route.aliases.some((alias) => alias === normalized),
  ) ?? null;
}
