import type { CSSProperties } from "react";
import styles from "../print.module.css";
import shared from "../press.module.css";
import type { FormatProps } from "./shared";
import { ScoreBug, StatGrid } from "./shared";

/** Capa de jornal tradicional (a que gira na tela, como nos filmes). */
export function Newspaper({ story, portrait, crest, opponentCrest }: FormatProps) {
  const [first, ...rest] = story.body;
  const others = story.tv.ticker.slice(0, 3);
  return (
    <article className={styles.broadsheet} aria-label={`Capa do jornal ${story.paper.name}`}>
      <header className={styles.masthead}>
        <p className={styles.mastheadMeta}>
          <span>{story.dateline}</span>
          <span>{story.paper.price}</span>
        </p>
        <h2 className={styles.paperName}>{story.paper.name}</h2>
        <p className={styles.mastheadMeta}>
          <span>{story.paper.tagline}</span>
          {story.paper.foreign && <span className={styles.translated}>Tradução livre</span>}
        </p>
      </header>

      <p className={styles.kicker}>{story.kicker}</p>
      <h3 className={styles.headline}>{story.title}</h3>
      <p className={styles.deck}>{story.subtitle}</p>

      <div className={styles.columns}>
        <figure className={styles.photo}>
          <div className={styles.photoFrame}>{portrait}</div>
          <figcaption>
            {story.seed.player.name}, camisa {story.seed.player.number}
            {story.scoreline ? ` · ${story.scoreline.left.name} ${story.scoreline.leftGoals} × ${story.scoreline.rightGoals} ${story.scoreline.right.name}` : ""}
          </figcaption>
        </figure>

        <div className={styles.text}>
          <p className={styles.lead}>{story.lead}</p>
          {first && <p>{first}</p>}
          <blockquote className={styles.pull}>
            <p>{story.quote}</p>
            <cite>{story.seed.player.name}</cite>
          </blockquote>
          {rest.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {story.voices.map((voice) => (
            <p key={voice.who} className={styles.voice}><b>{voice.who}:</b> “{voice.text}”</p>
          ))}
        </div>

        <aside className={styles.sidebar}>
          <ScoreBug story={story} crest={crest} opponentCrest={opponentCrest} className={styles.paperScore} />
          <h4>Os números</h4>
          <StatGrid story={story} className={styles.paperStats} />
          <div className={styles.poll}>
            <h4>Enquete do leitor</h4>
            <p>{story.poll.question}</p>
            <div className={shared.pollBar} style={{ "--share": `${story.poll.yesShare}%` } as CSSProperties}>
              <span>{story.poll.yes} {story.poll.yesShare}%</span>
              <span>{story.poll.no} {100 - story.poll.yesShare}%</span>
            </div>
          </div>
        </aside>
      </div>

      {others.length > 0 && (
        <footer className={styles.alsoIn}>
          <h4>Também nesta edição</h4>
          <ul>{others.map((line) => <li key={line}>{line}</li>)}</ul>
        </footer>
      )}
    </article>
  );
}
