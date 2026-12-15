import type { Metadata, Viewport } from "next";
import { IM_Fell_English, IM_Fell_English_SC } from "next/font/google";
import PondHero from "../pond/pond-hero";
import { MoonCard, StarCard } from "./tarot";
import EditMode from "./edit-mode";
import { layoutVars, type Layout } from "./editor";
import savedLayout from "./layout.json";

// Where everything sits: edit it live at /thebirthday#edit, or by hand in layout.json.
const LAYOUT = savedLayout as Layout;

// The card's lettering: IM Fell English italic, cut from 17th-century English type.
// Loaded on this page only.
const fell = IM_Fell_English({ subsets: ["latin"], weight: "400", style: "italic", display: "swap" });
// Its small capitals, for the date and venue and the tarot cards' names.
const fellSC = IM_Fell_English_SC({ subsets: ["latin"], weight: "400", display: "swap", variable: "--fell-sc" });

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
const OPENING = ["the cauldron gurgles,", "the candles are lit,", "and the moon is waxing,"];
const SUMMONS = [
  "for on this friday, the",
  "eighteenth day of december,",
  "i complete my three hundred",
  "and ninth moon. you are hereby",
  "summoned to an evening of",
];
const TAGLINE = "magic, mirth and mezcal.";

const lines = (list: string[]) => list.map((line) => <span key={line}>{line}</span>);

export default function TheBirthday() {
  return (
    <main className="bday" style={layoutVars(LAYOUT) as React.CSSProperties}>
      <PondHero className="pond-full" />
      {/* The paper-cut card floats over the water; the pond shows through its cut-outs.
          Two tarot cards are tucked behind it, at opposite corners. */}
      <div className={`bday-card ${fellSC.variable}`} data-edit="card">
        <MoonCard data-edit="moon" className="bday-tarot is-moon" font={fellSC.style.fontFamily} />
        <StarCard data-edit="star" className="bday-tarot is-star" font={fellSC.style.fontFamily} />
        <img src="/thebirthday/frame.webp" alt="" width={1152} height={1454} />
        <div className={`bday-words ${fell.className}`} data-edit="words">
          <p className="bday-head">a summons</p>
          <p className="bday-open">{lines(OPENING)}</p>
          <p className="bday-rule" aria-hidden="true">✦</p>
          <p>
            {lines(SUMMONS)}
            <span className="bday-tag">{TAGLINE}</span>
          </p>
          <p className="bday-rule" aria-hidden="true">✦</p>
          <p className="bday-when">
            <span>friday · 18th december</span>
            <span>seven o&rsquo;clock onwards</span>
          </p>
          <p className="bday-where">
            <span>bohemians</span>
            <span className="bday-small">indiranagar</span>
          </p>
        </div>
      </div>
      <EditMode layout={LAYOUT} />
    </main>
  );
}
