import styles from "../print.module.css";
import type { FormatProps } from "./shared";

/** Capa de revista mensal: o retrato enorme, o nome da revista atrás da cabeça e as chamadas. */
export function Magazine({ story, bigPortrait }: FormatProps) {
  const [mainLine, ...cornerLines] = story.magazine.lines;
  return (
    <article className={styles.magazine} aria-label={`Capa da revista ${story.magazine.name}`}>
      <header className={styles.magazineHead}>
        <p>Edição {story.magazine.issue} · {story.seed.season}</p>
        <h2>{story.magazine.name}</h2>
        <p>{story.magazine.tagline}</p>
      </header>
      <div className={styles.coverPortrait}>{bigPortrait}</div>
      <div className={styles.coverLines}>
        <p className={styles.coverKicker}>{story.kicker}</p>
        <h3 className={styles.coverTitle}>{story.shout}</h3>
        {mainLine && <p className={styles.coverMain}>{mainLine}</p>}
        <p className={styles.coverQuote}>“{story.quote}”</p>
      </div>
      <ul className={styles.coverSide}>
        {[...cornerLines, ...story.magazine.fillers].slice(0, 3).map((line) => <li key={line}>{line}</li>)}
      </ul>
      <footer className={styles.coverFoot}>
        <span className={styles.barcode} aria-hidden="true" />
        <span>{story.magazine.price}</span>
      </footer>
    </article>
  );
}
