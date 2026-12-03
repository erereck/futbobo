"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, ComponentType } from "react";
import { countryById } from "../../../game-data";
import type { PlayerAppearance } from "../../../player-appearance";
import { clubById } from "../../../career/shared";
import type { HeadlineFormat, HeadlineSeed } from "../../../career/headlines/model";
import { loadStories } from "../../../career/headlines/copy";
import type { Story, StoryExtras } from "../../../career/headlines/copy";
import { ClubBadge, NationBadge } from "../CareerPrimitives";
import { StickerBust } from "../album/primitives";
import { clubInks } from "../album/inks";
import album from "../album/album.module.css";
import styles from "./press.module.css";
import type { FormatProps } from "./formats/shared";
import { Newspaper } from "./formats/Newspaper";
import { Tabloid } from "./formats/Tabloid";
import { Magazine } from "./formats/Magazine";
import { Reels } from "./formats/Reels";
import { TvBroadcast } from "./formats/TvBroadcast";
import { PanelShow } from "./formats/PanelShow";
import { RadioCall } from "./formats/RadioCall";
import { PhoneBuzz } from "./formats/PhoneBuzz";
import { FanChat } from "./formats/FanChat";

export type PressClippingDraft = { seed: HeadlineSeed; kicker: string; title: string };

export type PressEditionProps = {
  seeds: HeadlineSeed[];
  appearance: PlayerAppearance | null;
  extras?: StoryExtras;
  /** "season": a edição que sai no fim da temporada. "archive": reabrindo um recorte. */
  mode?: "season" | "archive";
  onFinish: (read: PressClippingDraft[]) => void;
};

const FORMATS: Record<HeadlineFormat, ComponentType<FormatProps>> = {
  newspaper: Newspaper,
  tabloid: Tabloid,
  magazine: Magazine,
  reels: Reels,
  tv: TvBroadcast,
  panel: PanelShow,
  radio: RadioCall,
  phone: PhoneBuzz,
  chat: FanChat,
};

const FORMAT_LABEL: Record<HeadlineFormat, string> = {
  newspaper: "Jornal",
  tabloid: "Jornal popular",
  magazine: "Revista",
  reels: "Vídeo",
  tv: "Plantão",
  panel: "Mesa redonda",
  radio: "Rádio",
  phone: "Celular",
  chat: "Grupo da torcida",
};

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia?.(REDUCED_MOTION);
  query?.addEventListener?.("change", onChange);
  return () => query?.removeEventListener?.("change", onChange);
}
const readReducedMotion = () => Boolean(window.matchMedia?.(REDUCED_MOTION).matches);
const serverReducedMotion = () => false;

/** Retrato do protagonista: a figurinha dele ou, sem visual, a camisa com o número. */
function Portrait({ appearance, primary, secondary, number, className }: { appearance: PlayerAppearance | null; primary: string; secondary: string; number: number; className?: string }) {
  if (appearance) return <StickerBust appearance={appearance} primary={primary} secondary={secondary} number={number} className={className} />;
  return (
    <span className={`${styles.shirtPortrait} ${className ?? ""}`} style={{ "--shirt": primary, "--shirt-2": secondary } as CSSProperties} aria-hidden="true">
      <b>{number}</b>
    </span>
  );
}

export default function PressEdition({ seeds, appearance, extras, mode = "season", onFinish }: PressEditionProps) {
  const [stories, setStories] = useState<Story[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0);
  const reduced = useSyncExternalStore(subscribeReducedMotion, readReducedMotion, serverReducedMotion);
  const nextRef = useRef<HTMLButtonElement>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    let alive = true;
    loadStories(seeds, extras)
      .then((loaded) => { if (alive) setStories(loaded); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [seeds, extras]);

  const finish = useCallback((upTo: number) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const read = (stories ?? []).slice(0, upTo + 1).map((story) => ({ seed: story.seed, kicker: story.kicker, title: story.title }));
    // Pular não esconde o resto da edição: tudo que saiu vai para o arquivo de recortes.
    const all = (stories ?? []).map((story) => ({ seed: story.seed, kicker: story.kicker, title: story.title }));
    onFinish(mode === "season" ? all : read);
  }, [mode, onFinish, stories]);

  const total = stories?.length ?? seeds.length;
  const isLast = index >= total - 1;
  const next = useCallback(() => {
    if (!stories) return;
    if (isLast) finish(index);
    else setIndex((value) => value + 1);
  }, [finish, index, isLast, stories]);
  const previous = useCallback(() => setIndex((value) => Math.max(0, value - 1)), []);

  useEffect(() => {
    nextRef.current?.focus({ preventScroll: true });
  }, [index, stories]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowRight") { event.preventDefault(); next(); }
      else if (event.key === "ArrowLeft") { event.preventDefault(); previous(); }
      else if (event.key === "Escape") { event.preventDefault(); finish(total - 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish, next, previous, total]);

  // Sem rolar a página de trás enquanto a edição está aberta.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  const story = stories?.[index] ?? null;
  const visual = useMemo(() => {
    if (!story) return null;
    const seed = story.seed;
    const national = story.scoreline?.left.type === "country" || seed.opponentType === "country";
    const club = seed.clubId ? clubById(seed.clubId) : null;
    const country = countryById(seed.countryId);
    const primary = national || !club ? country.primary : club.primary;
    const secondary = national || !club ? country.secondary : club.secondary;
    const opponent = seed.opponentId
      ? seed.opponentType === "country"
        ? <NationBadge country={countryById(seed.opponentId)} size="md" />
        : <ClubBadge club={clubById(seed.opponentId)} size="md" />
      : null;
    return {
      inks: { ...clubInks(primary, secondary), "--team": primary, "--team-2": secondary } as CSSProperties,
      crest: national || !club ? <NationBadge country={country} size="md" /> : <ClubBadge club={club} size="md" />,
      opponentCrest: opponent,
      portrait: <Portrait appearance={appearance} primary={primary} secondary={secondary} number={seed.player.number} className={styles.portraitCanvas} />,
      bigPortrait: <Portrait appearance={appearance} primary={primary} secondary={secondary} number={seed.player.number} className={styles.portraitCanvasLarge} />,
    };
  }, [appearance, story]);

  const Format = story ? FORMATS[story.format] : null;
  const labelId = "press-edition-title";

  return (
    <div className={`${album.tokens} ${styles.overlay}`} role="dialog" aria-modal="true" aria-labelledby={labelId} data-reduced={reduced ? "true" : undefined}>
      <header className={styles.topbar}>
        <p className={styles.edition} id={labelId}>
          <strong>{mode === "season" ? "A temporada nas manchetes" : "Arquivo de recortes"}</strong>
          {story && <span>{FORMAT_LABEL[story.format]} · {story.seed.season}</span>}
        </p>
        {total > 1 && (
          <ol className={styles.progress} aria-label={`Notícia ${index + 1} de ${total}`}>
            {Array.from({ length: total }, (_, dot) => (
              <li key={dot} className={dot === index ? styles.progressOn : dot < index ? styles.progressDone : undefined} />
            ))}
          </ol>
        )}
        <button type="button" className={styles.skip} onClick={() => finish(total - 1)}>
          {mode === "season" ? "Pular" : "Fechar"}
        </button>
      </header>

      <main className={styles.stage}>
        {!stories && !failed && (
          <div className={styles.loading} role="status">
            <span className={styles.press} aria-hidden="true" />
            <p>Rodando a rotativa…</p>
          </div>
        )}
        {failed && (
          <div className={styles.loading} role="status">
            <p>As manchetes não chegaram desta vez. Elas ficam para a próxima edição.</p>
          </div>
        )}
        {story && Format && visual && (
          <div key={story.seed.id} className={styles.storyFrame} style={visual.inks} data-format={story.format}>
            <Format
              story={story}
              portrait={visual.portrait}
              bigPortrait={visual.bigPortrait}
              crest={visual.crest}
              opponentCrest={visual.opponentCrest}
              reduced={reduced}
            />
          </div>
        )}
      </main>

      <footer className={styles.dock}>
        {index > 0 && (
          <button type="button" className={styles.back} onClick={previous}>Anterior</button>
        )}
        <button
          ref={nextRef}
          type="button"
          className={styles.next}
          onClick={failed ? () => finish(total - 1) : next}
          disabled={!stories && !failed}
        >
          {failed || isLast ? (mode === "season" ? "Ver resumo da temporada" : "Fechar recorte") : "Próxima notícia"}
        </button>
      </footer>
    </div>
  );
}
