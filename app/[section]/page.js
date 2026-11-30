import Link from "next/link";
import { notFound } from "next/navigation";
import RouteBadge from "../../components/RouteBadge.js";
import { getRouteBySlug, routes } from "../../lib/routes.js";

export default async function SectionPage({ params }) {
  const { section } = await params;
  const route = getRouteBySlug(section);
  if (!route || route.path === "/") notFound();

  const relatedRoutes = routes.filter((item) => item.path !== route.path && item.path !== "/");
  return (
    <div className="page-stack">
      <section className="hero-panel section-hero" aria-labelledby="section-title">
        <p className="eyebrow">ROUTE CONFIRMED / {route.path.toUpperCase()}</p>
        <h1 id="section-title">{route.title}</h1>
        <p className="hero-copy">{route.description}</p>
        <Link className="button button-primary" href="/">Return to switchboard</Link>
      </section>
      <section className="content-section" aria-labelledby="related-title">
        <div className="section-heading">
          <p className="eyebrow">SIGNAL DIRECTORY</p>
          <h2 id="related-title">Other mapped routes</h2>
        </div>
        <div className="route-grid">
          {relatedRoutes.map((item) => (
            <RouteBadge key={item.path} route={item} confidence={1} />
          ))}
        </div>
      </section>
    </div>
  );
}
