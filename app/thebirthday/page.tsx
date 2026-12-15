import type { Metadata, Viewport } from "next";
import { Mystery_Quest } from "next/font/google";
import PondHero from "../pond/pond-hero";

// The whimsical hand for the card's lettering; loaded on this page only.
const whimsy = Mystery_Quest({ subsets: ["latin"], weight: "400", display: "swap" });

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
      <div className="bday-card">
        <img src="/thebirthday/frame.webp" alt="" width={1152} height={1454} />
        <div className={`bday-words ${whimsy.className}`}>
          <p>
            friday
            <br />
            18th december
            <br />
            7pm onwards
          </p>
          <span aria-hidden="true">✦</span>
          <p>
            bohemians
            <br />
            indiranagar
          </p>
        </div>
      </div>
    </main>
  );
}
