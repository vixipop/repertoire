import type { Metadata, Viewport } from "next";
import PondHero from "../pond/pond-hero";

export const metadata: Metadata = {
  title: "The birthday",
};

// A phone page: the pond fills the screen, so the browser chrome matches the water.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#0e0e0e",
};

/**
 * /thebirthday — the swan pond on its own, built for phones: it fills the whole
 * screen, edge to edge, rather than sitting in the homepage's 540px column.
 * Styles are under "/thebirthday" in globals.css.
 */
export default function TheBirthday() {
  return (
    <main className="bday">
      <PondHero className="pond-full" />
      {/* The paper-cut card floats over the water; the pond shows through its cut-outs. */}
      <img className="bday-card" src="/thebirthday/frame.webp" alt="" width={1152} height={1454} />
    </main>
  );
}
