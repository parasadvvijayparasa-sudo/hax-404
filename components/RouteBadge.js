/**
 * Renders one known route with a confidence badge.
 * @param {{route: {path: string, title: string, description: string}, confidence?: number}} props Route data and confidence.
 */
export default function RouteBadge({ route, confidence = 1 }) {
  const percent = Math.round(confidence * 100);
  return (
    <article className="route-card">
      <div className="route-card-top">
        <p className="eyebrow">DESTINATION</p>
        <span className="match-badge">{percent}% MATCH</span>
      </div>
      <h3><Link href={route.path}>{route.title}</Link></h3>
      <p>{route.description}</p>
      <code>{route.path}</code>
    </article>
  );
}
import Link from "next/link";

