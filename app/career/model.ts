import type { Confederation, ContinentalSlot, Effect, PositionKey } from "../game-data";
import type { CareerObjective, ObjectiveResult, SquadRole } from "../career-systems";
import type { PlayerAppearance } from "../player-appearance";
import type { BotaoMatchResult } from "../botao/types";
import type { PlayerStoryId } from "../player-stories";
import type { WorldPlayerUniverse } from "./world-player-model";
import type { PressClipping } from "./headlines/model";

export type Phase =
  | "welcome"
  | "identity"
  | "appearance"
  | "nationality"
  | "academy"
  | "formation"
  | "peneira"
  | "story"
  | "youth"
  | "youth-complete"
  | "revelation"
  | "career"
  | "consequence"
  | "botao-final"
  | "botao-result"
  | "season-result"
  | "transfer"
  | "transfer-denied"
  | "retirement-confirm"
  | "summary";

export type CareerAttention = {
  global: number;
  continental: Partial<Record<Confederation, number>>;
  reachedOverall72: boolean;
  lastSettledSeason: number;
};

export type CompetitionId =
  | "domesticLeague"
  | "domesticCup"
  | "domesticSuperCup"
  | "libertadores"
  | "sudamericana"
  | "recopaSudamericana"
  | "mundial"
  | "championsLeague"
  | "uefaSuperCup"
  | "europaLeague"
  | "conferenceLeague"
  | "concacafChampions"
  | "afcChampions"
  | "cafChampions"
  | "campeonesCup";

export type CompetitionResult = {
  id: CompetitionId;
  name: string;
  icon: string;
  stage: string;
  champion: boolean;
};

export type PendingBotaoMatch = {
  id: string;
  source: "club" | "national";
  competitionId: string;
  competitionName: string;
  stageName: string;
  opponentId: string;
  season: number;
  rngChampion: boolean;
  originalStage: string;
  nationalTier?: NationalTier;
  previousOpponentIds?: string[];
  worldCampaign?: boolean;
};

export type StoredBotaoResult = {
  match: PendingBotaoMatch;
  result: BotaoMatchResult;
};

export type TrophyCabinet = {
  domesticLeague: number;
  domesticCup: number;
  domesticSuperCup: number;
  libertadores: number;
  sudamericana: number;
  recopaSudamericana: number;
  mundial: number;
  championsLeague: number;
  uefaSuperCup: number;
  europaLeague: number;
  conferenceLeague: number;
  concacafChampions: number;
  afcChampions: number;
  cafChampions: number;
  campeonesCup: number;
};

export type NationalTier = "none" | "sub17" | "sub20" | "olympic" | "main";

export type NationalRecord = {
  season: number;
  tier: NationalTier;
  name: string;
  icon: string;
  stage: string;
  champion: boolean;
  countryId?: string;
  tournamentStats?: TournamentStats;
};

export type TournamentStats = {
  appearances: number;
  goals: number;
  assists: number;
  groupAppearances: number;
  groupGoals: number;
  groupAssists: number;
  knockoutAppearances: number;
  knockoutGoals: number;
  knockoutAssists: number;
};

export type ChoiceConsequence = {
  choice: string;
  headline: string;
  resultText: string;
  changes: string[];
  luckOutcome: "success" | "failure" | null;
};

export type StoryDecisionChoice = {
  label: string;
  hint: string;
  result: string;
  effect: Effect;
  flag: string;
  transferClubId?: string;
};

export type StoryDecision = {
  id: string;
  storyId: PlayerStoryId;
  chapter: number;
  icon: string;
  kicker: string;
  title: string;
  description: string;
  choices: StoryDecisionChoice[];
};

export type StoryLogEntry = {
  season: number;
  chapter: number;
  decisionId?: string;
  title: string;
  choice: string;
  result: string;
};

export type PressAnswer = {
  label: string;
  tone: "calm" | "bold" | "team";
  toneLabel?: string;
  result: string;
  effect: Effect;
};

export type PressQuestion = {
  id: string;
  question: string;
  context: string;
  answers: PressAnswer[];
};

export type PressConference = {
  kind?: "post-match" | "presentation" | "former-club" | "betrayal";
  matchId: string;
  competitionName: string;
  opponentName: string;
  questionIndex: number;
  questions: PressQuestion[];
};

export type TransferStatus = {
  success: boolean;
  chance: number;
  headline: string;
  text: string;
};

export type PlayerStats = {
  appearances: number;
  goals: number;
  assists: number;
  tackles: number;
  cleanSheets: number;
  goalsConceded: number;
  yellowCards: number;
  redCards: number;
};

export type AttributeKey =
  | "finishing"
  | "longShots"
  | "passing"
  | "crossing"
  | "dribbling"
  | "firstTouch"
  | "pace"
  | "acceleration"
  | "strength"
  | "stamina"
  | "positioning"
  | "vision"
  | "composure"
  | "marking"
  | "tackling"
  | "aerial"
  | "reflexes"
  | "handling"
  | "distribution";

export type PlayerAttributes = Record<AttributeKey, number>;

export type AwardNomination = {
  award: string;
  won: boolean;
  winner: string;
  finalists?: string[];
};

export type TransferMode = "permanent" | "loan";

export type MarketMoveType = "permanent" | "loan" | "free-agent" | "renewal";

export type MarketReason =
  | "breakout"
  | "champion"
  | "young-promise"
  | "needs-minutes"
  | "contract-ending"
  | "requested-exit"
  | "forced-exit"
  | "homecoming"
  | "career-step"
  | "veteran-leadership"
  | "position-need"
  | "rebuild"
  | "alternative-route"
  | "scouted";

export type ArrivalLoanPlan = {
  clubId: string;
  seasons: number;
  role: SquadRole;
  recallOverall: number;
  groupName?: string;
  destinationSalaryShare: number;
};

export type TransferOffer = {
  id: string;
  clubId: string;
  fromClubId: string;
  season: number;
  type: MarketMoveType;
  role: SquadRole;
  reason: MarketReason;
  reasonLabel: string;
  reasonText: string;
  transferFee: number;
  annualSalary: number;
  contractYears: number;
  loanEndSeason: number;
  parentSalaryShare: number;
  destinationSalaryShare: number;
  expiresSeason: number;
  arrivalLoan?: ArrivalLoanPlan;
};

export type TransferRecord = {
  id: string;
  season: number;
  age: number;
  playerName: string;
  position: PositionKey;
  type: MarketMoveType | "loan-return";
  fromClubId: string;
  toClubId: string;
  transferFee: number;
  annualSalary: number;
  contractYears: number;
  role: SquadRole;
  reason: MarketReason;
};

export type LoanAgreement = {
  id: string;
  parentClubId: string;
  parentLeagueId: string;
  destinationClubId: string;
  startSeason: number;
  endSeason: number;
  annualSalary: number;
  parentSalaryShare: number;
  destinationSalaryShare: number;
  contractYearsAtStart: number;
  recallOverall?: number;
};

export type SocialPost = {
  id: string;
  season: number;
  source: "player" | "fans" | "press" | "sponsor";
  author: string;
  text: string;
  likes: number;
  tone: "positive" | "neutral" | "negative";
};

export type SponsorDeal = {
  id: string;
  brand: string;
  startSeason: number;
  endSeason: number;
  annualValue: number;
  signedAtFollowers: number;
  status: "active" | "completed" | "terminated";
};

export type SpecialTraitId =
  | "clinical-finisher"
  | "playmaker"
  | "iron-lungs"
  | "big-game"
  | "leader"
  | "free-kick"
  | "ironman"
  | "versatile"
  | "inconsistent"
  | "injury-prone";

export type CareerRival = {
  id: string;
  name: string;
  position: PositionKey;
  nationality: string;
  age: number;
  overall: number;
  currentClubId: string;
  appearances: number;
  goals: number;
  assists: number;
  awards: number;
  relationship: number;
  custom: boolean;
  active: boolean;
};

export type CustomCharacter = {
  id: string;
  name: string;
  position: PositionKey;
};

export type CustomClubDefinition = {
  replacedClubId: string;
  name: string;
  shortName: string;
  abbr: string;
  primary: string;
  secondary: string;
  badge: string;
};

export type AppSettings = {
  customCharacters: CustomCharacter[];
  customClubs?: CustomClubDefinition[];
  finalMatchMode?: "simulate" | "finals-only" | "play-key-matches";
  botaoGoalLimit?: 0 | 3 | 5;
  botaoHalfSeconds?: 90 | 120 | 180;
  botaoExtraSeconds?: 30 | 45 | 60;
  botaoPenaltyRounds?: 3 | 5;
  characterButtonsEnabled?: boolean;
  /** Partidas de botão com bonecos 3D no lugar dos discos. Só o desenho muda. */
  botao3d?: boolean;
  /**
   * 3D mais leve (sem torcida nem sombra projetada, resolução adaptável). Liga
   * sozinho quando a partida não roda bem; só vale com o Modo 3D ligado.
   */
  botao3dPerformance?: boolean;
  /** O jogador desligou o modo desempenho na mão: a detecção não liga de novo. */
  botao3dPerformanceUserOff?: boolean;
};

export type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type YouthYear = {
  age: number;
  title: string;
  text: string;
  delta: number;
  overall?: number;
};

/** Um ano da base jogado no Scorebobo: a fase sorteada para a idade, as chances gastas e a melhor nota. */
export type YouthPlayYear = {
  /** id de uma fase do Scorebobo (`SCOREBOBO_TRACK` em youth-play.ts). */
  levelId: string;
  /** Jogadas inteiras já começadas neste ano (0..3). */
  chancesUsed: number;
  /** Melhor nota entre as jogadas (0..3). */
  bestStars: number;
  /** O ano ficou para trás em "Simular o resto": conta 0★. */
  skipped?: boolean;
};

/** Como a base foi vivida: simulada (como sempre) ou jogada ano a ano no Scorebobo. */
export type YouthPlay = {
  mode: "simulate" | "play";
  /** Modo play: um por `youthYears`, na mesma ordem. Modo simulate: []. */
  years: YouthPlayYear[];
  /** Ano em jogo; `=== years.length` quando acabou. */
  current: number;
  /** Potencial máximo somado no fim (0..3); null = ainda não aplicado. */
  bonus: number | null;
};

/** Os três jogos da peneira, sempre nesta ordem: rua, quadra de futsal e campo. */
export type PeneiraStage = "street" | "futsal" | "field";

/** Adversário de um jogo da peneira: inventado (rua, quadra) ou um clube de verdade (campo, `clubId`). */
export type PeneiraOpponent = {
  id: string;
  name: string;
  shortName: string;
  abbr: string;
  primary: string;
  secondary: string;
  /** 60..92, a escala dos botões. */
  strength: number;
  /** Clube de verdade do jogo 3. */
  clubId?: string;
  /** Escudo desenhado dos times inventados (formato 0..3 do Bobonline). */
  crest?: 0 | 1 | 2 | 3;
};

export type PeneiraMatchResult = {
  outcome: "win" | "draw" | "loss";
  goalsFor: number;
  goalsAgainst: number;
  playerGoals: number;
  playerAssists: number;
  manOfTheMatch: boolean;
  /** Nota do olheiro (3..10), o que soma para as propostas. */
  rating: number;
  simulated: boolean;
  /** Fechou ou recarregou a página no meio do jogo. */
  walkover?: boolean;
};

export type PeneiraMatch = {
  stage: PeneiraStage;
  opponent: PeneiraOpponent;
  /** Campo do jogo (tema da mesa de botão) e, na rua, qual das três ruas. */
  fieldTheme: string;
  streetVariant?: 0 | 1 | 2;
  /** O jogo começou de verdade: sem resultado ao carregar o save, vira W.O. */
  started: boolean;
  result: PeneiraMatchResult | null;
};

/**
 * Peneira: três jogos contra times do país da base; a soma das notas decide quantos
 * clubes (1 a 3) chamam o jogador. Com 3, um deles é um gigante de fora.
 */
export type Peneira = {
  countryId: string;
  seed: number;
  matches: PeneiraMatch[];
  /** Clubes que chamaram (ids); null enquanto os jogos não acabaram. */
  offers: string[] | null;
  /** Clube escolhido: falta só a apresentação antes da história. */
  chosenClubId: string | null;
};

/** Treino especial da QUADRA: duas fases do Scorebobo sorteadas, 3 jogadas em cada, vale a melhor. */
export type SpecialTraining = {
  season: number;
  levelIds: [string, string];
  chancesUsed: [number, number];
  bestStars: [number, number];
  /** Fase em jogo: 0, 1; 2 = acabou. */
  current: number;
  /** null = em andamento; true = ganhou +1 OVR; false = não ganhou. */
  rewarded: boolean | null;
};

export type SeasonRecord = PlayerStats & {
  age: number;
  season: number;
  clubId: string;
  leagueId?: string;
  position: PositionKey;
  overall: number;
  title: boolean;
  eventTitle: string;
  competitions: CompetitionResult[];
  awards: string[];
  awardNominations: AwardNomination[];
  squadRole: SquadRole;
  objectiveResult: ObjectiveResult | null;
  performanceScore?: number;
  marketValue?: number;
  development?: number;
  followers?: number;
  socialSentiment?: number;
  botaoResults?: StoredBotaoResult[];
  nationalBotaoProductionMatchIds?: string[];
  promotion?: string | null;
  averageRating?: number;
  manOfTheMatchAwards?: number;
  medicalRecord?: MedicalRecord | null;
};

export type SeasonResult = SeasonRecord & {
  resultText: string;
  development: number;
  performanceScore: number;
  europeanSpotlight: number;
  europeanDevelopmentBonus: number;
  breakoutBonus: number;
  marketValue: number;
  calledUp: boolean;
  twist: string | null;
  nationalNote: string | null;
  salaryIncome?: number;
  sponsorIncome?: number;
  livingCost?: number;
  balanceBefore?: number;
  balanceAfter?: number;
  spendableIncome?: number;
  spendableAfter?: number;
};

export type GameState = {
  version: 7;
  attention: CareerAttention;
  phase: Phase;
  seed: number;
  name: string;
  number: number;
  playerAppearance: PlayerAppearance;
  foot: "Direita" | "Esquerda";
  position: PositionKey;
  nationality: string;
  academyCountryId: string;
  academyClubId: string;
  formationId: string;
  archetype: string;
  playerStoryId: PlayerStoryId;
  storyFlags: string[];
  storyLog: StoryLogEntry[];
  pendingStoryDecision: StoryDecision | null;
  revealAge: number;
  youthScore: number;
  youthYears: YouthYear[];
  /** Escolha Simular × Jogar a base e o andamento dos minigames; null = ainda não escolheu (ou save antigo). */
  youthPlay: YouthPlay | null;
  /** Peneira em andamento (ou a que trouxe o jogador); null = escolheu o clube direto. */
  peneira: Peneira | null;
  /** Clube da base que veio da peneira ("" = não veio): o treinador de lá já conhece o jogador. */
  peneiraClubId: string;
  proOffers: string[];
  currentClubId: string;
  currentLeagueId: string;
  age: number;
  season: number;
  overall: number;
  potential: number;
  attributes: PlayerAttributes;
  morale: number;
  fitness: number;
  reputation: number;
  leadership: number;
  money: number;
  spendableMoney: number;
  nationalLevel: number;
  fanSupport: number;
  managerTrust: number;
  discipline: number;
  disciplineHistoryReliable: boolean;
  suspensionMatches: number;
  squadRole: SquadRole;
  clubCaptain: boolean;
  contractYears: number;
  annualSalary: number;
  currentObjective: CareerObjective | null;
  objectivesCompleted: number;
  objectivesFailed: number;
  stats: PlayerStats;
  trophies: number;
  trophyCabinet: TrophyCabinet;
  awards: number;
  awardCabinet: Record<string, number>;
  setbacks: number;
  luckyBreaks: number;
  continentalSlot: ContinentalSlot | null;
  worldQualifiedSeason: number;
  worldQualifiedClubId: string;
  adaptation: number;
  abroadSeasons: number;
  nationalCategory: NationalTier;
  seniorNationalCallUp: boolean;
  nationalCaps: number;
  nationalGoals: number;
  nationalAssists: number;
  nationalCaptain: boolean;
  nationalTrophies: number;
  nationalHistory: NationalRecord[];
  qualifiedNextMajor: boolean;
  currentEventId: string;
  nextEventId: string;
  seenEvents: string[];
  history: SeasonRecord[];
  lastResult: SeasonResult | null;
  lastConsequence: ChoiceConsequence | null;
  pendingBotaoMatches: PendingBotaoMatch[];
  lastBotaoResult: StoredBotaoResult | null;
  pendingPressConference: PressConference | null;
  retireAfterSeason: boolean;
  retirementReturnPhase: Phase;
  transferOffers: string[];
  transferMarketOffers: TransferOffer[];
  transferHistory: TransferRecord[];
  activeLoan: LoanAgreement | null;
  transferRequests: number;
  transferCooldownSeason: number;
  positionChangeCooldownSeason: number;
  transferStatus: TransferStatus | null;
  transferRequested: boolean;
  renewalDenied: boolean;
  forcedClubExit: boolean;
  youthLoanDecision: boolean;
  reducedOpportunitySeason: number;
  forcedAlternativeTransfer: boolean;
  pendingTransferMode: TransferMode;
  loanParentClubId: string;
  loanParentLeagueId: string;
  loanEndSeason: number;
  isFreeAgent: boolean;
  freeAgentSinceSeason: number;
  forcedFreeAgentUntilSeason: number;
  corruptionGuaranteedSeason: number;
  lastCycleShopSeason: number;
  /** Último Treino especial da QUADRA (em andamento ou encerrado); null = nunca treinou. */
  specialTraining: SpecialTraining | null;
  agentCountryFocus: string;
  nextContractYearsAdjustment: -1 | 0 | 1;
  betrayedClubIds: string[];
  traits: SpecialTraitId[];
  rivals: CareerRival[];
  worldPlayers: WorldPlayerUniverse;
  followers: number;
  socialSentiment: number;
  mediaRelation: number;
  lifeBalance: number;
  charityReputation: number;
  activeSponsor: SponsorDeal | null;
  sponsorHistory: SponsorDeal[];
  socialFeed: SocialPost[];
  offFieldMilestones: string[];
  nationalitySwitched: boolean;
  nationalitySwitchInviteUsed: boolean;
  pendingNationalitySwitchTarget: string;
  legacyPoints: number;
  unlockedAchievements: string[];
  economyPurchases: string[];
  newsFeed: string[];
  medicalHistory: MedicalRecord[];
  injuryFreeSeasons: number;
  matchesMissedInjuries: number;
  challengeId: string;
  challengeDate: string;
  /** Capas de jornal, reels, plantões e mesas redondas que a carreira já rendeu (mais antigas primeiro). */
  headlineArchive?: PressClipping[];
  /** Última temporada cujas manchetes já foram lidas (0 = nenhuma). */
  headlinesSeenSeason?: number;
};

export type MedicalRecord = {
  id: string;
  season: number;
  age: number;
  name: string;
  severity: "moderada" | "grave";
  matchesMissed: number;
  recoveryMonths: number;
  recurring: boolean;
  overallImpact: number;
};

export type ChallengeResult = {
  id: string;
  challengeId: string;
  date: string;
  name: string;
  position: PositionKey;
  nationality: string;
  score: number;
  peakOverall: number;
  trophies: number;
  ballonDor: number;
  finishedAt: number;
};

export type MonteCarloCareerSummary = {
  career: number;
  seed: number;
  name: string;
  nationality: string;
  position: PositionKey;
  seasons: number;
  clubs: number;
  peakOverall: number;
  appearances: number;
  goals: number;
  assists: number;
  trophies: number;
  individualAwards: number;
  ballonDor: number;
  worldXi: number;
  worldXiWithoutBallonDor: number;
  ballonDorWithoutProductionAward: number;
  ballonDorWithoutWorldXi: number;
};

export type MonteCarloReport = {
  runs: number;
  seedBase: number;
  totalSeasons: number;
  totalIndividualAwards: number;
  averageIndividualAwards: number;
  averageSeasons: number;
  averagePeakOverall: number;
  averageAppearances: number;
  averageGoals: number;
  averageAssists: number;
  averageTrophies: number;
  careersWithoutTrophies: number;
  careersWithoutAwards: number;
  careersBelow70Peak: number;
  careersAtLeast85Peak: number;
  careersWithFiveBallonDor: number;
  positionBreakdown: Record<PositionKey, {
    careers: number;
    averagePeakOverall: number;
    averageTrophies: number;
    ballonDorCareers: number;
  }>;
  careersWithBallonDor: number;
  totalBallonDor: number;
  totalWorldXi: number;
  worldXiWithoutBallonDor: number;
  ballonDorWithoutProductionAward: number;
  ballonDorWithoutWorldXi: number;
  careerChancePercent: number;
  awardChancePerSeasonPercent: number;
  winners: MonteCarloCareerSummary[];
  bestCareer: MonteCarloCareerSummary;
};

export type AwardTier = "regular" | "elite" | "legendary";

export type AwardPresentation = {
  icon: string;
  tier: AwardTier;
  kicker: string;
  description: string;
};

export type CareerHallEntry = {
  id: string;
  name: string;
  position: PositionKey;
  nationality: string;
  finalClubId: string;
  seasons: number;
  peakOverall: number;
  legacyPoints: number;
  legacyLabel: string;
  trophies: number;
  awards: number;
  ballonDor: number;
  appearances?: number;
  goals: number;
  assists: number;
  finishedAt: number;
  snapshot?: GameState;
};
