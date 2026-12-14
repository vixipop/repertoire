import PondHero from "../pond/pond-hero";

/**
 * /thebirthday — the swan pond on its own, in the same column and frame as the
 * homepage hero.
 */
export default function TheBirthday() {
  return (
    <main className="site">
      <section className="intro-section">
        <div className="content">
          <div className="hero">
            <PondHero />
          </div>
        </div>
      </section>
    </main>
  );
}
