import type { CSSProperties } from "react";
import styles from "../screens.module.css";
import type { FormatProps } from "./shared";
import { formatCount } from "./shared";

const APP_TONE: Record<string, number> = { Mensagens: 0, Gramagram: 1, "Placar Ao Vivo": 2, Notícias: 3, "E-mail": 4 };

/** O celular dele explodindo de notificações na manhã seguinte. */
export function PhoneBuzz({ story, bigPortrait }: FormatProps) {
  const { phone } = story;
  const pending = 300 + Math.round(story.reels.comments / 3);
  return (
    <div className={styles.phoneLayout}>
      <article className={styles.lockPhone} aria-label="Tela do celular">
        <div className={styles.lockWallpaper} aria-hidden="true">{bigPortrait}</div>
        <div className={styles.lockClock}>
          <p className={styles.lockDate}>{phone.date}</p>
          <p className={styles.lockTime}>{phone.time}</p>
        </div>
        <ul className={styles.notifications}>
          {phone.notifications.map((item, index) => (
            <li key={`${item.app}-${index}`} style={{ "--n": index } as CSSProperties}>
              <p className={styles.notifApp}>
                <span className={styles.appIcon} data-tone={APP_TONE[item.app] ?? 5} aria-hidden="true">{item.app.slice(0, 1)}</span>
                {item.app}
                <time>{item.ago}</time>
              </p>
              {item.title && <p className={styles.notifTitle}>{item.title}</p>}
              <p className={styles.notifText}>{item.text}</p>
            </li>
          ))}
        </ul>
        <p className={styles.lockMore}>+{formatCount(pending)} notificações</p>
      </article>
      <section className={styles.phoneSide}>
        <p className={styles.phoneKicker}>{story.kicker}</p>
        <h3 className={styles.phoneTitle}>{story.title}</h3>
        <p>{story.lead}</p>
      </section>
    </div>
  );
}
