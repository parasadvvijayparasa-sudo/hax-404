import { routes } from "../lib/routes.js";
import Link from "next/link";
import RouteBadge from "../components/RouteBadge.js";

const brokenLinks = ["/docz", "/projcts", "/this-does-not-exist"];

export default function HomePage() {
  return (
    <div className="page-stack">
      <section className="hero-panel" aria-labelledby="home-title">
        <p className="eyebrow">SIGNAL RECOVERY / 01</p>
        <h1 id="home-title">The route is lost.<br />The signal isn’t.</h1>
        <p className="hero-copy">
          Signal 404 is a switchboard for wrong turns: find a close route,
          trace the circuit, and get back to what you came for.
        </p>
        <Link className="button button-primary" href="/docs">Explore the system <span aria-hidden="true">→</span></Link>
        <div className="signal-readout" aria-label="Switchboard status: all routes online">
          <span className="signal-dot" aria-hidden="true" />
          <span>SWITCHBOARD ONLINE</span>
          <span className="readout-divider" aria-hidden="true" />
          <span>5 ROUTES MAPPED</span>
        </div>
      </section>

      <section className="content-section" aria-labelledby="test-title">
        <div className="section-heading">
          <p className="eyebrow">LIVE 404 TESTS</p>
          <h2 id="test-title">Take a wrong turn</h2>
          <p>Each link opens a real missing route. Try the recovery tools there.</p>
        </div>
        <div className="test-links">
          {brokenLinks.map((path) => (
            <a className="button button-outline" href={path} key={path}>
              <span aria-hidden="true">↗</span> {path}
            </a>
          ))}
        </div>
      </section>

      <section className="content-section" aria-labelledby="routes-title">
        <div className="section-heading">
          <p className="eyebrow">ROUTE DIRECTORY</p>
          <h2 id="routes-title">Known destinations</h2>
        </div>
        <div className="route-grid">
          {routes.filter((route) => route.path !== "/").map((route) => (
            <RouteBadge key={route.path} route={route} confidence={1} />
          ))}
        </div>
      </section>
    </div>
  );
}
