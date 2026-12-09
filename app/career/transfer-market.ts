import { CLUBS, leagueById } from "../game-data";
import type { Club } from "../game-data";
import type { PositionKey } from "../game-data";
import { calculateSquadRole, createContract, createSeasonObjective } from "../career-systems";
import type { SquadRole } from "../career-systems";
import type { ArrivalLoanPlan, GameState, LoanAgreement, MarketMoveType, MarketReason, TransferOffer, TransferRecord } from "./model";
import { competitiveStrength, marketValue, seasonAverageRating, seasonPerformanceScore, transferMarketProfile } from "./performance";
import { clamp, clubById, seeded } from "./shared";
import { clubConfederation, initialAdaptation, initialContinentalSlot, isEuropeanClub, positionByKey, regionAffinity } from "./academy";
import { continentalChampionForWorldSeason } from "./world-club-competitions";
import { clubWithPlayerImpact } from "./player-club-impact";
import { findRivalry } from "../mega-expansion";
import { buildBetrayalConference } from "./press-conferences";
import { ensureClubSquadPlayers } from "./world-players";
import { seasonScouting } from "./attention";
import type { ScoutingSpotlight } from "./attention";
import { leagueDivision } from "./league-divisions";
import { isOnLoan, loanFits, loanSquadRole, peneiraGiantRole } from "./squad-role";

export const SECOND_DIVISION_LEAGUES = new Set(["brasileirao-b", "championship", "primera-nacional"]);
export type TransferTrigger = "season-end" | "requested" | "forced-exit" | "youth-development" | "contract-expired" | "free-agent-wait" | "event";
export type TransferOfferOptions = {
  includeForeign?: boolean; forceDomestic?: boolean; forceForeign?: boolean;
  domesticCountryId?: string; sourceLeagueId?: string; mode?: MarketMoveType;
  trigger?: TransferTrigger; count?: number;
};
export type MarketContext = {
  mode: MarketMoveType; trigger: TransferTrigger; sourceClub: Club; sourceLeagueId: string;
  performanceScore: number; careerPhase: "promise" | "prime" | "veteran";
  currentRole: SquadRole; champion: boolean; standout: boolean; needsMinutes: boolean; requestedExit: boolean;
};
export type TransferRequestDecision = {
  accepted: boolean; chance: number; fanSupportDelta: number; managerTrustDelta: number; moraleDelta: number;
  offers: TransferOffer[]; headline: string; text: string;
};

/** Contrato neutro compartilhado pelo protagonista, World Players e pelo futuro modo treinador. */
export type MarketPlayerProfile = {
  seed: number;
  season: number;
  age: number;
  position: PositionKey;
  overall: number;
  reputation: number;
  currentClubId: string;
  academyCountryId: string;
  contractYears: number;
  performanceScore: number;
  currentRole: SquadRole;
};

export type MarketDestination = {
  clubId: string;
  role: SquadRole;
  score: number;
  transferFee: number;
};

const ROLE_TEXT: Record<SquadRole, string> = {
  promessa: "Projeto de promessa", reserva: "Espaço inicial no banco", rotacao: "Lugar na rotação",
  titular: "Vaga de titular", estrela: "Papel de protagonista",
};

const CLUB_GROUPS = [
  { name: "City Football Group", clubIds: ["man-city", "girona", "bahia", "nycfc", "melbourne-city", "yokohama-marinos", "troyes", "montevideo-city-torque"] },
  { name: "Red Bull", clubIds: ["leipzig", "salzburg", "bragantino", "ny-red-bulls"] },
];
const GROUP_CLUBS = CLUBS.filter((club) => CLUB_GROUPS.some((group) => group.clubIds.includes(club.id)));

/**
 * Um sub-20 sem espaço continua vinculado ao clube: a saída esportiva vira
 * empréstimo, nunca venda obrigatória. Não interfere em fim de contrato nem
 * em quem já está emprestado.
 */
export function shouldOfferYouthLoanInsteadOfSale(
  state: GameState,
  forcedClubExit: boolean,
  renewalDenied: boolean,
  playerAge = state.age,
) {
  return forcedClubExit && playerAge < 20 && !renewalDenied && !state.activeLoan && !state.loanParentClubId;
}

/** Registra a consequência silenciosa de recusar o plano de empréstimo. */
export function stayAfterYouthLoanRecommendation(state: GameState): GameState {
  return {
    ...state,
    youthLoanDecision: false,
    reducedOpportunitySeason: state.season,
    transferOffers: [],
    transferMarketOffers: [],
    transferRequested: false,
    transferStatus: null,
    forcedClubExit: false,
    pendingTransferMode: "permanent",
  };
}

function latestSeason(state: GameState) { return state.history.at(-1) ?? null; }

export function buildMarketContext(state: GameState, options: TransferOfferOptions = {}): MarketContext {
  const mode = options.mode ?? (state.pendingTransferMode === "loan" ? "loan" : state.isFreeAgent ? "free-agent" : "permanent");
  const arrivalLoan = mode === "permanent" && state.activeLoan?.recallOverall != null ? state.activeLoan : null;
  const sourceClub = clubWithPlayerImpact(clubById(arrivalLoan?.parentClubId || state.currentClubId || state.academyClubId), state.overall);
  const latest = latestSeason(state);
  const currentRole = state.squadRole || calculateSquadRole(state.overall, sourceClub, leagueById(state.currentLeagueId || sourceClub.leagueId).prestige, state.managerTrust, state.age);
  const performanceScore = seasonPerformanceScore(state.position, latest);
  return {
    mode,
    trigger: options.trigger ?? (state.youthLoanDecision ? "youth-development" : state.forcedClubExit ? "forced-exit" : state.renewalDenied ? "contract-expired" : state.transferRequested ? "requested" : "season-end"),
    sourceClub, sourceLeagueId: arrivalLoan?.parentLeagueId || options.sourceLeagueId || state.currentLeagueId || sourceClub.leagueId,
    performanceScore, careerPhase: state.age <= 22 ? "promise" : state.age <= 31 ? "prime" : "veteran", currentRole,
    champion: Boolean(latest?.competitions.some((competition) => competition.champion)),
    standout: performanceScore >= 76 || state.squadRole === "estrela",
    needsMinutes: currentRole === "reserva" || currentRole === "promessa" || (latest?.appearances ?? 30) < 18,
    requestedExit: state.transferRequested || options.trigger === "requested",
  };
}

export function agentCountryRouteActive(state: GameState, context: MarketContext) {
  return Boolean(
    state.agentCountryFocus &&
    context.mode !== "loan" &&
    (state.contractYears <= 0 || context.trigger === "contract-expired" || context.mode === "free-agent")
  );
}

/** Deterministic seam for a future persistent roster/manager market. */
export function clubPositionNeed(state: GameState, club: Club) {
  const zoneSalt = { gol: 17, defesa: 31, meio: 47, ataque: 61 }[positionByKey(state.position).zone];
  return Math.round(seeded(state.seed, state.season * 109 + CLUBS.indexOf(club) * 13 + zoneSalt) * 100);
}

export function marketPositionNeed(profile: Pick<MarketPlayerProfile, "seed" | "season" | "position">, club: Club) {
  const zoneSalt = { gol: 17, defesa: 31, meio: 47, ataque: 61 }[positionByKey(profile.position).zone];
  return Math.round(seeded(profile.seed, profile.season * 109 + CLUBS.indexOf(club) * 13 + zoneSalt) * 100);
}

function profileRole(profile: MarketPlayerProfile, club: Club): SquadRole {
  return calculateSquadRole(profile.overall, club, leagueById(club.leagueId).prestige, 55, profile.age);
}

/** Ranking sem efeitos colaterais. Não cria um segundo mercado: reutiliza força, papel, região, necessidade e valor do motor central. */
export function rankMarketDestinations(profile: MarketPlayerProfile, options: { mode?: MarketMoveType; count?: number } = {}): MarketDestination[] {
  const source = clubWithPlayerImpact(clubById(profile.currentClubId), profile.overall);
  const mode = options.mode ?? "permanent";
  const careerPhase = profile.age <= 22 ? "promise" : profile.age <= 31 ? "prime" : "veteran";
  const target = clamp(competitiveStrength(source) + clamp((profile.performanceScore - 58) / 5, -7, 8) + (careerPhase === "promise" ? 1 : careerPhase === "veteran" ? -2 : 0), 52, 95);
  return CLUBS.filter((club) => {
    if (club.id === source.id) return false;
    if (SECOND_DIVISION_LEAGUES.has(source.leagueId) && club.countryId !== source.countryId) return false;
    const role = profileRole(profile, club);
    const gap = competitiveStrength(club) - competitiveStrength(source);
    if (mode === "loan" && (profile.contractYears < 1 || profile.age > 25 || role === "reserva" || gap > 5 || gap < -20)) return false;
    if (profile.overall < 67 && isEuropeanClub(club) && !isEuropeanClub(source)) return false;
    if (profile.age >= 35 && isEuropeanClub(club) && gap > 3) return false;
    return role !== "reserva" || gap <= 7;
  }).map((club) => {
    const role = profileRole(profile, club);
    const rolePenalty = { estrela: 0, titular: 0.5, rotacao: 2.5, promessa: 3, reserva: 7 }[role];
    const domesticBonus = club.countryId === source.countryId ? 4.5 : 0;
    const homeBonus = careerPhase === "veteran" && club.countryId === profile.academyCountryId ? 4 : 0;
    const need = marketPositionNeed(profile, club);
    const score = Math.abs(competitiveStrength(club) - target) + rolePenalty
      + seeded(profile.seed, profile.season * 503 + CLUBS.indexOf(club) * 31) * 2.5
      - domesticBonus - homeBonus - need / 24;
    const value = marketValue(profile.overall, profile.age, source, profile.reputation);
    const transferFee = mode === "permanent"
      ? Math.round(Math.min(value * clamp(0.7 + profile.contractYears * 0.13 + need / 500, 0.72, 1.35), Math.pow(club.reputation, 3) * (isEuropeanClub(club) ? 3_600_000 : 1_150_000)) / 100_000) * 100_000
      : 0;
    return { clubId: club.id, role, score, transferFee };
  }).sort((a, b) => a.score - b.score || a.clubId.localeCompare(b.clubId)).slice(0, clamp(options.count ?? 6, 1, 12));
}

function candidateRole(state: GameState, club: Club): SquadRole {
  return calculateSquadRole(state.overall, club, leagueById(club.leagueId).prestige, Math.max(46, state.managerTrust), state.age);
}
function targetStrength(context: MarketContext) {
  const performanceStep = clamp((context.performanceScore - 58) / 4.5, -7, 8);
  const ageStep = context.careerPhase === "promise" && context.standout ? 2 : context.careerPhase === "veteran" ? -2 : 0;
  return clamp(competitiveStrength(context.sourceClub) + performanceStep + ageStep, 55, 94);
}
function marketRouteAllows(state: GameState, club: Club, context: MarketContext, options: TransferOfferOptions) {
  if (club.id === context.sourceClub.id) return false;
  if (state.activeLoan?.recallOverall != null && club.id === state.currentClubId) return false;
  if (state.betrayedClubIds.includes(club.id)) return false;
  if (options.forceDomestic && club.countryId !== (options.domesticCountryId ?? context.sourceClub.countryId)) return false;
  if (options.forceForeign && !isEuropeanClub(club)) return false;
  if (!options.includeForeign && !options.forceForeign && club.countryId !== context.sourceClub.countryId) return false;
  if (SECOND_DIVISION_LEAGUES.has(context.sourceLeagueId) && club.countryId !== context.sourceClub.countryId) return false;
  if (["brasileirao-c", "brasileirao-d", "league-one", "league-two"].includes(context.sourceLeagueId) && club.countryId !== context.sourceClub.countryId) return false;
  return true;
}
function candidateEligible(state: GameState, club: Club, context: MarketContext, options: TransferOfferOptions) {
  if (!marketRouteAllows(state, club, context, options)) return false;
  const role = candidateRole(state, club);
  const strengthGap = competitiveStrength(club) - competitiveStrength(context.sourceClub);
  if (context.mode === "loan") {
    if (state.contractYears < 1) return false;
    // Nem a seu pedido: clube grande não pede emprestado quem não jogaria lá
    // (e ninguém te manda para um clube muito abaixo do seu nível).
    if (!loanFits(state.overall, competitiveStrength(club))) return false;
    if (context.trigger !== "requested") {
      if (state.age > 29 || role === "reserva") return false;
      if (!context.needsMinutes && !context.requestedExit && context.trigger !== "youth-development") return false;
      if (strengthGap > 4) return false;
    }
  }
  if (state.age >= 35 && isEuropeanClub(club) && strengthGap > 3) return false;
  if (state.overall < 67 && isEuropeanClub(club) && !isEuropeanClub(context.sourceClub)) return false;
  if (role === "reserva" && strengthGap > 8 && !context.standout) return false;
  return true;
}
function candidateScore(state: GameState, club: Club, context: MarketContext, salt: number) {
  const role = candidateRole(state, club);
  const rolePenalty = { estrela: 0, titular: 0.5, rotacao: 2.5, promessa: 3, reserva: 7 }[role];
  const domesticBonus = club.countryId === context.sourceClub.countryId ? 4.8 : 0;
  const regionalBonus = Math.max(-3, -regionAffinity(context.sourceClub.countryId, club));
  const veteranHomeBonus = context.careerPhase === "veteran" && club.countryId === state.academyCountryId ? 5 : 0;
  const buyingPowerPenalty = context.mode === "permanent" && club.reputation <= 2 && state.overall >= 80 ? 8 : 0;
  const noise = seeded(state.seed, salt + CLUBS.indexOf(club) * 29) * 2.4;
  let scoutingStep = 0;
  if (context.mode !== "loan") {
    const confederation = clubConfederation(club);
    const regionalAttention = state.attention.continental[confederation] ?? 0;
    const attention = confederation === clubConfederation(context.sourceClub)
      ? regionalAttention : Math.max(regionalAttention, state.attention.global);
    scoutingStep = Math.min(6, attention / 9);
  }
  return Math.abs(competitiveStrength(club) - targetStrength(context) - scoutingStep) + rolePenalty + buyingPowerPenalty + noise
    - clubPositionNeed(state, club) / 22 - domesticBonus - regionalBonus - veteranHomeBonus;
}

function hasEliteYouthInterest(state: GameState, age = state.age) {
  return age < 23 && state.overall >= 74 && state.attention.global >= 50;
}

function eliteEuropeanClub(club: Club) {
  return club.reputation >= 5 && club.strength >= 88 && isEuropeanClub(club);
}

function showcaseRival(state: GameState, seller: Club, buyer: Club) {
  return state.contractYears > 0 && (
    Boolean(findRivalry(seller.id, buyer.id)) ||
    (seller.reputation >= 4 && seller.strength >= 80 && seller.countryId === buyer.countryId)
  );
}

function arrivalLoanPlan(
  state: GameState,
  buyer: Club,
  context: MarketContext,
  options: TransferOfferOptions = {},
  groupOnly = false,
): ArrivalLoanPlan | undefined {
  if ((context.mode !== "permanent" && context.mode !== "free-agent") || isOnLoan(state)
    || state.age > 22 || buyer.reputation < 3 || buyer.strength < 77) return;
  const recallOverall = buyer.strength - 5;
  const gap = recallOverall - state.overall;
  if (gap <= 0 || gap > 13 || state.potential < recallOverall - 2) return;

  const group = CLUB_GROUPS.find(({ clubIds }) => clubIds.includes(buyer.id));
  const sameGroup = (club: Club) => Boolean(group?.clubIds.includes(club.id));
  // Trava o sorteio por jogador, comprador e janela, mesmo que a lista seja reordenada.
  const roll = seeded(state.seed, state.season * 1361 + CLUBS.indexOf(buyer) * 43 + 19_001);
  if (roll >= (group ? 0.9 : 0.18) || (groupOnly && !group)) return;
  const route = { includeForeign: true, ...options };
  const destinations = (groupOnly || roll >= 0.18 ? GROUP_CLUBS : CLUBS)
    .filter((club) => club.id !== buyer.id && marketRouteAllows(state, club, context, route)
      && club.strength <= buyer.strength - 4 && loanFits(state.overall, club.strength)
      && leagueDivision(club.leagueId) <= 2 && !findRivalry(buyer.id, club.id)
      && (sameGroup(club) || (!groupOnly && roll < 0.18 && club.countryId === buyer.countryId)))
    .sort((a, b) => Number(sameGroup(b)) - Number(sameGroup(a))
      || Number(clubConfederation(b) === clubConfederation(buyer)) - Number(clubConfederation(a) === clubConfederation(buyer))
      || b.strength - a.strength || a.id.localeCompare(b.id));
  const destination = destinations[0];
  if (!destination) return;

  const groupName = sameGroup(destination) ? group?.name : undefined;
  const seasons = gap >= 7 && groupName ? 3 : gap >= 4 ? 2 : 1;
  const destinationSalaryShare = clamp(Math.round((50 - (buyer.strength - destination.strength) * 2) / 5) * 5, 15, 50);
  return { clubId: destination.id, seasons, role: loanSquadRole(candidateRole(state, destination)), recallOverall, groupName, destinationSalaryShare };
}

function groupDevelopmentBuyer(state: GameState, context: MarketContext, options: TransferOfferOptions, allowed: (club: Club) => boolean) {
  if (context.performanceScore < 64 && state.attention.global < 30) return;
  return GROUP_CLUBS.filter((club) => allowed(club)
    && marketRouteAllows(state, club, context, { includeForeign: true, ...options })
    && club.strength >= context.sourceClub.strength + 3 && !showcaseRival(state, clubById(context.sourceClub.id), club)
    && arrivalLoanPlan(state, club, context, options, true))
    .sort((a, b) => b.strength - a.strength)[0];
}

function offerReason(state: GameState, club: Club, role: SquadRole, context: MarketContext): { reason: MarketReason; label: string; text: string } {
  const local = club.countryId === context.sourceClub.countryId;
  const home = club.countryId === state.academyCountryId && !local;
  if (context.mode === "loan") return { reason: "needs-minutes", label: "Mais minutos", text: `${ROLE_TEXT[role]} para você ganhar sequência.` };
  if (context.trigger === "forced-exit") return { reason: "forced-exit", label: "Novo começo", text: `${ROLE_TEXT[role]} em um projeto compatível com seu momento.` };
  if (context.mode === "free-agent") return { reason: "contract-ending", label: "Agente livre", text: `${ROLE_TEXT[role]} sem custo de transferência.` };
  if (home) return { reason: "homecoming", label: "Volta às origens", text: `${ROLE_TEXT[role]} perto de onde sua carreira começou.` };
  if (context.champion) return { reason: "champion", label: "Chega campeão", text: `${ROLE_TEXT[role]} depois de uma temporada vencedora.` };
  if (context.careerPhase === "promise" && context.standout) return { reason: "young-promise", label: "Aposta no futuro", text: `${ROLE_TEXT[role]} para desenvolver seu potencial.` };
  if (context.standout) return { reason: "breakout", label: "Temporada em alta", text: `${ROLE_TEXT[role]} graças ao seu desempenho recente.` };
  if (clubPositionNeed(state, club) >= 72) return { reason: "position-need", label: "Precisam da posição", text: `${ROLE_TEXT[role]} para preencher uma carência do elenco.` };
  if (context.careerPhase === "veteran") return { reason: "veteran-leadership", label: "Experiência", text: `${ROLE_TEXT[role]} para liderar um novo ciclo.` };
  if (context.requestedExit) return { reason: "requested-exit", label: "Saída solicitada", text: `${ROLE_TEXT[role]} depois do seu pedido para mudar.` };
  return { reason: local ? "rebuild" : "career-step", label: local ? "Novo projeto" : "Próximo passo", text: `${ROLE_TEXT[role]} em um clube compatível com sua fase.` };
}
function actualTransferFee(state: GameState, buyer: Club, context: MarketContext, role: SquadRole, salt: number) {
  if (context.mode !== "permanent") return 0;
  const base = marketValue(state.overall, state.age, context.sourceClub, state.reputation, latestSeason(state) ?? undefined);
  const roleFactor = { promessa: 0.88, reserva: 0.8, rotacao: 0.96, titular: 1.08, estrela: 1.2 }[role];
  const raw = base * clamp(0.58 + state.contractYears * 0.15, 0.65, 1.28)
    * clamp(0.78 + context.performanceScore / 180, 0.9, 1.34)
    * (0.9 + clubPositionNeed(state, buyer) / 280) * roleFactor
    * (0.94 + seeded(state.seed, salt + CLUBS.indexOf(buyer) * 37) * 0.14);
  const buyerLimit = Math.max(750_000, Math.pow(buyer.reputation, 3) * (isEuropeanClub(buyer) ? 3_600_000 : 1_150_000));
  return Math.round(Math.min(raw, buyerLimit) / 100_000) * 100_000;
}
function materializeOffer(state: GameState, club: Club, context: MarketContext, salt: number, options?: TransferOfferOptions): TransferOffer {
  // Empréstimo é para jogar: quem te pede emprestado te quer como titular.
  const role = context.mode === "loan" ? loanSquadRole(candidateRole(state, club)) : candidateRole(state, club);
  const contract = createContract(state.overall, state.age, club, state.seed + state.season * 97 + salt + CLUBS.indexOf(club));
  const reason = offerReason(state, club, role, context);
  const arrivalLoan = arrivalLoanPlan(state, club, context, options);
  const contractYears = Math.max(1, contract.years + state.nextContractYearsAdjustment,
    arrivalLoan ? arrivalLoan.seasons + (arrivalLoan.groupName ? 2 : 1) : 0);
  const parentShare = context.mode === "loan" ? clamp(Math.round((44 + (competitiveStrength(club) - competitiveStrength(context.sourceClub)) * 2) / 5) * 5, 20, 75) : 0;
  return {
    id: `${state.season}-${context.sourceClub.id}-${club.id}-${context.mode}`, clubId: club.id,
    fromClubId: context.sourceClub.id, season: state.season, type: context.mode, role,
    reason: reason.reason, reasonLabel: arrivalLoan ? "Plano de desenvolvimento" : reason.label,
    reasonText: arrivalLoan ? "" : reason.text,
    transferFee: actualTransferFee(state, club, context, role, salt),
    annualSalary: context.mode === "loan" ? state.annualSalary : contract.annualSalary,
    contractYears: context.mode === "loan" ? state.contractYears : contractYears,
    loanEndSeason: context.mode === "loan" ? state.season + (seeded(state.seed, state.season * 1301 + salt + CLUBS.indexOf(club) * 17) < 0.5 ? 2 : 1) : 0,
    parentSalaryShare: parentShare, destinationSalaryShare: context.mode === "loan" ? 100 - parentShare : 100,
    expiresSeason: state.season + 1,
    ...(arrivalLoan ? { arrivalLoan } : {}),
  };
}


function currentLoanAgreement(state: GameState): LoanAgreement | null {
  return state.activeLoan ?? (state.loanParentClubId ? {
    id: `legacy-loan-${state.season}`,
    parentClubId: state.loanParentClubId,
    parentLeagueId: state.loanParentLeagueId || clubById(state.loanParentClubId).leagueId,
    destinationClubId: state.currentClubId,
    startSeason: Math.max(0, state.loanEndSeason - 1),
    endSeason: state.loanEndSeason,
    annualSalary: state.annualSalary,
    parentSalaryShare: 50,
    destinationSalaryShare: 50,
    contractYearsAtStart: state.contractYears,
  } : null);
}

export function loanReturnReason(state: GameState): "ended" | "recalled" | null {
  if (!isOnLoan(state)) return null;
  const agreement = state.activeLoan;
  if (state.season >= (agreement?.endSeason ?? state.loanEndSeason)) return "ended";
  if (agreement?.recallOverall != null && state.season > agreement.startSeason && state.overall >= agreement.recallOverall) return "recalled";
  return null;
}

export function loanClubPermanentOffer(state: GameState): { offer: TransferOffer; averageRating: number } | null {
  if (loanReturnReason(state) !== "ended") return null;
  const agreement = currentLoanAgreement(state);
  if (!agreement) return null;

  const loanRecord = state.lastResult?.clubId === agreement.destinationClubId
    ? state.lastResult
    : [...state.history].reverse().find((record) =>
        record.clubId === agreement.destinationClubId &&
        record.season >= agreement.startSeason &&
        record.season < agreement.endSeason,
      );
  if (!loanRecord) return null;

  const performanceScore = loanRecord.performanceScore ?? seasonPerformanceScore(state.position, loanRecord);
  const averageRating = loanRecord.averageRating ?? seasonAverageRating(performanceScore, state.seed, loanRecord.season);
  if (averageRating <= 8.5) return null;

  const parent = clubById(agreement.parentClubId);
  const destination = clubById(agreement.destinationClubId);
  const contractExpired = state.contractYears <= 0;
  const returnedView: GameState = {
    ...state,
    currentClubId: parent.id,
    currentLeagueId: agreement.parentLeagueId || parent.leagueId,
    activeLoan: null,
    loanParentClubId: "",
    loanParentLeagueId: "",
    loanEndSeason: 0,
    pendingTransferMode: "permanent",
    isFreeAgent: contractExpired,
    freeAgentSinceSeason: contractExpired ? state.season : state.freeAgentSinceSeason,
  };
  const mode = contractExpired ? "free-agent" as const : "permanent" as const;
  const context = buildMarketContext(returnedView, {
    mode,
    trigger: contractExpired ? "contract-expired" : "season-end",
  });
  const offer = materializeOffer(state, destination, context, state.season * 563 + 85);
  return {
    averageRating,
    offer: {
      ...offer,
      id: `${agreement.id}-permanent-bid`,
      fromClubId: parent.id,
      reason: "breakout",
      reasonLabel: "Compra após empréstimo",
      reasonText: `Depois de uma média ${averageRating.toFixed(1)} no empréstimo, o ${destination.shortName} quer transformar sua passagem em contrato definitivo.`,
    },
  };
}

export function generateTransferOffers(state: GameState, salt: number, options: TransferOfferOptions = {}) {
  const context = buildMarketContext(state, options);
  const wanted = clamp(options.count ?? (transferMarketProfile(state).extraMarketOffers + 6), 5, 10);
  const pool = CLUBS.filter((club) => candidateEligible(state, club, context, { includeForeign: true, ...options }))
    .sort((a, b) => candidateScore(state, a, context, salt) - candidateScore(state, b, context, salt));
  const priorityCountryId = options.forceDomestic ? (options.domesticCountryId ?? context.sourceClub.countryId) : context.sourceClub.countryId;
  const sourceConfederation = clubConfederation(context.sourceClub);
  const lowOverallRegionalMarket =
    state.overall < 74 &&
    (sourceConfederation === "SOUTH_AMERICA" || sourceConfederation === "EUROPE") &&
    !options.forceDomestic &&
    !options.forceForeign;
  const domesticLimit = lowOverallRegionalMarket
    ? Math.min(2, Math.max(1, Math.floor(wanted / 3)))
    : context.careerPhase === "veteran" ? 4 : 3;
  const domestic = pool.filter((club) => club.countryId === priorityCountryId).slice(0, domesticLimit);
  const regionalStrengthCeiling = Math.max(sourceConfederation === "EUROPE" ? 79 : 77, state.overall + 6);
  const regionalForeign = lowOverallRegionalMarket
    ? pool.filter((club) =>
        club.countryId !== priorityCountryId &&
        clubConfederation(club) === sourceConfederation &&
        competitiveStrength(club) <= regionalStrengthCeiling,
      )
    : [];
  const rest = pool.filter((club) => !domestic.includes(club) && !regionalForeign.includes(club));
  let selected = Array.from(new Set([
    ...domestic,
    ...regionalForeign,
    ...rest,
  ])).slice(0, wanted);
  if (options.forceForeign) selected = rest.filter(isEuropeanClub).slice(0, wanted);
  if (options.forceDomestic) selected = domestic.slice(0, wanted);
  let loanId = "";
  if (context.mode === "permanent" && state.contractYears >= 1 && state.age <= 25 && (context.needsMinutes || context.careerPhase === "promise") && !state.forcedClubExit && !isOnLoan(state)) {
    const loanCandidate = selected.findLast((club) => candidateRole(state, club) !== "reserva" && competitiveStrength(club) <= competitiveStrength(context.sourceClub) + 3 && loanFits(state.overall, competitiveStrength(club)));
    loanId = loanCandidate?.id ?? "";
  }
  let alternativeId = "";
  if (context.mode !== "loan" && !options.forceDomestic && !options.forceForeign && wanted >= 5) {
    const alternatives = pool.filter((club) => !selected.includes(club) && (
      club.countryId === "arabia-saudita" ||
      (club.countryId === state.academyCountryId && club.countryId !== context.sourceClub.countryId) ||
      (competitiveStrength(club) <= competitiveStrength(context.sourceClub) - 6 && candidateRole(state, club) !== "reserva")
    )).slice(0, 12);
    const alternative = alternatives[Math.floor(seeded(state.seed, salt + 7_919) * alternatives.length)];
    if (alternative) {
      alternativeId = alternative.id;
      selected = [...selected.slice(0, Math.max(0, wanted - 1)), alternative];
    }
  }
  const outsideEurope = !isEuropeanClub(context.sourceClub);
  const eliteProspect = hasEliteYouthInterest(state);
  const eliteBuyer = (club: Club) => eliteProspect && eliteEuropeanClub(club)
    && !showcaseRival(state, clubById(context.sourceClub.id), club);
  // Reserva espaço para uma consulta europeia quando o ranking prioriza clubes locais.
  if (
    state.overall >= 72 &&
    (outsideEurope || eliteProspect) &&
    context.mode !== "loan" &&
    !options.forceDomestic &&
    !options.forceForeign &&
    options.includeForeign !== false
  ) {
    const europeanDoors = CLUBS
      .filter((club) =>
        isEuropeanClub(club) &&
        club.id !== context.sourceClub.id &&
        !state.betrayedClubIds.includes(club.id) &&
        (eliteBuyer(club) || (outsideEurope &&
          candidateRole(state, club) !== "reserva" &&
          competitiveStrength(club) <= Math.max(72, state.overall + (context.standout ? 8 : 4) + Math.floor(state.attention.global / 18))
        )) &&
        (state.age < 35 || competitiveStrength(club) <= competitiveStrength(context.sourceClub) + 3)
      )
      .sort((a, b) => Number(eliteBuyer(b)) - Number(eliteBuyer(a))
        || candidateScore(state, a, context, salt + 12_701) - candidateScore(state, b, context, salt + 12_701));
    const doorCount = 1 + Number(seeded(state.seed, salt + 12_733) < 0.38);
    const doors = europeanDoors.slice(0, doorCount);
    if (doors.length) {
      const withoutDoors = selected.filter((club) => !doors.some((door) => door.id === club.id));
      selected = [...withoutDoors.slice(0, Math.max(0, wanted - doors.length)), ...doors];
    }
  }
  const usesCountryFocus = agentCountryRouteActive(state, context);
  if (usesCountryFocus) {
    const focusedWanted = Math.min(wanted, Math.max(1, Math.round(wanted * 0.75)));
    const focused = CLUBS
      .filter((club) => club.countryId === state.agentCountryFocus && club.id !== context.sourceClub.id && !state.betrayedClubIds.includes(club.id))
      .map((club, index) => ({ club, roll: seeded(state.seed, salt + 18_001 + index * 137) }))
      .sort((a, b) => a.roll - b.roll || a.club.id.localeCompare(b.club.id))
      .slice(0, focusedWanted)
      .map(({ club }) => club);
    const focusedIds = new Set(focused.map((club) => club.id));
    const ordinary = selected.filter((club) => !focusedIds.has(club.id) && !state.betrayedClubIds.includes(club.id));
    const fill = pool.filter((club) => !focusedIds.has(club.id) && !ordinary.some((item) => item.id === club.id) && !state.betrayedClubIds.includes(club.id));
    selected = [...focused, ...ordinary, ...fill].slice(0, wanted);
  }
  const groupBuyer = groupDevelopmentBuyer(state, context, options,
    (club) => !usesCountryFocus || club.countryId === state.agentCountryFocus);
  if (groupBuyer) selected = [groupBuyer, ...selected.filter((club) => club.id !== groupBuyer.id)].slice(0, wanted);
  return selected.map((club, index) => {
    const offer = materializeOffer(state, club, club.id === loanId && club.id !== groupBuyer?.id ? { ...context, mode: "loan" } : context, salt + index * 41, options);
    return club.id === alternativeId ? {
      ...offer,
      reason: "alternative-route" as const,
      reasonLabel: club.countryId === "arabia-saudita" ? "Oferta pelo dinheiro" : club.countryId === state.academyCountryId ? "Volta inesperada" : "Rota alternativa",
      reasonText: club.countryId === "arabia-saudita"
        ? "Um salto financeiro fora da rota esportiva óbvia."
        : club.countryId === state.academyCountryId
          ? "Menos prestígio para voltar cedo ao país onde você começou."
          : offer.arrivalLoan ? offer.reasonText : `${ROLE_TEXT[offer.role]} em um projeto abaixo do seu nível atual.`,
    } : offer;
  });
}

/** Propostas espontâneas são resolvidas quando todos os resultados da temporada já são definitivos. */
export function settleSeasonScouting(state: GameState): GameState {
  const record = state.lastResult;
  if (!record || state.attention.lastSettledSeason >= record.season
    || state.pendingBotaoMatches.some((match) => match.season === record.season)) return state;

  const { attention, awards, spotlights } = seasonScouting(state, record);
  const newAwards = awards.filter((award) => !record.awards.includes(award));
  const next = { ...state, attention };
  if (newAwards.length) {
    next.awards += newAwards.length;
    next.awardCabinet = { ...state.awardCabinet };
    for (const award of newAwards) next.awardCabinet[award] = (next.awardCabinet[award] ?? 0) + 1;
    next.lastResult = { ...record, awards: [...record.awards, ...newAwards] };
    next.history = state.history.map((item) => item.season === record.season
      ? { ...item, awards: [...item.awards, ...newAwards] } : item);
  }
  if (state.retireAfterSeason || state.youthLoanDecision || state.forcedAlternativeTransfer
    || state.pendingTransferMode === "loan" || state.forcedFreeAgentUntilSeason > state.season) return next;

  const seller = clubById(state.activeLoan?.parentClubId || state.loanParentClubId || state.currentClubId);
  const origin = clubById(record.clubId);
  const mode = state.contractYears <= 0 ? "free-agent" : "permanent";
  const sellingState = { ...next, currentClubId: seller.id, currentLeagueId: seller.leagueId };
  const context = buildMarketContext(sellingState, { mode });
  const salt = record.season * 1717;
  const international = spotlights.some(({ route }) => route !== "domestic");
  const allowed = (club: Club) => club.id !== seller.id && club.id !== origin.id
    && !state.betrayedClubIds.includes(club.id)
    && (!international || !showcaseRival(state, seller, club));
  const candidates = CLUBS.filter((club) => allowed(club) && leagueDivision(club.leagueId) === 1);
  const bids: TransferOffer[] = [];

  function addBids(spotlight: ScoutingSpotlight, matches: (club: Club) => boolean, count: number, target: number) {
    const chosen = candidates.filter((club) => matches(club) && !bids.some((bid) => bid.clubId === club.id))
      .map((club) => ({
        club,
        score: Math.abs(club.strength - target) - clubPositionNeed(next, club) / 30
          + seeded(next.seed, salt + CLUBS.indexOf(club) * 19) * 3,
      }))
      .sort((a, b) => a.score - b.score)
      .slice(0, Math.min(count, 5 - bids.length));
    for (const { club } of chosen) {
      const offer = materializeOffer(sellingState, club, context, salt + bids.length * 41);
      bids.push({
        ...offer,
        reason: "scouted",
        reasonLabel: spotlight.award ?? `Vitrine: ${spotlight.competition}`,
        reasonText: `A atuação na ${spotlight.competition} chamou a atenção do clube.${offer.arrivalLoan ? "" : ` ${ROLE_TEXT[offer.role]}.`}`,
      });
    }
  }
  if ((international || (!spotlights.length && next.attention.global >= 30 && context.performanceScore >= 64))
    && !bids.some((offer) => offer.arrivalLoan?.groupName)) {
    const buyer = groupDevelopmentBuyer(sellingState, context, {}, (club) =>
      allowed(club) && isEuropeanClub(club) && club.strength >= 85
      && !bids.some((offer) => offer.clubId === club.id));
    if (buyer) bids.unshift({ ...materializeOffer(sellingState, buyer, context, salt),
      reason: "scouted", reasonLabel: "Olheiros do grupo" });
    bids.splice(5);
  }

  for (const spotlight of spotlights) {
    const isChampionsClub = (club: Club) => initialContinentalSlot(club) === "champions";
    const isEuropeanUpgrade = (club: Club) => isEuropeanClub(club) && club.reputation >= 4 && club.strength >= 80
      && (!isEuropeanClub(origin) || club.strength >= origin.strength + 2);
    const eliteProspect = (club: Club) => hasEliteYouthInterest(next, record.age)
      && eliteEuropeanClub(club) && isEuropeanUpgrade(club);
    switch (spotlight.route) {
      case "world-cup": {
        const target = spotlight.award ? 89 : clamp(next.overall + 8, 83, 88);
        addBids(spotlight, (club) => isEuropeanUpgrade(club) && club.strength <= target + 2, 3, target);
        break;
      }
      case "libertadores": {
        addBids(spotlight, eliteProspect, 1, 90);
        const target = clamp(next.overall + 7, 80, 88);
        addBids(spotlight, (club) => isEuropeanUpgrade(club) && club.strength <= target + 2, 2, target);
        addBids(spotlight, (club) => club.countryId === "arabia-saudita" && club.reputation >= 4, 1, 84);
        addBids(spotlight, (club) => clubConfederation(club) === "SOUTH_AMERICA" && club.reputation >= 4
          && club.strength >= origin.strength + 3, 1, clamp(next.overall + 7, 79, 87));
        break;
      }
      case "europa":
      case "champions":
        addBids(spotlight, eliteProspect, 1, 90);
        addBids(spotlight, (club) => isChampionsClub(club) && club.strength >= Math.min(origin.strength, 88), 2,
          clamp(Math.max(origin.strength + 3, next.overall + 5), 84, 90));
        break;
      case "domestic":
        addBids(spotlight, (club) => club.countryId === origin.countryId && club.reputation >= 3
          && club.strength >= origin.strength + 5, 2, clamp(next.overall + 5, 74, 83));
        if (!["brasil", "argentina"].includes(origin.countryId) && origin.strength < 75) {
          addBids(spotlight, (club) => club.countryId !== origin.countryId && clubConfederation(club) === clubConfederation(origin)
            && club.reputation >= 3 && club.strength >= origin.strength + 5 && club.strength <= 77, 1, 74);
        }
        break;
    }
  }
  if (!bids.length) return next;

  const keep = (id: string) => allowed(clubById(id)) && !bids.some((bid) => bid.clubId === id);
  const transferOffers = [...bids.map((bid) => bid.clubId), ...state.transferOffers.filter(keep)].slice(0, 10);
  return {
    ...next,
    transferOffers,
    transferMarketOffers: [...bids, ...state.transferMarketOffers.filter((offer) => transferOffers.includes(offer.clubId) && keep(offer.clubId))],
  };
}

export function materializeTransferOffers(state: GameState, clubIds: string[], salt: number, options: TransferOfferOptions = {}) {
  const context = buildMarketContext(state, options);
  return Array.from(new Set(clubIds)).filter((id) => id && id !== context.sourceClub.id && !state.betrayedClubIds.includes(id)
    && (state.activeLoan?.recallOverall == null || id !== state.currentClubId))
    .map((id, index) => materializeOffer(state, clubById(id), context, salt + index * 41, options));
}
export function buildRenewalOffer(state: GameState): TransferOffer {
  const club = clubById(state.currentClubId || state.academyClubId);
  const context = buildMarketContext(state, { mode: "renewal" });
  const contract = createContract(state.overall, state.age, club, state.seed + state.season * 149);
  return { ...materializeOffer(state, club, context, 149), id: `${state.season}-${club.id}-renewal`, type: "renewal",
    clubId: club.id, fromClubId: club.id, transferFee: 0, annualSalary: contract.annualSalary, contractYears: Math.max(1, contract.years + state.nextContractYearsAdjustment),
    reason: "rebuild", reasonLabel: "Renovação", reasonText: "O clube quer manter você no projeto." };
}
function transferRecord(state: GameState, offer: TransferOffer): TransferRecord {
  return { id: offer.id, season: state.season, age: state.age, playerName: state.name, position: state.position,
    type: offer.type, fromClubId: offer.fromClubId, toClubId: offer.clubId, transferFee: offer.transferFee,
    annualSalary: offer.annualSalary, contractYears: offer.contractYears, role: offer.role, reason: offer.reason };
}

function clubQualifiedForWorldSeason(state: GameState, club: Club) {
  const feeder = clubConfederation(club) === "EUROPE"
    ? "champions-league"
    : clubConfederation(club) === "SOUTH_AMERICA"
      ? "libertadores"
      : clubConfederation(club) === "NORTH_AMERICA"
        ? "concacaf-champions"
        : clubConfederation(club) === "ASIA"
          ? "afc-champions"
          : clubConfederation(club) === "AFRICA"
            ? "caf-champions"
            : null;
  return feeder ? continentalChampionForWorldSeason(state, feeder, state.season) === club.id : false;
}

export function applyAcceptedTransfer(state: GameState, offer: TransferOffer): GameState {
  const buyer = clubById(offer.clubId);
  const source = clubById(offer.fromClubId || state.currentClubId || state.academyClubId);
  const isLoan = offer.type === "loan";
  const isRenewal = offer.type === "renewal";
  const plan = offer.arrivalLoan;
  const destination = plan ? clubById(plan.clubId) : buyer;
  const contractYears = isLoan ? Math.max(2, state.contractYears) : offer.contractYears;
  const annualSalary = isLoan ? state.annualSalary : offer.annualSalary;
  const loanParent = plan ? buyer : source;
  const endSeason = plan ? state.season + plan.seasons : offer.loanEndSeason || state.season + 1;
  const parentLeagueId = plan ? buyer.leagueId : state.currentLeagueId || source.leagueId;
  const squadRole = plan?.role ?? offer.role;
  const startLoan: LoanAgreement | null = plan || isLoan ? {
    id: plan ? `${offer.id}-arrival-loan` : offer.id,
    parentClubId: loanParent.id, parentLeagueId, destinationClubId: destination.id,
    startSeason: state.season, endSeason, annualSalary,
    parentSalaryShare: plan ? 100 - plan.destinationSalaryShare : offer.parentSalaryShare,
    destinationSalaryShare: plan?.destinationSalaryShare ?? offer.destinationSalaryShare,
    contractYearsAtStart: contractYears,
    ...(plan ? { recallOverall: plan.recallOverall } : {}),
  } : null;
  const destinationQualifiedForWorld = clubQualifiedForWorldSeason(state, destination);
  const formerClubIds = new Set([source.id, ...state.history.map((record) => record.clubId), ...state.transferHistory.flatMap((record) => [record.fromClubId, record.toClubId])].filter(Boolean));
  const betrayalTargets = !isLoan && !isRenewal
    ? [...formerClubIds].filter((clubId) => clubId !== buyer.id && Boolean(findRivalry(clubId, buyer.id)))
    : [];
  const betrayedClubIds = Array.from(new Set([...state.betrayedClubIds, ...betrayalTargets]));
  const directRivalry = !isLoan && !isRenewal ? findRivalry(source.id, buyer.id) : undefined;
  const worldPlayers = isRenewal ? state.worldPlayers : ensureClubSquadPlayers(state.worldPlayers, destination.id, state.season, 14);
  const betrayalConference = directRivalry ? buildBetrayalConference(state, source, buyer, directRivalry.nickname) : null;
  const agentCountryRouteConsumed = Boolean(
    state.agentCountryFocus &&
    !isLoan &&
    !isRenewal &&
    (state.contractYears <= 0 || state.isFreeAgent || offer.type === "free-agent")
  );
  const moves = isRenewal ? [] : [transferRecord(state, offer)];
  if (plan && startLoan) moves.push({
    ...moves[0], id: startLoan.id, type: "loan", fromClubId: buyer.id, toClubId: destination.id,
    transferFee: 0, role: squadRole, reason: "needs-minutes",
  });
  const announcements = betrayalTargets.length
    ? [`${state.season}: ${state.name} assinou com ${buyer.shortName} e rompeu de vez com ${betrayalTargets.map((id) => clubById(id).shortName).join(", ")}.`] : [];
  if (plan) announcements.unshift(`${state.season}: ${state.name} assinou por ${contractYears} anos com ${buyer.shortName} e começa no ${destination.shortName} por empréstimo.`);
  const playingOrigin = plan ? clubById(state.currentClubId) : source;
  return {
    ...state, currentClubId: destination.id, currentLeagueId: isRenewal ? state.currentLeagueId : destination.leagueId,
    contractYears, annualSalary,
    squadRole, managerTrust: isRenewal ? Math.max(state.managerTrust, 56) : squadRole === "estrela" ? 68 : squadRole === "titular" ? 59 : 48,
    fanSupport: isRenewal ? state.fanSupport : 50, adaptation: isRenewal ? state.adaptation : initialAdaptation(playingOrigin.countryId, destination.countryId),
    continentalSlot: isRenewal ? state.continentalSlot : initialContinentalSlot(destination),
    worldQualifiedSeason: destinationQualifiedForWorld ? state.season : state.worldQualifiedSeason,
    worldQualifiedClubId: destinationQualifiedForWorld ? destination.id : state.worldQualifiedClubId,
    transferOffers: [], transferMarketOffers: [], transferRequested: false, transferStatus: null,
    renewalDenied: false, forcedClubExit: false, youthLoanDecision: false, reducedOpportunitySeason: 0,
    isFreeAgent: false, freeAgentSinceSeason: 0, pendingTransferMode: "permanent",
    activeLoan: startLoan,
    loanParentClubId: startLoan?.parentClubId ?? "", loanParentLeagueId: startLoan?.parentLeagueId ?? "",
    loanEndSeason: startLoan?.endSeason ?? 0,
    transferHistory: moves.length ? [...state.transferHistory, ...moves] : state.transferHistory,
    ...(plan ? {
      clubCaptain: false,
      abroadSeasons: playingOrigin.countryId === destination.countryId ? state.abroadSeasons : 0,
      currentObjective: createSeasonObjective(positionByKey(state.position), squadRole, state.season, state.seed + state.season),
    } : {}),
    betrayedClubIds,
    agentCountryFocus: agentCountryRouteConsumed ? "" : state.agentCountryFocus,
    nextContractYearsAdjustment: isLoan ? state.nextContractYearsAdjustment : 0,
    worldPlayers,
    pendingPressConference: betrayalConference ?? state.pendingPressConference,
    socialSentiment: directRivalry ? clamp(state.socialSentiment - 7) : state.socialSentiment,
    mediaRelation: directRivalry ? clamp(state.mediaRelation - 4) : state.mediaRelation,
    newsFeed: announcements.length ? [...announcements, ...state.newsFeed].slice(0, 16) : state.newsFeed,
  };
}
export function completeLoanReturn(state: GameState): GameState {
  const reason = loanReturnReason(state);
  const agreement = currentLoanAgreement(state);
  if (!reason || !agreement) return state;
  const parent = clubById(agreement.parentClubId);
  const parentLeagueId = agreement.parentLeagueId || parent.leagueId;
  const destination = clubById(agreement.destinationClubId);
  const contractExpired = state.contractYears <= 0;
  const parentQualifiedForWorld = clubQualifiedForWorldSeason(state, parent);
  const planned = agreement.recallOverall != null;
  const managerTrust = reason === "recalled" ? 56 : 48;
  const squadRole = peneiraGiantRole(state, parent.id, state.overall,
    calculateSquadRole(state.overall, parent, leagueById(parentLeagueId).prestige, managerTrust, state.age));
  const returnNews = reason === "recalled"
    ? `${state.season}: ${parent.shortName} antecipou a volta de ${state.name} após atingir ${agreement.recallOverall} de overall.`
    : `${state.season}: ${state.name} se apresenta ao ${parent.shortName} após o empréstimo no ${destination.shortName}.`;
  const record: TransferRecord = { id: `${agreement.id}-return`, season: state.season, age: state.age, playerName: state.name,
    position: state.position, type: "loan-return", fromClubId: agreement.destinationClubId, toClubId: parent.id,
    transferFee: 0, annualSalary: agreement.annualSalary, contractYears: state.contractYears, role: squadRole, reason: "needs-minutes" };
  const returned: GameState = { ...state, currentClubId: parent.id, currentLeagueId: parentLeagueId,
    worldQualifiedSeason: parentQualifiedForWorld ? state.season : state.worldQualifiedSeason,
    worldQualifiedClubId: parentQualifiedForWorld ? parent.id : state.worldQualifiedClubId,
    activeLoan: null, loanParentClubId: "", loanParentLeagueId: "", loanEndSeason: 0, pendingTransferMode: "permanent",
    youthLoanDecision: false, reducedOpportunitySeason: 0,
    isFreeAgent: contractExpired, freeAgentSinceSeason: contractExpired ? state.season : state.freeAgentSinceSeason,
    transferOffers: [], transferMarketOffers: [], transferStatus: null, forcedClubExit: false,
    managerTrust, squadRole,
    currentObjective: createSeasonObjective(positionByKey(state.position), squadRole, state.season, state.seed + 701),
    ...(planned ? {
      clubCaptain: false, fanSupport: 50, continentalSlot: initialContinentalSlot(parent),
      adaptation: initialAdaptation(destination.countryId, parent.countryId),
      abroadSeasons: destination.countryId === parent.countryId ? state.abroadSeasons : 0,
      worldPlayers: ensureClubSquadPlayers(state.worldPlayers, parent.id, state.season, 14),
      newsFeed: [returnNews, ...state.newsFeed].slice(0, 16),
    } : {}),
    transferHistory: [...state.transferHistory, record] };
  const scouted = state.transferMarketOffers.filter((offer) => offer.reason === "scouted" && offer.fromClubId === parent.id);
  if (contractExpired) {
    const ordinary = generateTransferOffers(returned, state.season * 557, { includeForeign: true, mode: "free-agent", trigger: "contract-expired", count: 8 });
    const offers = [...scouted, ...ordinary.filter((offer) => !scouted.some((bid) => bid.clubId === offer.clubId))].slice(0, 10);
    return { ...returned, transferOffers: offers.map((offer) => offer.clubId), transferMarketOffers: offers };
  }
  if (scouted.length) return { ...returned, transferOffers: scouted.map((offer) => offer.clubId), transferMarketOffers: scouted };
  const hadLegitimateOpenMarket = state.transferRequested || state.forcedAlternativeTransfer || (!state.forcedClubExit && (state.transferOffers.length > 0 || state.transferMarketOffers.length > 0));
  if (!hadLegitimateOpenMarket) return returned;
  const requestedCount = clamp(Math.max(state.transferOffers.length, state.transferMarketOffers.length, 5), 5, 10);
  const offers = generateTransferOffers(returned, state.season * 557 + 31, { includeForeign: true, mode: "permanent", trigger: state.transferRequested ? "requested" : "season-end", count: requestedCount });
  return { ...returned, transferOffers: offers.map((offer) => offer.clubId), transferMarketOffers: offers };
}
export function requestPlayerLoan(state: GameState): GameState {
  if (state.transferCooldownSeason >= state.season || state.isFreeAgent || state.contractYears <= 0 || state.activeLoan || state.loanParentClubId) return state;
  const chance = state.squadRole === "titular" || state.squadRole === "estrela" ? 35 : 100;
  const accepted = chance === 100 || seeded(state.seed, state.season * 1217 + state.transferRequests * 13) * 100 < chance;
  if (!accepted) return { ...state, phase: "transfer-denied", transferRequests: state.transferRequests + 1, transferCooldownSeason: state.season, transferStatus: { success: false, chance, headline: "O clube recusou o empréstimo", text: "A comissão quer manter você no elenco para esta temporada." } };
  const prepared: GameState = { ...state, pendingTransferMode: "loan", transferRequested: true };
  const offers = generateTransferOffers(prepared, state.season * 1223 + state.transferRequests * 13, { includeForeign: true, mode: "loan", trigger: "requested", count: 8 });
  return { ...prepared, phase: "transfer", transferRequests: state.transferRequests + 1, transferCooldownSeason: state.season, transferOffers: offers.map((offer) => offer.clubId), transferMarketOffers: offers, transferStatus: { success: true, chance, headline: "Empréstimo autorizado", text: `O clube aceitou seu pedido. Há ${offers.length} projetos disponíveis.` } };
}

export function resolveTransferRequest(state: GameState, salt: number): TransferRequestDecision {
  const context = buildMarketContext(state, { trigger: "requested" });
  const chance = clamp(Math.round(48 + clamp((context.performanceScore - 55) * 0.55 + (state.reputation - 45) * 0.22, -12, 24)
    + clamp((55 - state.morale) * 0.25 + (52 - state.managerTrust) * 0.2, -8, 16) - clamp(state.contractYears * 7, 0, 28)
    + (state.age >= 33 ? 8 : 0)), 18, 88);
  const accepted = seeded(state.seed, salt) * 100 < chance;
  if (accepted) {
    const prepared = { ...state, transferRequested: true, pendingTransferMode: "permanent" as const };
    const offers = generateTransferOffers(prepared, salt + 19, { includeForeign: true, trigger: "requested", count: 8 });
    return { accepted: true, chance, fanSupportDelta: -8, managerTrustDelta: -12, moraleDelta: 4, offers,
      headline: "A saída foi autorizada", text: `${offers.length} projetos chegaram. Permanecer não é mais uma opção.` };
  }
  return { accepted: false, chance, fanSupportDelta: context.currentRole === "estrela" ? -16 : -10,
    managerTrustDelta: context.sourceClub.reputation >= 4 ? -14 : -9, moraleDelta: -7, offers: [],
    headline: "O clube recusou", text: "O pedido vazou e sua relação com torcida e comissão piorou." };
}

// Adaptadores para eventos, simulações e saves anteriores que ainda usam IDs.
export function selectOffers(state: GameState, count: number, salt: number, options: TransferOfferOptions = {}) {
  return generateTransferOffers(state, salt, { includeForeign: true, ...options, count }).map((offer) => offer.clubId);
}
export function offersFromCountry(state: GameState, countryId: string, count: number, salt: number, excludedIds: string[] = []) {
  return generateTransferOffers(state, salt, { includeForeign: true, forceDomestic: true, domesticCountryId: countryId, count: count + excludedIds.length })
    .map((offer) => offer.clubId).filter((id) => !excludedIds.includes(id)).slice(0, count);
}
export function prioritizeCurrentCountry(state: GameState, salt: number, offers: string[], desiredCount: number) {
  if (desiredCount <= 0) return offers;
  const current = clubById(state.currentClubId || state.academyClubId);
  const local = [...offers.filter((id) => clubById(id).countryId === current.countryId), ...offersFromCountry(state, current.countryId, desiredCount, salt, offers)].slice(0, desiredCount);
  return Array.from(new Set([...local, ...offers])).slice(0, Math.max(5, offers.length));
}
export function selectTransferOffers(state: GameState, salt: number, options: TransferOfferOptions = {}) {
  return generateTransferOffers(state, salt, { includeForeign: true, ...options }).map((offer) => offer.clubId);
}

export const ALTERNATIVE_EXILE_LEAGUES = new Set([
  "liga-uruguaia", "liga-chilena", "liga-colombiana", "liga-paraguaia", "liga-equatoriana", "liga-peruana", "liga-mx", "mls",
  "eredivisie", "primeira", "proleague", "superlig", "swiss-super-league", "austria-bundesliga", "premiership-sco",
  "saudi-pro-league", "j1-league", "k-league", "csl", "brasileirao-b", "championship", "botola-pro",
  "super-league-greece", "liga-boliviana", "liga-futve", "chance-liga",
  "qatar-stars-league", "uae-pro-league", "persian-gulf-pro-league", "tunisia-ligue-1",
  "romania-superliga", "bulgaria-first-league", "cyprus-first-division", "hungary-nb1", "costa-rica-primera", "thai-league-1",
]);
export function selectAlternativeExileOffers(state: GameState, salt: number) {
  if (state.agentCountryFocus && state.contractYears <= 0) {
    return selectTransferOffers(state, salt, { includeForeign: true, trigger: "contract-expired" });
  }
  const source = clubById(state.currentClubId || state.academyClubId);
  const context = buildMarketContext(state);
  return CLUBS.filter((club) => club.id !== source.id && club.countryId !== source.countryId && ALTERNATIVE_EXILE_LEAGUES.has(club.leagueId) && club.reputation <= 3)
    .sort((a, b) => candidateScore(state, a, context, salt) - candidateScore(state, b, context, salt))
    .slice(0, 6).map((club) => club.id);
}
