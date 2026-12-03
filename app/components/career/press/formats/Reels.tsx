import styles from "../screens.module.css";
import type { FormatProps } from "./shared";
import { Initials, ScoreBug, formatCount, toneOf } from "./shared";

/** Vídeo vertical das redes: o lance no telefone e os comentários ao lado. */
export function Reels({ story, bigPortrait, crest, opponentCrest }: FormatProps) {
  const caption = `${story.title} ${story.hashtags.map((tag) => `#${tag}`).join(" ")}`;
  return (
    <div className={styles.reelsLayout}>
      <article className={styles.reelPhone} aria-label={`Vídeo de @${story.reels.handle}`}>
        <div className={styles.reelVideo}>
          <div className={styles.reelPortrait}>{bigPortrait}</div>
          <p className={styles.reelOverlayTop}>{story.kicker}</p>
          <p className={styles.reelOverlay}>{story.shout}</p>
          <ScoreBug story={story} crest={crest} opponentCrest={opponentCrest} className={styles.reelScore} />
          <span className={styles.reelProgress} aria-hidden="true"><i /></span>
        </div>
        <ul className={styles.reelActions} aria-label="Reações">
          <li><span className={styles.reelIcon} data-icon="like" aria-hidden="true" />{formatCount(story.reels.likes)}</li>
          <li><span className={styles.reelIcon} data-icon="comment" aria-hidden="true" />{formatCount(story.reels.comments)}</li>
          <li><span className={styles.reelIcon} data-icon="share" aria-hidden="true" />{formatCount(story.reels.shares)}</li>
        </ul>
        <div className={styles.reelCaption}>
          <p className={styles.reelHandle}><Initials name={story.reels.handle} tone={toneOf(story.reels.handle)} /> @{story.reels.handle} <span>Seguir</span></p>
          <p className={styles.reelText}>{caption}</p>
          <p className={styles.reelAudio}><span aria-hidden="true" />{story.reels.audio}</p>
        </div>
        <p className={styles.reelViews}>{formatCount(story.reels.views)} visualizações</p>
      </article>

      <section className={styles.comments} aria-label="Comentários">
        <h3>{formatCount(story.reels.comments)} comentários</h3>
        <ul>
          {story.fans.map((fan) => (
            <li key={fan.handle + fan.text} data-side={fan.side}>
              <Initials name={fan.handle} tone={toneOf(fan.handle)} />
              <div>
                <p className={styles.commentHandle}>@{fan.handle}</p>
                <p>{fan.text}</p>
              </div>
              <span className={styles.commentLikes}>{formatCount(fan.likes)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
