import { CLUBS, POSITIONS } from "../../game-data";
import type { PositionKey } from "../../game-data";
import type { GameState, SeasonRecord, SeasonResult } from "../model";
import { clubById } from "../shared";
import { seasonAverageRating } from "../performance";
import { derbyBetween, derbyRivalIds, nationalDerby } from "./derbies";
import { buildSeasonLedger, formerClubIdsBefore, isMajorNationalTournament, playedMatch, roll } from "./ledger";
import type { LedgerMeeting, SeasonLedger } from "./ledger";
import type { HeadlineFormat, HeadlineKind, HeadlineSeed, HeadlineTone, KeyMatch, PressClipping } from "./model";

/**
 * Quais histórias da temporada merecem capa. Cada regra olha só para fatos do save
 * (e para os jogos derivados do `ledger`) e devolve uma candidata com prioridade.
 * Fica uma por família (não sai "hat-trick na final" e "artilheiro das finais" juntos)
 * e no máximo três por temporada, as maiores primeiro.
 */

type Draft = {
  kind: HeadlineKind;
  family: string;
  priority: number;
  opponentId?: string;
  opponentType?: "club" | "country";
  parentClubId?: string;
  competition?: string;
  derby?: { name: string; intensity: number };
  matches?: KeyMatch[];
  n?: Record<string, number>;
  t?: Record<string, string>;
  /** Clube da história, quando não é o da temporada (raro). */
  clubId?: string;
};

export const KIND_TONE: Record<HeadlineKind, HeadlineTone> = {
  "finals-hero": "glory",
  "final-hat-trick": "glory",
  "final-penalty-hero": "glory",
  "final-heartbreak": "drama",
  "extra-time-winner": "glory",
  "final-assist-king": "glory",
  treble: "glory",
  double: "glory",
  "continental-glory": "glory",
  "club-world-champion": "glory",
  "first-title": "emotion",
  "promotion-hero": "emotion",
  "underdog-title": "glory",
  "homecoming-title": "emotion",
  "world-cup-decisive": "glory",
  "world-cup-champion": "glory",
  "world-cup-flop": "corneta",
  "national-major-hero": "glory",
  "vs-homeland": "drama",
  "national-derby": "rivalry",
  "lei-do-ex": "rivalry",
  "academy-revenge": "drama",
  "betrayal-goal": "scandal",
  "loan-rival-strike": "rivalry",
  "loan-vs-parent": "drama",
  "loan-star": "emotion",
  "derby-thrash": "rivalry",
  "derby-hat-trick": "rivalry",
  "derby-final": "rivalry",
  "derby-ghost": "corneta",
  "personal-rival-duel": "rivalry",
  "season-record": "glory",
  "career-milestone": "glory",
  "ballon-dor": "glory",
  "golden-shoe": "glory",
  "young-phenom": "emotion",
  ageless: "emotion",
  "keeper-wall": "glory",
  "keeper-goal": "glory",
  "defender-scorer": "glory",
  "assist-king": "glory",
  "injury-comeback": "emotion",
  "serious-injury": "drama",
  "flop-signing": "corneta",
  "record-signing": "glory",
  viral: "emotion",
  "scandal-ban": "scandal",
  retirement: "emotion",
};

/** Formatos possíveis de cada história, com peso. */
export const KIND_FORMATS: Record<HeadlineKind, Partial<Record<HeadlineFormat, number>>> = {
  "finals-hero": { newspaper: 3, reels: 2, radio: 2, panel: 1 },
  "final-hat-trick": { reels: 3, newspaper: 2, radio: 2 },
  "final-penalty-hero": { tv: 2, reels: 2, radio: 2 },
  "final-heartbreak": { newspaper: 2, panel: 2, chat: 1 },
  "extra-time-winner": { radio: 3, reels: 1, tv: 1 },
  "final-assist-king": { newspaper: 2, reels: 1, radio: 1 },
  treble: { magazine: 3, newspaper: 2, tv: 1 },
  double: { newspaper: 2, chat: 1, reels: 1 },
  "continental-glory": { newspaper: 3, tv: 2, reels: 1, radio: 1 },
  "club-world-champion": { newspaper: 2, tv: 2, magazine: 1 },
  "first-title": { chat: 2, phone: 1, newspaper: 1, reels: 1 },
  "promotion-hero": { chat: 2, newspaper: 2, radio: 1 },
  "underdog-title": { newspaper: 2, chat: 1, panel: 1, tabloid: 1, radio: 1 },
  "homecoming-title": { newspaper: 2, chat: 1, reels: 1 },
  "world-cup-decisive": { panel: 3, tv: 2, reels: 1 },
  "world-cup-champion": { newspaper: 3, tv: 2, radio: 1 },
  "world-cup-flop": { panel: 3, tabloid: 1 },
  "national-major-hero": { newspaper: 2, tv: 2, phone: 1 },
  "vs-homeland": { newspaper: 2, panel: 1, reels: 1 },
  "national-derby": { reels: 2, tabloid: 1, chat: 1, radio: 1 },
  "lei-do-ex": { newspaper: 2, reels: 2, chat: 1, panel: 1, tabloid: 1, radio: 1 },
  "academy-revenge": { newspaper: 2, panel: 1, chat: 1 },
  "betrayal-goal": { tabloid: 3, chat: 1, panel: 1 },
  "loan-rival-strike": { chat: 3, reels: 2, newspaper: 1, radio: 1 },
  "loan-vs-parent": { newspaper: 2, panel: 2, tabloid: 1 },
  "loan-star": { panel: 3, chat: 1, phone: 1 },
  "derby-thrash": { tabloid: 3, reels: 2, chat: 2, radio: 1 },
  "derby-hat-trick": { reels: 2, tabloid: 2, radio: 1 },
  "derby-final": { newspaper: 2, tabloid: 1, tv: 1, reels: 1, radio: 1 },
  "derby-ghost": { panel: 2, chat: 2 },
  "personal-rival-duel": { panel: 2, reels: 1, newspaper: 1 },
  "season-record": { magazine: 2, newspaper: 1, tv: 1 },
  "career-milestone": { magazine: 2, reels: 1, tv: 1 },
  "ballon-dor": { magazine: 4, phone: 1 },
  "golden-shoe": { magazine: 1, newspaper: 1, reels: 1 },
  "young-phenom": { magazine: 2, reels: 2, panel: 1 },
  ageless: { newspaper: 1, reels: 2, panel: 1 },
  "keeper-wall": { newspaper: 1, reels: 1, radio: 1 },
  "keeper-goal": { reels: 3, tv: 1, radio: 1 },
  "defender-scorer": { newspaper: 1, reels: 1 },
  "assist-king": { newspaper: 1, reels: 1, panel: 1 },
  "injury-comeback": { newspaper: 2, tv: 1, reels: 1 },
  "serious-injury": { tv: 3, phone: 1 },
  "flop-signing": { panel: 3, tabloid: 1 },
  "record-signing": { newspaper: 1, panel: 1, tv: 1 },
  viral: { phone: 4 },
  "scandal-ban": { tv: 3, tabloid: 2 },
  retirement: { newspaper: 4 },
};

const CONTINENTAL_IDS = new Set(["libertadores", "sudamericana", "championsLeague", "europaLeague", "conferenceLeague", "concacafChampions", "afcChampions", "cafChampions"]);
/** Nota da temporada para a manchete de taça (a mediana das carreiras fica perto de 7,8). */
const SOLID_RATING = 6.8;
const BIG_RATING = 7.4;
const GOAL_MILESTONES = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
const CLEAN_SHEET_MILESTONES = [100, 200, 300, 400];
/** Quantas histórias a edição da temporada traz, no máximo. */
export const MAX_HEADLINES_PER_SEASON = 2;
/** Piso de relevância: abaixo disso a temporada passa sem capa. */
export const MIN_HEADLINE_SCORE = 46;
/** Quanto cada vez anterior na carreira tira da história (o padrão vale para os tipos fora da lista). */
const DEFAULT_REPEAT_DECAY = 5;

/** Histórias que cansam quando se repetem: cada vez anterior na carreira tira esses pontos. */
const REPEAT_DECAY: Partial<Record<HeadlineKind, number>> = {
  // Craque de 92+ ganha isso quase todo ano: a terceira vez já não é capa.
  ageless: 9,
  "keeper-wall": 9,
  "assist-king": 8,
  "derby-thrash": 11,
  "derby-hat-trick": 7,
  "golden-shoe": 10,
  "ballon-dor": 7,
  viral: 12,
  "record-signing": 10,
  "flop-signing": 8,
  "underdog-title": 6,
  "lei-do-ex": 6,
  "academy-revenge": 5,
  "young-phenom": 7,
  "defender-scorer": 7,
  "season-record": 6,
  "serious-injury": 5,
  "derby-ghost": 12,
  "loan-star": 6,
  "final-assist-king": 6,
  "keeper-goal": 6,
  // Marcos diferentes (100, 200 gols...) são notícias diferentes.
  "career-milestone": 2,
  // Raras demais para cansar.
  "world-cup-champion": 2,
  "club-world-champion": 3,
  treble: 3,
  "scandal-ban": 2,
  retirement: 0,
};

const sum = (matches: KeyMatch[], key: "playerGoals" | "playerAssists") => matches.reduce((total, match) => total + match[key], 0);
const margin = (match: KeyMatch) => match.goalsFor - match.goalsAgainst;
const zoneOf = (position: PositionKey) => POSITIONS.find((item) => item.key === position)?.zone ?? "meio";
const bestBy = (matches: KeyMatch[], score: (match: KeyMatch) => number) => [...matches].sort((a, b) => score(b) - score(a))[0];
/** A partida que mais ajuda a história vem primeiro (é a que os textos citam). */
const bestFirst = (matches: KeyMatch[]) => [...matches].sort((a, b) => b.playerGoals - a.playerGoals || Number(b.won) - Number(a.won) || b.playerAssists - a.playerAssists);
const isFinal = (match: KeyMatch) => match.stage === "Final";

/** O registro da temporada: o `lastResult` (que tem os ajustes do botão) quando é a mesma. */
export function seasonRecordFor(state: GameState, season: number): SeasonRecord | SeasonResult | null {
  if (state.lastResult?.season === season) return state.lastResult;
  return state.history.find((record) => record.season === season) ?? null;
}

function previousTitles(state: GameState, season: number) {
  const club = state.history.some((record) => record.season < season && record.competitions.some((competition) => competition.champion));
  const national = state.nationalHistory.some((record) => record.season < season && record.champion);
  return club || national;
}

function meetingMatches(meetings: LedgerMeeting[], tag: LedgerMeeting["tags"][number]) {
  return meetings.filter((meeting) => meeting.tags.includes(tag));
}

/** Todas as candidatas da temporada, antes do corte (exportada para os testes montarem cenários). */
export function evaluate(state: GameState, record: SeasonRecord | SeasonResult, ledger: SeasonLedger): Draft[] {
  const drafts: Draft[] = [];
  const season = record.season;
  const club = ledger.club;
  const keeper = record.position === "GOL";
  const zone = zoneOf(record.position);
  const rating = record.averageRating ?? seasonAverageRating(record.performanceScore ?? 60, state.seed, season);
  const decisions = ledger.decisions.filter(playedMatch);
  const clubDecisions = decisions.filter((match) => match.opponentType === "club");
  const nationalDecisions = decisions.filter((match) => match.opponentType === "country");
  const titles = record.competitions.filter((competition) => competition.champion);
  const nationalTitle = ledger.nationalRecord?.champion ? ledger.nationalRecord : null;
  const titleCount = titles.length + (nationalTitle ? 1 : 0);
  // Taça não basta: a manchete trata o jogador como peça do título, então ele precisa ter jogado
  // uma temporada de verdade (titular ou rodando, nota sólida) e, nas taças grandes, ter decidido.
  const regular = record.appearances >= 15 && record.squadRole !== "reserva" && record.squadRole !== "promessa";
  const solidSeason = regular && rating >= SOLID_RATING;
  const bigSeason = regular && rating >= BIG_RATING;
  // Título só pela seleção: o que conta é ter jogado o torneio, não a temporada do clube.
  const nationalTitlePlayed = (ledger.nationalRecord?.tournamentStats?.appearances ?? 0) >= 3;
  const decisiveIn = (match: KeyMatch | undefined) => Boolean(match && match.won && playedMatch(match)
    && (match.playerGoals + match.playerAssists >= 1 || (keeper && (match.goalsAgainst === 0 || match.decision === "penalties"))));

  // ───────────── decisões ─────────────
  const decisionGoals = sum(decisions, "playerGoals");
  const decisionAssists = sum(decisions, "playerAssists");
  if (decisionGoals >= 4) {
    const top = [...decisions].sort((a, b) => b.playerGoals - a.playerGoals || Number(b.won) - Number(a.won)).slice(0, 3);
    drafts.push({
      kind: "finals-hero", family: "decisions", priority: 82 + Math.min(10, (decisionGoals - 4) * 3),
      matches: top, competition: top[0].competition, opponentId: top[0].opponentId, opponentType: top[0].opponentType,
      n: { decisionGoals, decisionAssists, decisions: decisions.length, decisionWins: decisions.filter((match) => match.won).length },
    });
  }
  const hatTrick = bestBy(decisions.filter((match) => match.playerGoals >= 3 && match.won), (match) => match.playerGoals * 10 + Number(isFinal(match)));
  if (hatTrick) {
    drafts.push({
      kind: "final-hat-trick", family: "decisions", priority: 80 + (isFinal(hatTrick) ? 4 : 0) + (hatTrick.playerGoals - 3) * 3,
      matches: [hatTrick], competition: hatTrick.competition, opponentId: hatTrick.opponentId, opponentType: hatTrick.opponentType,
      n: { matchGoals: hatTrick.playerGoals },
    });
  }
  const shootout = decisions.find((match) => match.won && match.decision === "penalties" && (keeper || match.playerGoals + match.playerAssists >= 1));
  if (shootout) {
    drafts.push({
      kind: "final-penalty-hero", family: "decisions", priority: keeper ? 72 : 52 + (shootout.playerGoals > 0 ? 6 : 0),
      matches: [shootout], competition: shootout.competition, opponentId: shootout.opponentId, opponentType: shootout.opponentType,
      n: { keeper: keeper ? 1 : 0 },
    });
  }
  const heartbreak = bestBy(decisions.filter((match) => !match.won && match.playerGoals >= 2), (match) => match.playerGoals);
  if (heartbreak) {
    drafts.push({
      kind: "final-heartbreak", family: "decisions", priority: 60 + heartbreak.playerGoals * 2 + (isFinal(heartbreak) ? 3 : 0),
      matches: [heartbreak], competition: heartbreak.competition, opponentId: heartbreak.opponentId, opponentType: heartbreak.opponentType,
      n: { matchGoals: heartbreak.playerGoals },
    });
  }
  const extraTime = decisions.find((match) => match.won && match.decision === "extra-time" && match.playerGoals > 0);
  if (extraTime) {
    drafts.push({
      kind: "extra-time-winner", family: "decisions", priority: 62,
      matches: [extraTime], competition: extraTime.competition, opponentId: extraTime.opponentId, opponentType: extraTime.opponentType,
    });
  }
  const waiter = bestBy(decisions.filter((match) => match.won && match.playerAssists >= 2), (match) => match.playerAssists);
  if (waiter) {
    drafts.push({
      kind: "final-assist-king", family: "decisions", priority: 54 + waiter.playerAssists * 2,
      matches: [waiter], competition: waiter.competition, opponentId: waiter.opponentId, opponentType: waiter.opponentType,
      n: { matchAssists: waiter.playerAssists },
    });
  }

  // ───────────── taças ─────────────
  const continental = titles.find((competition) => CONTINENTAL_IDS.has(competition.id));
  const leagueTitle = titles.find((competition) => competition.id === "domesticLeague");
  const finalFor = (name: string) => clubDecisions.find((match) => match.competition === name && isFinal(match));
  if (titles.length >= 3 && solidSeason) {
    drafts.push({
      kind: "treble", family: "titles", priority: 80 + (continental ? 8 : 0) + (titles.length - 3) * 3,
      competition: (continental ?? leagueTitle ?? titles[0]).name,
      n: { clubTitles: titles.length },
      t: { titleList: titles.map((competition) => competition.name).join(", ") },
    });
  } else if (titles.length === 2 && leagueTitle && solidSeason) {
    const other = titles.find((competition) => competition.id !== "domesticLeague");
    drafts.push({
      kind: "double", family: "titles", priority: continental ? 74 : 64,
      competition: other?.name, n: { clubTitles: 2, continental: continental ? 1 : 0 },
      t: { titleList: titles.map((competition) => competition.name).join(" e "), league: leagueTitle.name },
    });
  }
  const continentalFinal = continental ? finalFor(continental.name) : undefined;
  // Um gol na final com temporada apagada não faz de ninguém o herói da taça.
  if (continental && solidSeason && (bigSeason || decisiveIn(continentalFinal))) {
    const final = continentalFinal;
    drafts.push({
      kind: "continental-glory", family: "titles", priority: 74 + (final && final.playerGoals > 0 ? 6 : 0) + (continental.id === "championsLeague" || continental.id === "libertadores" ? 3 : 0),
      competition: continental.name, matches: final ? [final] : [], opponentId: final?.opponentId, opponentType: final ? "club" : undefined,
    });
  }
  const mundial = titles.find((competition) => competition.id === "mundial");
  const mundialFinal = mundial ? finalFor(mundial.name) : undefined;
  if (mundial && solidSeason && (bigSeason || decisiveIn(mundialFinal))) {
    const final = mundialFinal;
    drafts.push({ kind: "club-world-champion", family: "world-club", priority: 80, competition: mundial.name, matches: final ? [final] : [], opponentId: final?.opponentId, opponentType: final ? "club" : undefined });
  }
  if (titleCount > 0 && !previousTitles(state, season) && (solidSeason || (titles.length === 0 && nationalTitle && nationalTitlePlayed))) {
    drafts.push({ kind: "first-title", family: "titles", priority: 58, competition: (titles[0]?.name ?? nationalTitle?.name) || "", n: { national: titles[0] ? 0 : 1 } });
  }
  if (record.promotion && (record.goals >= 12 || (keeper && record.cleanSheets >= 12) || rating >= 7.3)) {
    drafts.push({ kind: "promotion-hero", family: "titles", priority: 60, t: { promotion: record.promotion, promotedTo: promotedLeagueName(record.promotion) }, n: { playoff: /playoff/i.test(record.promotion) ? 1 : 0 } });
  }
  if (leagueTitle && club) {
    const leagueTop = Math.max(...clubsInLeagueStrength(ledger.leagueId));
    if (club.strength <= leagueTop - 9 && solidSeason) {
      drafts.push({ kind: "underdog-title", family: "titles", priority: 70 + Math.min(8, leagueTop - 9 - club.strength), competition: leagueTitle.name, n: { gap: leagueTop - club.strength } });
    }
  }
  if (club && club.id === state.academyClubId && titleCount > 0 && solidSeason && state.history.some((item) => item.season < season && item.clubId && item.clubId !== club.id)) {
    const away = state.history.filter((item) => item.season < season && item.clubId && item.clubId !== club.id);
    const awayClubs = [...new Set(away.slice().reverse().map((item) => clubById(item.clubId)?.shortName).filter(Boolean))].slice(0, 3) as string[];
    drafts.push({
      kind: "homecoming-title", family: "homecoming", priority: 68, competition: (titles[0]?.name ?? nationalTitle?.name) || "",
      n: { national: titles[0] ? 0 : 1, seasonsAway: away.length },
      t: { awayClubs: awayClubs.length > 1 ? `${awayClubs.slice(0, -1).join(", ")} e ${awayClubs[awayClubs.length - 1]}` : awayClubs[0] ?? "" },
    });
  }

  // ───────────── seleção ─────────────
  const worldCup = ledger.worldCup;
  const wc = worldCup?.tournamentStats;
  if (worldCup && wc && wc.goals + wc.assists >= 8) {
    // O último jogo da Copa (a final, quando houve) vem primeiro: é o que os textos citam.
    const wcMatches = nationalDecisions.filter((match) => match.competition === "Copa do Mundo").slice(-3).reverse();
    drafts.push({
      kind: "world-cup-decisive", family: "world-cup", priority: 90 + (worldCup.champion ? 6 : 0),
      competition: "Copa do Mundo", matches: wcMatches, opponentId: wcMatches[0]?.opponentId, opponentType: wcMatches[0] ? "country" : undefined,
      n: { wcGoals: wc.goals, wcAssists: wc.assists, wcGames: wc.appearances, wcChampion: worldCup.champion ? 1 : 0 },
      t: { stageLabel: worldCup.stage },
    });
  }
  if (worldCup?.champion && (wc?.appearances ?? 0) >= 3) {
    const final = nationalDecisions.find((match) => match.competition === "Copa do Mundo" && isFinal(match));
    drafts.push({
      kind: "world-cup-champion", family: "world-cup", priority: 94,
      competition: "Copa do Mundo", matches: final ? [final] : [], opponentId: final?.opponentId, opponentType: final ? "country" : undefined,
      n: { wcGoals: wc?.goals ?? 0, wcAssists: wc?.assists ?? 0, wcGames: wc?.appearances ?? 0 },
    });
  }
  if (worldCup && wc && !worldCup.champion && worldCup.stage !== "Vice" && record.overall >= 84 && wc.goals + wc.assists <= 1 && !keeper) {
    drafts.push({ kind: "world-cup-flop", family: "world-cup", priority: 48, competition: "Copa do Mundo", n: { wcGoals: wc.goals, wcAssists: wc.assists, wcGames: wc.appearances }, t: { stageLabel: worldCup.stage } });
  }
  const nationalRecord = ledger.nationalRecord;
  const majorFinal = nationalRecord ? nationalDecisions.find((match) => match.competition === nationalRecord.name && isFinal(match)) : undefined;
  const majorStats = nationalRecord?.tournamentStats;
  const majorProduction = (majorStats?.goals ?? 0) + (majorStats?.assists ?? 0);
  if (nationalRecord?.champion && nationalRecord.name !== "Copa do Mundo" && isMajorNationalTournament(nationalRecord.name)
    && (decisiveIn(majorFinal) || majorProduction >= 3 || (keeper && (majorStats?.appearances ?? 0) >= 4))) {
    const final = majorFinal;
    drafts.push({
      kind: "national-major-hero", family: "national-title", priority: 70 + Math.min(8, ((final?.playerGoals ?? 0) + (final?.playerAssists ?? 0)) * 3),
      competition: nationalRecord.name, matches: final ? [final] : [], opponentId: final?.opponentId, opponentType: final ? "country" : undefined,
    });
  }
  if (state.academyCountryId && state.academyCountryId !== state.nationality) {
    const homeland = bestBy(nationalDecisions.filter((match) => match.opponentId === state.academyCountryId && match.playerGoals > 0), (match) => match.playerGoals);
    if (homeland) drafts.push({ kind: "vs-homeland", family: "national-special", priority: 72 + (homeland.won ? 6 : 0), competition: homeland.competition, matches: [homeland], opponentId: homeland.opponentId, opponentType: "country" });
  }
  for (const match of nationalDecisions) {
    const derby = nationalDerby(state.nationality, match.opponentId);
    if (derby && match.won && match.playerGoals + match.playerAssists >= 1) {
      drafts.push({ kind: "national-derby", family: "national-special", priority: 64 + derby.intensity * 2 + match.playerGoals, competition: match.competition, matches: [match], opponentId: match.opponentId, opponentType: "country", derby: { name: derby.name, intensity: derby.intensity } });
      break;
    }
  }

  // ───────────── ex-clubes e empréstimo ─────────────
  if (club) {
    const former = formerClubIdsBefore(state, season, club.id);
    const academyId = state.academyClubId !== club.id ? state.academyClubId : "";
    const formerTagged = (opponentId: string) => former.has(opponentId) || opponentId === academyId;
    const formerMatches = [
      ...ledger.meetings.filter((meeting) => meeting.tags.some((tag) => tag === "former" || tag === "academy" || tag === "betrayed")).flatMap((meeting) => meeting.matches),
      ...clubDecisions.filter((match) => formerTagged(match.opponentId)),
    ].filter(playedMatch);
    const byOpponent = new Map<string, KeyMatch[]>();
    for (const match of formerMatches) byOpponent.set(match.opponentId, [...(byOpponent.get(match.opponentId) ?? []), match]);
    const formerGoals = sum(formerMatches, "playerGoals");
    const ranked = [...byOpponent.entries()].sort((a, b) => sum(b[1], "playerGoals") - sum(a[1], "playerGoals"));
    const main = ranked[0];
    const betrayedHit = ranked.find(([opponentId, matches]) => state.betrayedClubIds.includes(opponentId) && sum(matches, "playerGoals") >= 1);
    if (betrayedHit) {
      const opponent = clubById(betrayedHit[0]);
      const derby = derbyBetween(club, opponent);
      drafts.push({
        kind: "betrayal-goal", family: "former", priority: 76 + sum(betrayedHit[1], "playerGoals") * 2,
        opponentId: opponent.id, opponentType: "club", matches: bestFirst(betrayedHit[1].filter((match) => match.playerGoals > 0)).slice(0, 3),
        competition: betrayedHit[1][0].competition, derby: derby ? { name: derby.name, intensity: derby.intensity } : undefined,
        n: { formerGoals: sum(betrayedHit[1], "playerGoals") },
      });
    } else if (main && formerGoals >= 2) {
      const [opponentId, matches] = main;
      const academy = opponentId === academyId && !former.has(opponentId);
      const singleGameBest = Math.max(...matches.map((match) => match.playerGoals));
      drafts.push({
        kind: academy || opponentId === state.academyClubId ? "academy-revenge" : "lei-do-ex", family: "former",
        priority: 70 + Math.min(12, (formerGoals - 2) * 3) + (singleGameBest >= 3 ? 5 : 0) + (academy ? 4 : 0),
        opponentId, opponentType: "club", matches: bestFirst(matches.filter((match) => match.playerGoals + match.playerAssists > 0)).slice(0, 3),
        competition: matches[0].competition,
        n: { formerGoals, formerClubs: ranked.filter(([, list]) => sum(list, "playerGoals") > 0).length, mainGoals: sum(matches, "playerGoals"), seasonsAtFormer: state.history.filter((item) => item.clubId === opponentId && item.season < season).length },
        t: ranked.length > 1 && sum(ranked[1][1], "playerGoals") > 0 ? { secondFormer: clubById(ranked[1][0]).shortName } : {},
      });
    }

    if (ledger.loanParentId) {
      const parent = clubById(ledger.loanParentId);
      const parentRivals = new Set(derbyRivalIds(parent));
      const rivalMatches = [
        ...meetingMatches(ledger.meetings, "parent-rival").flatMap((meeting) => meeting.matches),
        ...clubDecisions.filter((match) => parentRivals.has(match.opponentId)),
      ].filter((match) => playedMatch(match) && match.playerGoals > 0);
      if (rivalMatches.length) {
        const best = bestBy(rivalMatches, (match) => match.playerGoals * 10 + Number(match.won) * 3 + Number(isFinal(match)));
        const parentDerby = derbyBetween(parent, clubById(best.opponentId));
        drafts.push({
          kind: "loan-rival-strike", family: "loan", priority: 78 + Math.min(6, sum(rivalMatches, "playerGoals") * 2) + (best.won ? 2 : 0),
          opponentId: best.opponentId, opponentType: "club", parentClubId: parent.id, matches: bestFirst(rivalMatches).slice(0, 2), competition: best.competition,
          derby: parentDerby ? { name: parentDerby.name, intensity: parentDerby.intensity } : undefined,
          n: { rivalGoals: sum(rivalMatches, "playerGoals") },
        });
      }
      const parentMatches = [
        ...meetingMatches(ledger.meetings, "parent").flatMap((meeting) => meeting.matches),
        ...clubDecisions.filter((match) => match.opponentId === parent.id),
      ].filter((match) => playedMatch(match) && match.playerGoals > 0);
      if (parentMatches.length) {
        const best = bestBy(parentMatches, (match) => match.playerGoals * 10 + Number(match.won));
        drafts.push({
          kind: "loan-vs-parent", family: "loan", priority: 70 + sum(parentMatches, "playerGoals") * 2,
          opponentId: parent.id, opponentType: "club", parentClubId: parent.id, matches: bestFirst(parentMatches).slice(0, 2), competition: best.competition,
          n: { parentGoals: sum(parentMatches, "playerGoals") },
        });
      }
      if (record.goals >= 15 || record.goals + record.assists >= 22 || rating >= 7.6 || (keeper && record.cleanSheets >= 14)) {
        drafts.push({ kind: "loan-star", family: "loan", priority: 58, parentClubId: parent.id, opponentId: parent.id, opponentType: "club" });
      }
    }

    // ───────────── clássicos ─────────────
    const derbyMeetings = ledger.meetings.filter((meeting) => meeting.derby && meeting.tags.includes("derby"));
    const derbyDecisions = clubDecisions.filter((match) => playedMatch(match) && derbyBetween(club, clubById(match.opponentId)));
    const derbyOf = (opponentId: string) => {
      const derby = derbyBetween(club, clubById(opponentId));
      return derby ? { name: derby.name, intensity: derby.intensity } : undefined;
    };
    const allDerbyMatches = [...derbyMeetings.flatMap((meeting) => meeting.matches), ...derbyDecisions].filter(playedMatch);
    const derbyHatTrick = bestBy(allDerbyMatches.filter((match) => match.playerGoals >= 3), (match) => match.playerGoals);
    if (derbyHatTrick) {
      drafts.push({ kind: "derby-hat-trick", family: "derby", priority: 82 + (derbyHatTrick.playerGoals - 3) * 3, opponentId: derbyHatTrick.opponentId, opponentType: "club", matches: [derbyHatTrick], competition: derbyHatTrick.competition, derby: derbyOf(derbyHatTrick.opponentId), n: { matchGoals: derbyHatTrick.playerGoals } });
    }
    const contributed = (match: KeyMatch) => match.playerGoals + match.playerAssists >= 1 || (keeper && match.goalsAgainst === 0);
    // Vitória na final só vira manchete dele se ele participou; derrota é drama de qualquer jeito.
    const derbyFinal = bestBy(derbyDecisions.filter((match) => isFinal(match) && (!match.won || contributed(match))), (match) => Number(match.won) * 10 + match.playerGoals);
    if (derbyFinal) {
      drafts.push({
        kind: "derby-final", family: "derby", priority: derbyFinal.won ? 84 + derbyFinal.playerGoals : 58,
        opponentId: derbyFinal.opponentId, opponentType: "club", matches: [derbyFinal], competition: derbyFinal.competition, derby: derbyOf(derbyFinal.opponentId),
        n: { won: derbyFinal.won ? 1 : 0 },
      });
    }
    for (const meeting of derbyMeetings) {
      const played = meeting.matches.filter(playedMatch);
      const contributes = (match: KeyMatch) => match.playerGoals + match.playerAssists >= 1 || (keeper && match.goalsAgainst === 0);
      const thrash = bestBy(played.filter((match) => match.won && margin(match) >= 3 && contributes(match)), (match) => margin(match) * 10 + match.playerGoals);
      const bothWon = played.length === 2 && played.every((match) => match.won) && sum(played, "playerGoals") + sum(played, "playerAssists") >= 3;
      if (thrash || bothWon) {
        const intensity = meeting.derby?.intensity ?? 2;
        drafts.push({
          kind: "derby-thrash", family: "derby",
          priority: thrash ? 72 + intensity * 2 + Math.min(8, (margin(thrash) - 3) * 3) + Math.min(4, thrash.playerGoals) : 68 + intensity,
          opponentId: meeting.opponentId, opponentType: "club", matches: thrash ? [thrash, ...played.filter((match) => match !== thrash && match.won)] : played,
          competition: played[0].competition, derby: meeting.derby ? { name: meeting.derby.name, intensity: meeting.derby.intensity } : undefined,
          n: { margin: thrash ? margin(thrash) : 0, bothWon: bothWon ? 1 : 0, derbyGoals: sum(played, "playerGoals"), derbyAssists: sum(played, "playerAssists") },
        });
      }
      if (played.length === 2 && played.every((match) => !match.won && !match.draw) && sum(played, "playerGoals") + sum(played, "playerAssists") === 0 && !keeper && record.overall >= 80) {
        drafts.push({ kind: "derby-ghost", family: "derby", priority: 42, opponentId: meeting.opponentId, opponentType: "club", matches: played, competition: played[0].competition, derby: meeting.derby ? { name: meeting.derby.name, intensity: meeting.derby.intensity } : undefined });
      }
    }

    // ───────────── rival pessoal ─────────────
    const activeRivals = state.rivals.filter((rival) => rival.active && rival.currentClubId);
    for (const rival of activeRivals) {
      const final = clubDecisions.find((match) => match.opponentId === rival.currentClubId && match.won && playedMatch(match) && match.playerGoals + match.playerAssists + Number(keeper && match.goalsAgainst === 0) >= 1);
      const meeting = ledger.meetings.find((item) => item.opponentId === rival.currentClubId);
      const bigLeagueWin = meeting?.matches.find((match) => playedMatch(match) && match.won && match.playerGoals >= 2);
      const chosen = final ?? bigLeagueWin;
      if (chosen) {
        drafts.push({
          kind: "personal-rival-duel", family: "rival", priority: final ? 66 : 58,
          opponentId: chosen.opponentId, opponentType: "club", matches: [chosen], competition: chosen.competition,
          t: { rival: rival.name, rivalPosition: rival.position }, n: { rivalOverall: rival.overall, rivalGoals: rival.goals },
        });
        break;
      }
    }
  }

  // ───────────── temporada e marcas ─────────────
  const previous = state.history.filter((item) => item.season < season);
  const bestPreviousGoals = previous.reduce((best, item) => Math.max(best, item.goals), 0);
  if (!keeper && (record.goals >= 40 || (record.goals >= 30 && record.goals > bestPreviousGoals))) {
    // Recorde pessoal é capa; mais um ano de 40 gols sem bater a própria marca, para um craque, é rotina.
    const personalBest = record.goals > bestPreviousGoals;
    drafts.push({ kind: "season-record", family: "season", priority: personalBest ? 64 + Math.min(12, record.goals - 30) : 50, n: { previousBest: bestPreviousGoals } });
  }
  const goalsBefore = previous.reduce((total, item) => total + item.goals, 0);
  const goalsAfter = goalsBefore + record.goals;
  const goalMilestone = [...GOAL_MILESTONES].reverse().find((threshold) => goalsBefore < threshold && goalsAfter >= threshold);
  if (goalMilestone && !keeper) {
    drafts.push({ kind: "career-milestone", family: "milestone", priority: Math.min(80, 56 + goalMilestone / 40), n: { milestone: goalMilestone }, t: { metric: "gols" } });
  }
  if (keeper) {
    const cleanBefore = previous.reduce((total, item) => total + item.cleanSheets, 0);
    const cleanMilestone = [...CLEAN_SHEET_MILESTONES].reverse().find((threshold) => cleanBefore < threshold && cleanBefore + record.cleanSheets >= threshold);
    if (cleanMilestone) drafts.push({ kind: "career-milestone", family: "milestone", priority: 58 + cleanMilestone / 25, n: { milestone: cleanMilestone }, t: { metric: "jogos sem sofrer gol" } });
  }
  if (record.awards.includes("Bola de Ouro")) {
    drafts.push({ kind: "ballon-dor", family: "award", priority: 88, n: { count: state.awardCabinet["Bola de Ouro"] ?? 1 } });
  } else if (record.awards.includes("Chuteira de Ouro Europeia")) {
    drafts.push({ kind: "golden-shoe", family: "award", priority: 64, n: { count: state.awardCabinet["Chuteira de Ouro Europeia"] ?? 1 } });
  }
  if (record.age <= 19 && (record.goals >= 15 || record.goals + record.assists >= 22 || rating >= 7.7 || (keeper && record.cleanSheets >= 13))) {
    drafts.push({ kind: "young-phenom", family: "season", priority: 62 + (record.age <= 17 ? 6 : 0) });
  }
  if (record.age >= 36 && (record.goals >= 18 || (titles.length > 0 && rating >= 7.2) || rating >= 7.8)) {
    drafts.push({ kind: "ageless", family: "season", priority: 58 + Math.min(10, (record.age - 36) * 2) });
  }
  if (keeper && record.cleanSheets >= 22) drafts.push({ kind: "keeper-wall", family: "season", priority: 56 + Math.min(10, record.cleanSheets - 22) });
  if (keeper && record.goals >= 1) drafts.push({ kind: "keeper-goal", family: "season-rare", priority: 74 });
  if (zone === "defesa" && record.goals >= 10) drafts.push({ kind: "defender-scorer", family: "season", priority: 56 + Math.min(10, record.goals - 10) });
  if (!keeper && record.assists >= 20) drafts.push({ kind: "assist-king", family: "season", priority: 58 + Math.min(10, record.assists - 20) });

  // ───────────── drama e fora de campo ─────────────
  const last = previous.at(-1);
  if (last?.medicalRecord?.severity === "grave" && (rating >= 7.1 || record.goals >= 12)) {
    drafts.push({ kind: "injury-comeback", family: "comeback", priority: 58, t: { injury: last.medicalRecord.name } });
  }
  if (record.medicalRecord?.severity === "grave") {
    drafts.push({ kind: "serious-injury", family: "comeback", priority: 46, t: { injury: record.medicalRecord.name }, n: { months: record.medicalRecord.recoveryMonths, missed: record.medicalRecord.matchesMissed } });
  }
  const signing = [...state.transferHistory].reverse().find((entry) => entry.season === season && entry.type === "permanent" && entry.toClubId === record.clubId);
  if (signing && signing.transferFee >= 25_000_000) {
    const fee = Math.round(signing.transferFee / 1_000_000);
    if (rating < 6.7 || (!keeper && record.goals + record.assists < 8)) {
      drafts.push({ kind: "flop-signing", family: "transfer", priority: 50 + Math.min(10, fee / 10), opponentId: signing.fromClubId, opponentType: "club", n: { fee } });
    } else if (signing.transferFee >= 50_000_000 && rating >= 7.5) {
      drafts.push({ kind: "record-signing", family: "transfer", priority: 54 + Math.min(8, fee / 20), opponentId: signing.fromClubId, opponentType: "club", n: { fee } });
    }
  }
  const viral = state.offFieldMilestones.filter((milestone) => milestone.startsWith(`${season}: `) && /milh/.test(milestone)).at(-1);
  if (viral) {
    const millions = Number(viral.match(/(\d+)\s*milh/)?.[1] ?? 1);
    drafts.push({ kind: "viral", family: "social", priority: 44 + (millions >= 100 ? 10 : millions >= 10 ? 5 : 0), n: { followersMillions: millions } });
  }
  if (state.lastResult?.season === season && state.forcedFreeAgentUntilSeason > state.season) {
    drafts.push({ kind: "scandal-ban", family: "scandal", priority: 88, n: { banSeasons: state.forcedFreeAgentUntilSeason - state.season } });
  }
  if (state.lastResult?.season === season && state.retireAfterSeason) {
    drafts.push({
      kind: "retirement", family: "farewell", priority: 99,
      n: { careerGoals: goalsAfter, careerApps: previous.reduce((total, item) => total + item.appearances, 0) + record.appearances, careerSeasons: previous.length + 1, careerTrophies: state.trophies + state.nationalTrophies, ballon: state.awardCabinet["Bola de Ouro"] ?? 0, clubs: new Set([...previous, record].map((item) => item.clubId)).size },
    });
  }
  return drafts;
}

/** "Acesso conquistado para a Premier League!" → "Premier League". */
function promotedLeagueName(text: string) {
  return text.match(/(?:para a|à) (.+?)(?: conquistado| nos playoffs|!|$)/)?.[1]?.trim() ?? "elite";
}

const leagueStrengthCache = new Map<string, number[]>();
function clubsInLeagueStrength(leagueId: string) {
  const cached = leagueStrengthCache.get(leagueId);
  if (cached) return cached;
  const strengths = CLUBS.filter((club) => club.leagueId === leagueId).map((club) => club.strength);
  const result = strengths.length ? strengths : [0];
  leagueStrengthCache.set(leagueId, result);
  return result;
}

function chooseFormat(kind: HeadlineKind, seed: number, season: number, used: Set<HeadlineFormat>, index: number): HeadlineFormat {
  const weights = Object.entries(KIND_FORMATS[kind]) as Array<[HeadlineFormat, number]>;
  const available = weights.filter(([format]) => !used.has(format));
  const pool = available.length ? available : weights;
  const total = pool.reduce((sumWeights, [, weight]) => sumWeights + weight, 0);
  let target = roll(seed, season, `format-${kind}-${index}`) * total;
  for (const [format, weight] of pool) {
    target -= weight;
    if (target <= 0) return format;
  }
  return pool[0][0];
}

/** Histórias da temporada, já com formato, na ordem de exibição. Vazio = temporada sem capa. */
export function seasonHeadlines(state: GameState, season = state.lastResult?.season ?? state.season - 1, archive: PressClipping[] = state.headlineArchive ?? []): HeadlineSeed[] {
  const record = seasonRecordFor(state, season);
  if (!record || record.appearances <= 0 && !state.retireAfterSeason) return [];
  const ledger = buildSeasonLedger(state, record);
  const drafts = evaluate(state, record, ledger);
  if (!drafts.length) return [];
  const previousKinds = archive.filter((clipping) => clipping.season < season);
  const lastSeason = previousKinds.filter((clipping) => clipping.season === season - 1);
  const lastSeasonKinds = new Set(lastSeason.map((clipping) => clipping.kind));
  const lastSeasonFamilies = new Set(lastSeason.map((clipping) => clipping.seed?.family).filter(Boolean));
  // A nota de cada história: o tamanho do feito (prioridade) menos o desgaste de já ter saído.
  // Repetir o tipo do ano anterior pesa mais; repetir só a família (outro clássico, outra taça) pesa menos.
  const scored = drafts.map((draft) => ({
    draft,
    score: draft.priority
      + roll(state.seed, season, `jitter-${draft.kind}`) * 3
      - (lastSeasonKinds.has(draft.kind) && draft.kind !== "retirement" ? (KIND_TONE[draft.kind] === "glory" ? 6 : 12) : 0)
      - (lastSeasonFamilies.has(draft.family) && !lastSeasonKinds.has(draft.kind) ? 4 : 0)
      - previousKinds.filter((clipping) => clipping.kind === draft.kind).length * (REPEAT_DECAY[draft.kind] ?? DEFAULT_REPEAT_DECAY),
  })).sort((a, b) => b.score - a.score);
  const families = new Set<string>();
  const chosen: Draft[] = [];
  for (const { draft, score } of scored) {
    // Uma por família: a tríplice coroa já conta a Libertadores, a goleada no clássico já conta o hat-trick.
    if (families.has(draft.family)) continue;
    if (score < MIN_HEADLINE_SCORE && draft.kind !== "retirement") continue;
    families.add(draft.family);
    chosen.push(draft);
    if (chosen.length >= MAX_HEADLINES_PER_SEASON) break;
  }
  // Aposentadoria abre a edição; o resto segue do maior para o menor.
  chosen.sort((a, b) => Number(b.kind === "retirement") - Number(a.kind === "retirement"));
  const used = new Set<HeadlineFormat>();
  const goalsBefore = state.history.filter((item) => item.season < season).reduce((total, item) => total + item.goals, 0);
  const rating = record.averageRating ?? seasonAverageRating(record.performanceScore ?? 60, state.seed, season);
  return chosen.map((draft, index) => {
    const format = chooseFormat(draft.kind, state.seed, season, used, index);
    used.add(format);
    const repeat = previousKinds.filter((clipping) => clipping.kind === draft.kind).length;
    return {
      id: `${season}-${draft.kind}-${draft.opponentId ?? "season"}`,
      season,
      kind: draft.kind,
      family: draft.family,
      format,
      tone: KIND_TONE[draft.kind],
      priority: Math.round(draft.priority),
      clubId: draft.clubId ?? record.clubId ?? "",
      countryId: state.nationality,
      opponentId: draft.opponentId,
      opponentType: draft.opponentType,
      parentClubId: draft.parentClubId,
      competition: draft.competition,
      derby: draft.derby,
      matches: (draft.matches ?? []).slice(0, 3),
      n: {
        goals: record.goals,
        assists: record.assists,
        apps: record.appearances,
        clean: record.cleanSheets,
        rating10: Math.round(rating * 10),
        overall: record.overall,
        age: record.age,
        titles: record.competitions.filter((competition) => competition.champion).length + (ledger.nationalRecord?.champion ? 1 : 0),
        careerGoals: goalsBefore + record.goals,
        ...(draft.n ?? {}),
      },
      t: {
        league: record.competitions.find((competition) => competition.id === "domesticLeague")?.name ?? "",
        ...(draft.t ?? {}),
      },
      repeat,
      player: { name: state.name, number: state.number, position: record.position, age: record.age },
    } satisfies HeadlineSeed;
  });
}

/** As manchetes da temporada que acabou ainda não foram lidas? */
export function headlinesPending(state: GameState) {
  return state.phase === "season-result" && Boolean(state.lastResult) && (state.headlinesSeenSeason ?? 0) < (state.lastResult?.season ?? 0);
}
