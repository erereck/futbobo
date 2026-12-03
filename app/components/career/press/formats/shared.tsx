import type { CSSProperties, ReactNode } from "react";
import { compactNumber } from "../../../../career/headlines/copy";
import type { Story } from "../../../../career/headlines/copy";
import styles from "../press.module.css";

export type FormatProps = {
  story: Story;
  /** Figurinha do protagonista (tamanho de foto). */
  portrait: ReactNode;
  /** A mesma figurinha, para capa de revista / vídeo. */
  bigPortrait: ReactNode;
  crest: ReactNode;
  opponentCrest: ReactNode | null;
  reduced: boolean;
};

export const formatCount = compactNumber;

/**
 * Enquete: a barra só mostra a divisão; as duas respostas ficam embaixo, cada uma do seu lado,
 * com a porcentagem grande. Assim o texto nunca atravessa a divisa das cores.
 */
export function PollBar({ poll, className }: { poll: Story["poll"]; className?: string }) {
  const no = 100 - poll.yesShare;
  return (
    <div className={`${styles.pollBlock} ${className ?? ""}`}>
      <div className={styles.pollMeter} style={{ "--share": `${poll.yesShare}%` } as CSSProperties} role="img" aria-label={`${poll.yes}: ${poll.yesShare}%. ${poll.no}: ${no}%.`} />
      <div className={styles.pollLegend} aria-hidden="true">
        <span className={styles.pollYes}><b>{poll.yesShare}%</b>{poll.yes}</span>
        <span className={styles.pollNo}><b>{no}%</b>{poll.no}</span>
      </div>
    </div>
  );
}

/** Placar com os escudos ("FLA 3 × 1 FLU"), do ponto de vista dele. */
export function ScoreBug({ story, crest, opponentCrest, className }: { story: Story; crest: ReactNode; opponentCrest: ReactNode | null; className?: string }) {
  const score = story.scoreline;
  if (!score) return null;
  return (
    <div className={`${styles.scoreBug} ${className ?? ""}`} aria-label={`${score.left.name} ${score.leftGoals} a ${score.rightGoals} ${score.right.name}${score.pens ? `, ${score.pens}` : ""}`}>
      <span className={styles.scoreTeam}>{crest}<b>{score.left.abbr}</b></span>
      <span className={styles.scoreValue}>{score.leftGoals}<i>×</i>{score.rightGoals}</span>
      <span className={styles.scoreTeam}><b>{score.right.abbr}</b>{opponentCrest}</span>
      {(score.pens || score.stage) && <small>{[score.stage, score.competition].filter(Boolean).join(" · ")}{score.pens ? ` · ${score.pens}` : ""}</small>}
    </div>
  );
}

/** Quadro de números da história. */
export function StatGrid({ story, className }: { story: Story; className?: string }) {
  return (
    <dl className={`${styles.statGrid} ${className ?? ""}`}>
      {story.stats.map((stat) => (
        <div key={stat.label}>
          <dt>{stat.label}</dt>
          <dd>{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Iniciais num círculo (avatar sem foto). */
export function Initials({ name, tone, className }: { name: string; tone: number; className?: string }) {
  const letters = name.replace(/[^\p{L}\s]/gu, "").split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toLocaleUpperCase("pt-BR");
  return <span className={`${styles.initials} ${className ?? ""}`} data-tone={tone % 6} aria-hidden="true">{letters || "?"}</span>;
}

/** Tom estável a partir de um texto (cor do nome no grupo, avatar). */
export function toneOf(text: string) {
  let value = 0;
  for (let index = 0; index < text.length; index += 1) value = (value * 31 + text.charCodeAt(index)) >>> 0;
  return value % 6;
}
