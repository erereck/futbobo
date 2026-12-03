import type { CSSProperties } from "react";
import styles from "../screens.module.css";
import type { FormatProps } from "./shared";
import { ScoreBug } from "./shared";

const BARS = 18;

/** A narração do rádio: o aparelho na mesa, o grito e o resto da transmissão. */
export function RadioCall({ story, crest, opponentCrest }: FormatProps) {
  const { radio } = story;
  const [beforeCall, ...afterCall] = radio.lines;
  return (
    <div className={styles.radioLayout}>
      <article className={styles.radio} aria-label={`${radio.station} ${radio.frequency}`}>
        <div className={styles.radioGrille} aria-hidden="true">
          <div className={styles.radioBars}>
            {Array.from({ length: BARS }, (_, bar) => <i key={bar} style={{ "--bar": bar } as CSSProperties} />)}
          </div>
        </div>
        <div className={styles.radioFace}>
          <p className={styles.radioOnAir}><span aria-hidden="true" />No ar</p>
          <div className={styles.radioDial} aria-hidden="true">
            <span>530</span><span>700</span><span>900</span><span>1090</span><span>1300</span><span>1600</span>
            <i />
          </div>
          <p className={styles.radioStation}>{radio.station} <b>{radio.frequency}</b></p>
          <p className={styles.radioSlogan}>{radio.slogan}</p>
        </div>
      </article>

      <section className={styles.radioTranscript} aria-label="Transcrição da transmissão">
        <ScoreBug story={story} crest={crest} opponentCrest={opponentCrest} className={styles.radioScore} />
        {beforeCall && <p className={styles.radioLine}><b>{radio.narrator}:</b> {beforeCall}</p>}
        <p className={styles.radioCall}>
          {radio.call.map((line) => <span key={line}>{line}</span>)}
        </p>
        {afterCall.map((line) => <p key={line} className={styles.radioLine}><b>{radio.narrator}:</b> {line}</p>)}
        <p className={styles.radioLine}><b>{radio.commentator}:</b> {story.takes.analysis}</p>
        <p className={styles.radioLine}><b>{radio.reporter}, à beira do gramado:</b> {story.seed.player.name} falou com a nossa reportagem: “{story.quote}”</p>
        <p className={styles.radioHeadline}>{story.kicker} · {story.title}</p>
      </section>
    </div>
  );
}
