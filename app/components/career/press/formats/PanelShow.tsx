import type { CSSProperties } from "react";
import styles from "../screens.module.css";
import shared from "../press.module.css";
import type { FormatProps } from "./shared";
import { Initials, ScoreBug, StatGrid, formatCount } from "./shared";
import { hashtag } from "../../../../career/headlines/copy";

/** Mesa redonda de domingo à noite: quatro na bancada, cada um com seu papel, e a enquete. */
export function PanelShow({ story, portrait, crest, opponentCrest }: FormatProps) {
  const { panel } = story;
  const seats = [
    { person: panel.host, text: story.takes.intro, mood: "host" },
    { person: panel.pundits.hype, text: story.takes.hype, mood: "hype" },
    { person: panel.pundits.corneta, text: story.takes.corneta, mood: "corneta" },
    { person: panel.pundits.analysis, text: story.takes.analysis, mood: "analysis" },
  ];
  return (
    <article className={styles.panel} aria-label={`${panel.show}, ${panel.channel}`}>
      <header className={styles.panelHead}>
        <h2 className={styles.panelLogo}><span>{panel.show}</span></h2>
        <p>{panel.channel} · {panel.slot}</p>
      </header>

      <div className={styles.panelScreen}>
        <div className={styles.panelTelao}>
          {portrait}
          <div>
            <p className={styles.panelTopic}>{story.kicker}</p>
            <p className={styles.panelTitle}>{story.title}</p>
          </div>
        </div>
        <ScoreBug story={story} crest={crest} opponentCrest={opponentCrest} className={styles.panelScore} />
        <StatGrid story={story} className={styles.panelStats} />
      </div>

      <ol className={styles.bench}>
        {seats.map((seat, index) => (
          <li key={seat.person.name} data-mood={seat.mood} style={{ "--seat": index } as CSSProperties}>
            <Initials name={seat.person.name} tone={index + 1} className={styles.benchAvatar} />
            <div className={styles.benchBubble}>
              <p className={styles.benchName}>{seat.person.name} <span>{seat.person.role}</span></p>
              <p>{seat.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className={styles.panelPoll} aria-label="Enquete do programa">
        <p className={styles.panelPollLabel}>Enquete ao vivo · {formatCount(story.poll.votes)} votos</p>
        <p className={styles.panelPollQuestion}>{story.poll.question}</p>
        <div className={shared.pollBar} style={{ "--share": `${story.poll.yesShare}%` } as CSSProperties}>
          <span>{story.poll.yes} {story.poll.yesShare}%</span>
          <span>{story.poll.no} {100 - story.poll.yesShare}%</span>
        </div>
        <p className={styles.panelHashtag}>#{hashtag(panel.show)} · #{story.hashtags[0] ?? "Futebol"}</p>
      </section>
    </article>
  );
}
