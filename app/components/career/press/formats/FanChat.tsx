import type { CSSProperties } from "react";
import styles from "../screens.module.css";
import type { FormatProps } from "./shared";
import { toneOf } from "./shared";

/** O grupo da torcida no celular de um torcedor: links, áudios, figurinhas e muita opinião. */
export function FanChat({ story }: FormatProps) {
  const { chat } = story;
  return (
    <div className={styles.chatLayout}>
      <article className={styles.chatPhone} aria-label={`Grupo ${chat.group}`}>
        <header className={styles.chatHead}>
          <span className={styles.chatAvatar} aria-hidden="true">{chat.group.replace(/[^\p{L}\d]/gu, "").slice(0, 2).toLocaleUpperCase("pt-BR")}</span>
          <div>
            <p className={styles.chatName}>{chat.group}</p>
            <p className={styles.chatMembers}>{chat.members} participantes</p>
          </div>
        </header>
        <ol className={styles.chatLog}>
          <li className={styles.chatDay}><span>Hoje</span></li>
          {chat.messages.map((message, index) => (
            <li key={`${message.who}-${index}`} className={styles.chatMessage} style={{ "--m": index } as CSSProperties}>
              <p className={styles.chatWho} data-tone={toneOf(message.who)}>{message.who}</p>
              {message.kind === "link" ? (
                <div className={styles.chatLink}>
                  <p className={styles.chatLinkSource}>{story.paper.name}</p>
                  <p className={styles.chatLinkTitle}>{story.title}</p>
                  <p className={styles.chatLinkDeck}>{story.subtitle}</p>
                </div>
              ) : message.kind === "audio" ? (
                <p className={styles.chatAudio} aria-label={`Áudio de ${message.seconds} segundos`}>
                  <span className={styles.chatPlay} aria-hidden="true" />
                  <span className={styles.chatWave} aria-hidden="true">{Array.from({ length: 22 }, (_, bar) => <i key={bar} style={{ "--h": `${30 + ((bar * 37) % 70)}%` } as CSSProperties} />)}</span>
                  <span>0:{String(message.seconds ?? 12).padStart(2, "0")}</span>
                </p>
              ) : (
                <p className={styles.chatText}>{message.text}</p>
              )}
              <time>{message.time}</time>
            </li>
          ))}
          <li className={styles.chatTyping} aria-label="Alguém está digitando"><span /><span /><span /></li>
        </ol>
      </article>
      <section className={styles.chatSide}>
        <p className={styles.phoneKicker}>{story.kicker}</p>
        <h3 className={styles.phoneTitle}>{story.title}</h3>
        <p>{story.subtitle}</p>
      </section>
    </div>
  );
}
