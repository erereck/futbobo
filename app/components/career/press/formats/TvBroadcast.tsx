import styles from "../screens.module.css";
import type { FormatProps } from "./shared";
import { ScoreBug } from "./shared";

/** Plantão do telejornal: a vinheta, o âncora, o letreiro e o rodapé correndo. */
export function TvBroadcast({ story, portrait, crest, opponentCrest }: FormatProps) {
  const scandal = story.tone === "scandal" || story.tone === "drama";
  const ticker = [...story.tv.ticker, ...story.tv.ticker];
  return (
    <div className={styles.tvLayout}>
      <article className={styles.tvSet} aria-label={`${story.tv.show}, ${story.tv.channel}`} data-urgent={scandal ? "true" : undefined}>
        <div className={styles.tvScreen}>
          <div className={styles.tvPlantao} aria-hidden="true">
            <span>{scandal ? "Urgente" : "Plantão"}</span>
          </div>
          <div className={styles.tvStudio}>
            <div className={styles.tvInset}>
              {portrait}
              <span className={styles.tvInsetLabel}>Imagens: {story.seed.season}</span>
            </div>
            <ScoreBug story={story} crest={crest} opponentCrest={opponentCrest} className={styles.tvScore} />
          </div>
          <span className={styles.tvLive}>Ao vivo</span>
          <span className={styles.tvLogo}>{story.tv.logo}</span>
          <div className={styles.tvLowerThird}>
            <p className={styles.tvKicker}>{story.kicker}</p>
            <p className={styles.tvBanner}>{story.title}</p>
          </div>
          <div className={styles.tvTicker} aria-hidden="true">
            <span className={styles.tvTickerLabel}>{story.tv.show}</span>
            <div className={styles.tvTickerTrack}>
              <p>{ticker.map((line, index) => <span key={`${line}-${index}`}>{line}</span>)}</p>
            </div>
          </div>
        </div>
        <span className={styles.tvStand} aria-hidden="true" />
      </article>

      <section className={styles.tvTranscript} aria-label="O que foi dito">
        <p className={styles.tvSpeaker}><b>{story.tv.anchor}</b>, apresentação</p>
        {story.tv.lines.map((line) => <p key={line}>{line}</p>)}
        <p className={styles.tvSpeaker}><b>{story.tv.reporter}</b>, reportagem</p>
        <p>{story.lead}</p>
        <p className={styles.tvSpeaker}><b>{story.seed.player.name}</b>, em entrevista</p>
        <p>“{story.quote}”</p>
      </section>
    </div>
  );
}
