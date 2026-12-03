import { countryById } from "../../game-data";
import type { Club } from "../../game-data";
import { pickFinalOpponent, pickNationalOpponent } from "../../botao/adapter";
import type { BotaoMatchResult } from "../../botao/types";
import type { GameState, NationalRecord, SeasonRecord, SeasonResult, StoredBotaoResult } from "../model";
import { clamp, clubById, seeded } from "../shared";
import { derbyBetween, derbyRivalIds, derbyRivalsInLeague } from "./derbies";
import type { Derby } from "./derbies";
import type { KeyMatch } from "./model";

/**
 * O livro da temporada para as manchetes.
 *
 * - Decisões: as partidas de botão da temporada (dado real) ou, no modo "sempre simular",
 *   finais derivadas das campanhas campeãs/vice.
 * - Encontros da liga: clássicos, ex-clubes, o dono do passe e o rival dele, o clube
 *   do rival pessoal. A temporada é simulada de uma vez, então esses jogos são derivados
 *   de forma determinística (semente + temporada + adversário) e nunca dão ao jogador
 *   mais gols do que a temporada registrou fora do botão.
 */

export type MeetingTag = "derby" | "former" | "academy" | "betrayed" | "parent" | "parent-rival" | "rival-player";

export type LedgerMeeting = {
  opponentId: string;
  tags: MeetingTag[];
  derby: Derby | null;
  /** Rival pessoal que joga no adversário. */
  rivalName?: string;
  /** Clássico do dono do passe (empréstimo). */
  parentDerby?: Derby | null;
  matches: KeyMatch[];
};

export type SeasonLedger = {
  season: number;
  club: Club | null;
  leagueId: string;
  /** Clube dono do passe, se a temporada foi de empréstimo. */
  loanParentId: string;
  decisions: KeyMatch[];
  /** Decisões vieram do botão (true) ou foram derivadas (false). */
  playedDecisions: boolean;
  meetings: LedgerMeeting[];
  /** Gols da temporada fora do botão: o teto dos jogos derivados. */
  baseGoals: number;
  baseAssists: number;
  nationalRecord: NationalRecord | null;
  worldCup: NationalRecord | null;
};

const MAJOR_NATIONAL = new Set(["Copa do Mundo", "Eurocopa", "Copa América", "Copa Ouro", "Copa da Ásia", "Copa Africana de Nações", "Copa das Nações da OFC"]);
export const isMajorNationalTournament = (name: string) => MAJOR_NATIONAL.has(name);

function hashString(text: string) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Sorteio determinístico por rótulo: a mesma carreira sempre conta a mesma história. */
export function roll(seed: number, season: number, label: string) {
  return seeded(seed, season * 7919 + (hashString(label) % 100_003));
}

function poisson(lambda: number, u: number) {
  const limit = Math.exp(-lambda);
  let k = 0;
  let p = limit;
  let cumulative = p;
  while (u > cumulative && k < 9) {
    k += 1;
    p *= lambda / k;
    cumulative += p;
  }
  return k;
}

/** Minuto aproximado de um lance do botão (o relógio conta para trás em cada tempo). */
function botaoMinute(period: number, clock: number) {
  if (period <= 2) return clamp(Math.round((period - 1) * 45 + (1 - clamp(clock, 0, 180) / 120) * 45), 1, period === 1 ? 45 : 90);
  return clamp(Math.round(90 + (period - 3) * 15 + (1 - clamp(clock, 0, 60) / 45) * 15), 91, 120);
}

function fromBotao(stored: StoredBotaoResult): KeyMatch {
  const { match, result } = stored;
  const national = match.source === "national";
  const goalMinutes = (result.timeline ?? [])
    .filter((entry) => entry.byUser && entry.kind === "goal" && entry.side === "user")
    .map((entry) => botaoMinute(entry.period, entry.clock));
  return {
    source: "botao",
    competition: match.competitionName,
    stage: match.stageName,
    opponentId: match.opponentId,
    opponentType: national ? "country" : "club",
    goalsFor: result.goalsFor,
    goalsAgainst: result.goalsAgainst,
    penaltyFor: result.penaltyFor,
    penaltyAgainst: result.penaltyAgainst,
    playerGoals: result.playerGoals,
    playerAssists: result.playerAssists,
    won: Boolean(result.champion),
    draw: result.outcome === "draw" && result.penaltyFor === null,
    decision: walkoverSafeDecision(result),
    manOfTheMatch: result.manOfTheMatch,
    goalMinutes: goalMinutes.length === result.playerGoals ? goalMinutes : undefined,
    celebrations: result.formerClubCelebrations,
  };
}

function walkoverSafeDecision(result: BotaoMatchResult): KeyMatch["decision"] {
  if (result.walkover) return "regulation";
  return result.decision;
}

function sortedMinutes(count: number, seed: number, season: number, label: string, max = 90) {
  const minutes = Array.from({ length: count }, (_, index) => clamp(Math.round(2 + roll(seed, season, `${label}-min-${index}`) * (max - 2)), 1, max));
  return minutes.sort((a, b) => a - b);
}

type Budget = { goals: number; assists: number };

/** Produção do jogador num jogo derivado: cada gol do time pode ser dele (ou passe dele). */
function playerShare(teamGoals: number, rates: { goal: number; assist: number }, lambda: number, seed: number, season: number, label: string, budget: Budget) {
  const goalShare = clamp(rates.goal / Math.max(0.65, lambda), 0, 0.82);
  const assistShare = clamp(rates.assist / Math.max(0.65, lambda), 0, 0.6);
  let goals = 0;
  let assists = 0;
  for (let index = 0; index < teamGoals; index += 1) {
    const u = roll(seed, season, `${label}-g${index}`);
    if (u < goalShare && budget.goals > 0) {
      goals += 1;
      budget.goals -= 1;
    } else if (u < goalShare + assistShare && budget.assists > 0) {
      assists += 1;
      budget.assists -= 1;
    }
  }
  return { goals, assists };
}

type DerivedMatchInput = {
  state: GameState;
  record: SeasonRecord;
  club: Club;
  opponent: Club;
  competition: string;
  stage: string;
  home?: boolean;
  label: string;
  rates: { goal: number; assist: number; play: number };
  budget: Budget;
  /** Final: o resultado já é conhecido (campeão ou vice). */
  forcedWinner?: boolean;
  intensity?: number;
};

function derivedMatch(input: DerivedMatchInput): KeyMatch {
  const { state, record, club, opponent, label, rates, budget } = input;
  const seed = state.seed;
  const season = record.season;
  const impact = Math.max(0, record.overall - 74) * 0.3;
  const diff = (club.strength + impact - opponent.strength) / 10;
  const homeEdge = input.home === undefined ? 0 : input.home ? 0.22 : -0.08;
  const heat = (input.intensity ?? 0) * 0.05;
  const lambdaFor = clamp(1.3 + diff * 0.55 + homeEdge + heat, 0.35, 3.6);
  const lambdaAgainst = clamp(1.1 - diff * 0.45 - homeEdge * 0.8 + heat, 0.2, 3.2);
  let goalsFor = poisson(lambdaFor, roll(seed, season, `${label}-for`));
  let goalsAgainst = poisson(lambdaAgainst, roll(seed, season, `${label}-against`));
  let penaltyFor: number | null = null;
  let penaltyAgainst: number | null = null;
  let decision: KeyMatch["decision"] = "regulation";
  if (input.forcedWinner !== undefined) {
    if (input.forcedWinner && goalsFor <= goalsAgainst) {
      if (roll(seed, season, `${label}-pens`) < 0.28) {
        goalsAgainst = goalsFor;
        penaltyFor = 4 + Math.floor(roll(seed, season, `${label}-pf`) * 2);
        penaltyAgainst = penaltyFor - 1 - Math.floor(roll(seed, season, `${label}-pa`) * 2);
        decision = "penalties";
      } else goalsFor = goalsAgainst + 1;
    } else if (!input.forcedWinner && goalsFor >= goalsAgainst) {
      if (roll(seed, season, `${label}-pens`) < 0.28) {
        goalsFor = goalsAgainst;
        penaltyAgainst = 4 + Math.floor(roll(seed, season, `${label}-pa`) * 2);
        penaltyFor = penaltyAgainst - 1 - Math.floor(roll(seed, season, `${label}-pf`) * 2);
        decision = "penalties";
      } else goalsAgainst = goalsFor + 1;
    }
  }
  const played = roll(seed, season, `${label}-played`) < rates.play;
  const production = played
    ? playerShare(goalsFor, rates, lambdaFor, seed, season, label, budget)
    : { goals: 0, assists: 0 };
  const won = penaltyFor !== null ? penaltyFor > (penaltyAgainst ?? 0) : goalsFor > goalsAgainst;
  return {
    source: "derived",
    competition: input.competition,
    stage: input.stage,
    opponentId: opponent.id,
    opponentType: "club",
    home: input.home,
    goalsFor,
    goalsAgainst,
    penaltyFor,
    penaltyAgainst,
    playerGoals: production.goals,
    playerAssists: production.assists,
    won,
    draw: penaltyFor === null && goalsFor === goalsAgainst,
    decision,
    manOfTheMatch: played && (production.goals >= 2 || production.goals + production.assists >= 3),
    goalMinutes: sortedMinutes(production.goals, seed, season, label),
    // Sem minutos em campo, o jogo não conta para o jogador (fica fora das histórias).
    ...(played ? {} : { absent: true }),
  };
}

export function playedMatch(match: KeyMatch) {
  return !match.absent;
}

/** Clube dono do passe quando a temporada foi de empréstimo. */
export function loanParentForSeason(state: GameState, record: SeasonRecord): string {
  const loan = state.activeLoan;
  if (loan && loan.destinationClubId === record.clubId && record.season >= loan.startSeason && record.season < loan.endSeason) return loan.parentClubId;
  const start = [...state.transferHistory].reverse().find((entry) => entry.type === "loan" && entry.toClubId === record.clubId && entry.season <= record.season);
  if (!start) return "";
  const back = state.transferHistory.find((entry) => entry.type === "loan-return" && entry.fromClubId === record.clubId && entry.season > start.season);
  if (back && back.season <= record.season) return "";
  return start.fromClubId;
}

/** Clubes que o jogador já defendeu antes desta temporada (sem contar o atual). */
export function formerClubIdsBefore(state: GameState, season: number, currentClubId: string) {
  const ids = new Set<string>();
  for (const record of state.history) {
    if (record.season < season && record.clubId && record.clubId !== currentClubId) ids.add(record.clubId);
  }
  return ids;
}

const CONTINENTAL_IDS = new Set(["libertadores", "sudamericana", "championsLeague", "europaLeague", "conferenceLeague", "concacafChampions", "afcChampions", "cafChampions"]);

function finalScope(competitionId: string) {
  if (competitionId === "mundial") return "world" as const;
  if (competitionId === "domesticCup" || competitionId === "domesticSuperCup") return "domestic" as const;
  return "continental" as const;
}

export function buildSeasonLedger(state: GameState, record: SeasonRecord | SeasonResult): SeasonLedger {
  const season = record.season;
  const club = record.clubId ? clubById(record.clubId) : null;
  const leagueId = record.leagueId || club?.leagueId || "";
  const botao = record.botaoResults ?? [];
  const botaoGoals = botao.reduce((total, stored) => total + Math.max(0, stored.result.playerGoals || 0), 0);
  const botaoAssists = botao.reduce((total, stored) => total + Math.max(0, stored.result.playerAssists || 0), 0);
  const baseGoals = Math.max(0, record.goals - botaoGoals);
  const baseAssists = Math.max(0, record.assists - botaoAssists);
  const nationalRecord = state.nationalHistory.find((entry) => entry.season === season && entry.tier !== "none" && entry.name !== "Troca de Seleção") ?? null;
  const worldCup = state.nationalHistory.find((entry) => entry.season === season && entry.name === "Copa do Mundo") ?? null;
  const loanParentId = club ? loanParentForSeason(state, record) : "";
  const apps = Math.max(1, record.appearances);
  const rates = {
    goal: (baseGoals / apps) * 1.12,
    assist: (baseAssists / apps) * 1.08,
    play: clamp(record.appearances / 34, 0.15, 0.97),
  };
  const budget: Budget = { goals: baseGoals, assists: baseAssists };

  // Decisões
  let decisions = botao.map(fromBotao);
  const playedDecisions = decisions.length > 0;
  if (!playedDecisions && club) {
    const finals = record.competitions.filter((competition) => competition.id !== "domesticLeague" && (competition.champion || competition.stage === "Vice"));
    decisions = finals.map((competition) => {
      const opponent = pickFinalOpponent({ clubId: club.id, leagueId, scope: finalScope(competition.id), seed: state.seed, season, competitionId: competition.id });
      return derivedMatch({
        state, record, club, opponent, competition: competition.name, stage: "Final", label: `final-${competition.id}`,
        rates: { ...rates, play: Math.max(rates.play, 0.92) }, budget, forcedWinner: competition.champion,
        intensity: CONTINENTAL_IDS.has(competition.id) ? 2 : 1,
      });
    });
    if (nationalRecord && isMajorNationalTournament(nationalRecord.name) && (nationalRecord.champion || nationalRecord.stage === "Vice")) {
      const competitionId = nationalRecord.name === "Copa do Mundo" ? "world-cup" : `national-${nationalRecord.name.toLocaleLowerCase("pt-BR").replace(/\W+/g, "-")}`;
      const opponent = pickNationalOpponent({ countryId: state.nationality, seed: state.seed, season, competitionId, stageName: "Final" });
      const country = countryById(state.nationality);
      const pseudoClub = { ...(club ?? clubById("")), strength: 70 + country.strength * 4 } as Club;
      const pseudoOpponent = { ...clubById(""), id: opponent.id, strength: 70 + opponent.strength * 4 } as Club;
      const final = derivedMatch({
        state, record, club: pseudoClub, opponent: pseudoOpponent, competition: nationalRecord.name, stage: "Final", label: `national-final-${competitionId}`,
        rates: { goal: rates.goal * 0.8, assist: rates.assist * 0.8, play: 0.95 }, budget: { goals: Math.min(3, nationalRecord.tournamentStats?.knockoutGoals ?? 2), assists: 2 }, forcedWinner: nationalRecord.champion,
      });
      decisions.push({ ...final, opponentType: "country" });
    }
  }

  // Encontros da liga
  const meetings: LedgerMeeting[] = [];
  if (club && record.appearances > 0) {
    const leagueName = record.competitions.find((competition) => competition.id === "domesticLeague")?.name ?? "Liga";
    const opponents = new Map<string, { tags: Set<MeetingTag>; derby: Derby | null; rivalName?: string; parentDerby?: Derby | null }>();
    const add = (opponentId: string, tag: MeetingTag, extra: { derby?: Derby | null; rivalName?: string; parentDerby?: Derby | null } = {}) => {
      if (!opponentId || opponentId === club.id) return;
      const opponent = clubById(opponentId);
      if (opponent.id !== opponentId || opponent.leagueId !== leagueId) return;
      const entry = opponents.get(opponentId) ?? { tags: new Set<MeetingTag>(), derby: derbyBetween(club, opponent) };
      entry.tags.add(tag);
      if (entry.derby) entry.tags.add("derby");
      if (extra.rivalName) entry.rivalName = extra.rivalName;
      if (extra.parentDerby) entry.parentDerby = extra.parentDerby;
      opponents.set(opponentId, entry);
    };
    for (const rival of derbyRivalsInLeague(club, leagueId, 2)) add(rival.club.id, "derby");
    const former = formerClubIdsBefore(state, season, club.id);
    for (const formerId of former) add(formerId, state.betrayedClubIds.includes(formerId) ? "betrayed" : "former");
    if (state.academyClubId && state.academyClubId !== club.id) add(state.academyClubId, "academy");
    if (loanParentId) {
      const parent = clubById(loanParentId);
      add(loanParentId, "parent");
      for (const rivalId of derbyRivalIds(parent)) add(rivalId, "parent-rival", { parentDerby: derbyBetween(parent, clubById(rivalId)) });
    }
    for (const rival of state.rivals) {
      if (rival.active && rival.currentClubId) add(rival.currentClubId, "rival-player", { rivalName: rival.name });
    }
    // No máximo seis adversários marcantes por temporada: clássicos e ex-clubes primeiro.
    const weight = (tags: Set<MeetingTag>) => (tags.has("parent-rival") ? 7 : 0) + (tags.has("derby") ? 6 : 0) + (tags.has("betrayed") ? 6 : 0) + (tags.has("parent") ? 5 : 0) + (tags.has("academy") ? 4 : 0) + (tags.has("former") ? 4 : 0) + (tags.has("rival-player") ? 2 : 0);
    const chosen = [...opponents.entries()].sort((a, b) => weight(b[1].tags) - weight(a[1].tags) || a[0].localeCompare(b[0])).slice(0, 6);
    for (const [opponentId, info] of chosen) {
      const opponent = clubById(opponentId);
      const firstHome = roll(state.seed, season, `home-${opponentId}`) < 0.5;
      const matches = [0, 1].map((leg) => derivedMatch({
        state, record, club, opponent,
        competition: leagueName,
        stage: leg === 0 ? "1º turno" : "2º turno",
        home: leg === 0 ? firstHome : !firstHome,
        label: `league-${opponentId}-${leg}`,
        rates: info.derby ? { ...rates, goal: rates.goal * 1.12 } : rates,
        budget,
        intensity: info.derby?.intensity,
      }));
      meetings.push({ opponentId, tags: [...info.tags], derby: info.derby, rivalName: info.rivalName, parentDerby: info.parentDerby, matches });
    }
  }

  return { season, club, leagueId, loanParentId, decisions, playedDecisions, meetings, baseGoals, baseAssists, nationalRecord, worldCup };
}
