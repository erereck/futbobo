import styles from "../print.module.css";
import type { FormatProps } from "./shared";
import { ScoreBug } from "./shared";

/** Jornal popular: grito garrafal, trocadilho, foto recortada e a voz da geral. */
export function Tabloid({ story, portrait, crest, opponentCrest }: FormatProps) {
  const fans = story.fans.filter((fan) => fan.side === "home").slice(0, 2);
  const rival = story.fans.find((fan) => fan.side === "away");
  return (
    <article className={styles.tabloid} aria-label={`Capa do jornal ${story.tabloid.name}`}>
      <header className={styles.tabloidHead}>
        <h2>{story.tabloid.name}</h2>
        <p>
          <span>{story.dateline}</span>
          <span>{story.tabloid.price}</span>
          {story.tabloid.foreign && <span className={styles.translated}>Tradução livre</span>}
        </p>
      </header>

      <div className={styles.tabloidBody}>
        <p className={styles.tabloidKicker}>{story.kicker}</p>
        <h3 className={styles.shout}>{story.shout}</h3>
        <div className={styles.cutout}>
          {portrait}
          <span className={styles.burst} aria-hidden="true">Exclusivo</span>
        </div>
        <p className={styles.tabloidTitle}>{story.title}</p>
        <p className={styles.tabloidDeck}>{story.subtitle}</p>
        <blockquote className={styles.balloon}>
          <p>{story.quote}</p>
          <cite>{story.seed.player.name}</cite>
        </blockquote>
        <ScoreBug story={story} crest={crest} opponentCrest={opponentCrest} className={styles.tabloidScore} />
        <section className={styles.geral} aria-label="A voz da geral">
          <h4>A voz da geral</h4>
          {fans.map((fan) => <p key={fan.handle + fan.text}>“{fan.text}” <span>@{fan.handle}</span></p>)}
          {rival && <p className={styles.geralRival}>Do outro lado: “{rival.text}” <span>@{rival.handle}</span></p>}
        </section>
      </div>
    </article>
  );
}
