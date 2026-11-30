"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { suggestRoutes } from "../lib/fuzzyMatch.js";
import { routes } from "../lib/routes.js";
import { sanitizeInput, sanitizePath } from "../lib/sanitize.js";

export default function RecoveryPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [searchStatus, setSearchStatus] = useState("Type a route or alias to see suggestions.");
  const missingPath = sanitizePath(pathname || "/unknown");

  useEffect(() => {
    const cleanQuery = sanitizeInput(query);
    if (!cleanQuery) return undefined;
    const timer = window.setTimeout(() => {
      const results = suggestRoutes(cleanQuery, routes, 4);
      setMatches(results);
      setActiveIndex(0);
      setSearchStatus(
        results.length
          ? `${results.length} route suggestions. Use the arrow keys to browse.`
          : "No close routes found. Try a shorter search.",
      );
    }, 150);
    return () => window.clearTimeout(timer);
  }, [query]);

  function handleSearch(event) {
    const value = event.target.value;
    setQuery(value);
    setMatches([]);
    setActiveIndex(0);
    setSearchStatus(sanitizeInput(value) ? "Searching mapped routes…" : "Type a route or alias to see suggestions.");
  }

  function handleKeyDown(event) {
    if (!matches.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % matches.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + matches.length) % matches.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      router.push(matches[activeIndex].path);
    }
  }

  function goBack() {
    if (window.history.length <= 1) router.push("/");
    else router.back();
  }

  return (
    <section className="recovery-panel" aria-labelledby="recovery-title">
      <div className="recovery-copy">
        <p className="eyebrow"><span className="signal-dot" aria-hidden="true" /> ROUTE SIGNAL LOST</p>
        <h1 id="recovery-title">This path didn’t make it.</h1>
        <p className="http-explanation">
          <strong>HTTP 404:</strong> the server could not find a page at{" "}
          <code className="missing-path">{missingPath}</code>. Your connection is fine; this route is missing.
        </p>
        <div className="recovery-actions">
          <Link className="button button-primary" href="/">Go Home</Link>
          <button className="button button-outline" onClick={goBack} type="button">Go Back</button>
        </div>
      </div>

      <div className="search-panel">
        <label htmlFor="route-search">Search mapped routes</label>
        <p className="search-hint">Try a path, typo, or alias such as “guide” or “work”.</p>
        <input
          autoComplete="off"
          id="route-search"
          onChange={handleSearch}
          onKeyDown={handleKeyDown}
          placeholder="Search routes…"
          role="combobox"
          aria-activedescendant={matches.length ? `route-option-${activeIndex}` : undefined}
          aria-autocomplete="list"
          aria-controls={matches.length ? "route-suggestions" : undefined}
          aria-expanded={matches.length > 0}
          value={query}
        />
        <p className="live-status" aria-live="polite" aria-atomic="true">{searchStatus}</p>
        {matches.length > 0 && (
          <div className="suggestion-list" id="route-suggestions" role="listbox" aria-label="Route suggestions">
            {matches.map((match, index) => (
              <button
                aria-selected={index === activeIndex}
                className="suggestion-option"
                id={`route-option-${index}`}
                key={match.path}
                onClick={() => router.push(match.path)}
                role="option"
                type="button"
              >
                <span><strong>{match.title}</strong><code>{match.path}</code></span>
                <span className="match-badge">{Math.round(match.confidence * 100)}%</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
