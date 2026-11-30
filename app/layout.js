import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { routes } from "../lib/routes.js";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Signal 404 — The Lost Route Switchboard",
  description: "A high-signal recovery switchboard for routes that went missing.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <div className="site-shell">
          <header className="site-header">
            <Link className="brand" href="/" aria-label="Signal 404 home">
              <span>SIGNAL</span><strong>404</strong>
            </Link>
            <p className="header-caption">THE LOST ROUTE SWITCHBOARD</p>
            <nav aria-label="Primary navigation" className="primary-nav">
              {routes.filter((route) => route.path !== "/").map((route) => (
                <Link href={route.path} key={route.path}>{route.title}</Link>
              ))}
            </nav>
          </header>
          <main id="main-content" tabIndex="-1">{children}</main>
          <footer className="site-footer">
            <span>Signal 404</span>
            <span>Every lost route leaves a signal.</span>
          </footer>
        </div>
      </body>
    </html>
  );
}
