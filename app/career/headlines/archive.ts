import type { GameState } from "../model";
import { HEADLINE_FORMATS, PRESS_ARCHIVE_LIMIT } from "./model";
import type { HeadlineSeed, PressClipping } from "./model";

/** Valida o arquivo de recortes vindo do save (lixo é descartado, nunca quebra o carregamento). */
export function normalizeHeadlineArchive(value: unknown): PressClipping[] {
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is PressClipping => Boolean(
    entry &&
    typeof entry === "object" &&
    typeof (entry as PressClipping).id === "string" &&
    typeof (entry as PressClipping).season === "number" &&
    typeof (entry as PressClipping).kind === "string" &&
    typeof (entry as PressClipping).title === "string" &&
    HEADLINE_FORMATS.includes((entry as PressClipping).format) &&
    (entry as PressClipping).seed &&
    typeof (entry as PressClipping).seed === "object" &&
    Array.isArray((entry as PressClipping).seed.matches),
  )).slice(-PRESS_ARCHIVE_LIMIT);
}

/**
 * Fecha a edição da temporada: guarda as capas lidas (sem duplicar se a mesma
 * temporada for lida de novo) e marca a temporada como lida.
 */
export function archiveSeasonHeadlines(
  state: GameState,
  season: number,
  clippings: Array<{ seed: HeadlineSeed; kicker: string; title: string }>,
): GameState {
  const current = state.headlineArchive ?? [];
  const fresh: PressClipping[] = clippings
    .filter(({ seed }) => !current.some((clipping) => clipping.id === seed.id))
    .map(({ seed, kicker, title }) => ({ id: seed.id, season: seed.season, kind: seed.kind, format: seed.format, kicker, title, seed }));
  return {
    ...state,
    headlineArchive: [...current, ...fresh].slice(-PRESS_ARCHIVE_LIMIT),
    headlinesSeenSeason: Math.max(state.headlinesSeenSeason ?? 0, season),
    newsFeed: fresh.length
      ? [...fresh.map((clipping) => `${clipping.season}: ${clipping.title}`), ...state.newsFeed].slice(0, 16)
      : state.newsFeed,
  };
}
