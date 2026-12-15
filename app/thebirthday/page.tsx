import type { Metadata, Viewport } from "next";
import { IM_Fell_English } from "next/font/google";
import PondHero from "../pond/pond-hero";

// The card's lettering: IM Fell English italic, cut from 17th-century English type.
// Loaded on this page only.
const fell = IM_Fell_English({ subsets: ["latin"], weight: "400", style: "italic", display: "swap" });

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
// The card's words, broken by hand so the lines follow the oval: short at the
// top and bottom, longest across the middle. Each line is kept whole.
const VERSES = [
  ["the cauldron gurgles,", "the candles are lit,", "and the moon is waxing,"],
  [
    "for on this friday, the",
    "eighteenth day of december,",
    "i complete my three hundred",
    "and ninth moon. you are hereby",
    "summoned to an evening of",
    "magic, mirth and mezcal.",
  ],
  ["✦"],
  ["friday, 18th december", "7pm onwards", "bohemians,", "indiranagar"],
];

export default function TheBirthday() {
  return (
    <main className="bday">
      <PondHero className="pond-full" />
      {/* The paper-cut card floats over the water; the pond shows through its cut-outs. */}
      <div className="bday-card">
        <img src="/thebirthday/frame.webp" alt="" width={1152} height={1454} />
        <div className={`bday-words ${fell.className}`}>
          {VERSES.map((verse, i) => (
            <p key={i}>
              {verse.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
          ))}
        </div>
      </div>
    </main>
  );
}
