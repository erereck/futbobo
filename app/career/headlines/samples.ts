import type { HeadlineFormat, HeadlineKind, HeadlineSeed, KeyMatch } from "./model";

// Cenários de exemplo para ver e testar os textos das manchetes (página /prototipo-manchetes,
// testes e scripts/check-headline-copy.mjs). Cada tipo sai em 4 cenários: clube x seleção, com e
// sem clássico com nome, vitória/empate/derrota/pênaltis, goleiro e atacante, nome simples e composto.

const COMMON_N: Record<string, number> = { goals: 21, assists: 9, apps: 44, clean: 6, rating10: 78, overall: 83, age: 26, titles: 2, careerGoals: 143 };

const KIND_N: Record<HeadlineKind, Record<string, number>> = {
  "finals-hero": { decisionGoals: 5, decisionAssists: 1, decisions: 3, decisionWins: 2 },
  "final-hat-trick": { matchGoals: 3 },
  "final-penalty-hero": { keeper: 0 },
  "final-heartbreak": { matchGoals: 2 },
  "extra-time-winner": {},
  "final-assist-king": { matchAssists: 2 },
  treble: { clubTitles: 3 },
  double: { clubTitles: 2, continental: 1 },
  "continental-glory": {},
  "club-world-champion": {},
  "first-title": {},
  "promotion-hero": { playoff: 0 },
  "underdog-title": { gap: 14 },
  "homecoming-title": { seasonsAway: 6 },
  "world-cup-decisive": { wcGoals: 6, wcAssists: 3, wcGames: 7, wcChampion: 1 },
  "world-cup-champion": { wcGoals: 3, wcAssists: 2, wcGames: 7 },
  "world-cup-flop": { wcGoals: 0, wcAssists: 1, wcGames: 4 },
  "national-major-hero": {},
  "vs-homeland": {},
  "national-derby": {},
  "lei-do-ex": { formerGoals: 4, formerClubs: 2, mainGoals: 3, seasonsAtFormer: 2 },
  "academy-revenge": { formerGoals: 2, formerClubs: 1, mainGoals: 2, seasonsAtFormer: 0 },
  "betrayal-goal": { formerGoals: 2 },
  "loan-rival-strike": { rivalGoals: 2 },
  "loan-vs-parent": { parentGoals: 1 },
  "loan-star": {},
  "derby-thrash": { margin: 4, bothWon: 1, derbyGoals: 3, derbyAssists: 1 },
  "derby-hat-trick": { matchGoals: 3 },
  "derby-final": { won: 1 },
  "derby-ghost": {},
  "personal-rival-duel": { rivalOverall: 86, rivalGoals: 19 },
  "season-record": { previousBest: 28 },
  "career-milestone": { milestone: 200 },
  "ballon-dor": { count: 1 },
  "golden-shoe": { count: 2 },
  "young-phenom": {},
  ageless: {},
  "keeper-wall": {},
  "keeper-goal": {},
  "defender-scorer": {},
  "assist-king": {},
  "injury-comeback": {},
  "serious-injury": { months: 7, missed: 31 },
  "flop-signing": { fee: 62 },
  "record-signing": { fee: 95 },
  viral: { followersMillions: 12 },
  "scandal-ban": { banSeasons: 2 },
  retirement: { careerGoals: 388, careerApps: 802, careerSeasons: 19, careerTrophies: 14, ballon: 1, clubs: 6 },
};

const KIND_T: Partial<Record<HeadlineKind, Record<string, string>>> = {
  treble: { titleList: "Brasileirão, Copa do Brasil, Libertadores" },
  double: { titleList: "Brasileirão e Libertadores" },
  "promotion-hero": { promotion: "Acesso conquistado para a Série A!", promotedTo: "Série A" },
  "world-cup-decisive": { stageLabel: "CAMPEÃO" },
  "world-cup-flop": { stageLabel: "Quartas" },
  "lei-do-ex": { secondFormer: "Botafogo" },
  "homecoming-title": { awayClubs: "Porto, Milan e Benfica" },
  "personal-rival-duel": { rival: "Thiago Brandão", rivalPosition: "CA" },
  "career-milestone": { metric: "gols" },
  "injury-comeback": { injury: "Ruptura do ligamento cruzado" },
  "serious-injury": { injury: "Fratura no tornozelo" },
};

const CLUB_KINDS_OPP_COUNTRY = new Set<HeadlineKind>(["world-cup-decisive", "world-cup-champion", "national-major-hero", "vs-homeland", "national-derby"]);
const DERBY_KINDS = new Set<HeadlineKind>(["derby-thrash", "derby-hat-trick", "derby-final", "derby-ghost", "loan-rival-strike", "national-derby", "betrayal-goal"]);
const LOAN_KINDS = new Set<HeadlineKind>(["loan-rival-strike", "loan-vs-parent", "loan-star"]);

function match(overrides: Partial<KeyMatch>): KeyMatch {
  return {
    source: "botao", competition: "Copa do Brasil", stage: "Final", opponentId: "fluminense", opponentType: "club",
    goalsFor: 3, goalsAgainst: 1, penaltyFor: null, penaltyAgainst: null, playerGoals: 2, playerAssists: 1, won: true, draw: false,
    decision: "regulation", manOfTheMatch: true, goalMinutes: [23, 87], ...overrides,
  };
}

/** Cenários de um tipo (4 por tipo: varia resultado, posição, nome e se o adversário é seleção). */
export function sampleSeeds(kind: HeadlineKind, format: HeadlineFormat = "newspaper"): HeadlineSeed[] {
  const national = CLUB_KINDS_OPP_COUNTRY.has(kind);
  const scenarios: Array<{ name: string; position: HeadlineSeed["player"]["position"]; age: number; result: "won" | "draw" | "lost" | "pens"; oppClub: string; oppCountry: string; derby: { name: string; intensity: number } | null; club: string; parent: string; country: string; league: string; cup: string; continental: string }> = [
    { name: "Rafael Moura", position: "CA", age: 26, result: "won", oppClub: "fluminense", oppCountry: "argentina", derby: { name: "Fla-Flu", intensity: 5 }, club: "flamengo", parent: "botafogo", country: "brasil", league: "Brasileirão", cup: "Copa do Brasil", continental: "Libertadores" },
    { name: "Kauã", position: "GOL", age: 19, result: "draw", oppClub: "rangers", oppCountry: "portugal", derby: null, club: "celtic", parent: "benfica", country: "eua", league: "Scottish Premiership", cup: "Scottish Cup", continental: "Champions League" },
    { name: "João Pedro da Silva Júnior", position: "ZAG", age: 37, result: "lost", oppClub: "river-plate", oppCountry: "inglaterra", derby: { name: "Superclásico", intensity: 5 }, club: "boca-juniors", parent: "porto", country: "argentina", league: "Liga Profesional Argentina", cup: "Copa Argentina", continental: "Libertadores" },
    { name: "Davi Albuquerque", position: "MEI", age: 22, result: "pens", oppClub: "sporting", oppCountry: "eua", derby: { name: "Clássico de Lisboa", intensity: 5 }, club: "benfica", parent: "milan", country: "portugal", league: "Primeira Liga", cup: "Taça de Portugal", continental: "Champions League" },
  ];
  return scenarios.map((scenario, index) => {
    const opponentId = national ? scenario.oppCountry : scenario.oppClub;
    const won = scenario.result === "won" || scenario.result === "pens";
    const focus = match({
      opponentId,
      opponentType: national ? "country" as const : "club" as const,
      // Pênaltis só em mata-mata: o cenário de disputa é final da copa nacional.
      competition: national ? "Copa do Mundo" : scenario.result === "pens" ? scenario.cup : index % 2 ? scenario.league : scenario.continental,
      stage: index % 2 && scenario.result !== "pens" ? "2º turno" : "Final",
      goalsFor: scenario.result === "won" ? 4 : scenario.result === "lost" ? 2 : 1,
      goalsAgainst: scenario.result === "won" ? 0 : scenario.result === "lost" ? 3 : 1,
      won, draw: scenario.result === "draw" || scenario.result === "pens",
      penaltyFor: scenario.result === "pens" ? 4 : null,
      penaltyAgainst: scenario.result === "pens" ? 3 : null,
      decision: scenario.result === "pens" ? "penalties" as const : kind === "extra-time-winner" ? "extra-time" as const : "regulation" as const,
      playerGoals: scenario.position === "GOL" ? (kind === "keeper-goal" ? 1 : 0) : 3 - (index % 3),
      goalMinutes: index === 1 ? undefined : [12, 54, 90].slice(0, 3 - (index % 3)),
      source: index === 2 ? "derived" as const : "botao" as const,
    });
    const n: Record<string, number> = { ...COMMON_N, ...(KIND_N[kind] ?? {}), age: scenario.age };
    if (kind === "career-milestone" && scenario.position === "GOL") n.milestone = 100;
    if (kind === "derby-final") n.won = won ? 1 : 0;
    if (kind === "final-penalty-hero") n.keeper = scenario.position === "GOL" ? 1 : 0;
    const t: Record<string, string> = { league: scenario.league, ...(KIND_T[kind] ?? {}) };
    if (kind === "treble") t.titleList = `${scenario.league}, ${scenario.cup}, ${scenario.continental}`;
    if (kind === "double") t.titleList = `${scenario.league} e ${scenario.continental}`;
    if (kind === "career-milestone" && scenario.position === "GOL") t.metric = "jogos sem sofrer gol";
    const withMatch = !(["treble", "double", "first-title", "promotion-hero", "underdog-title", "homecoming-title", "world-cup-flop", "season-record", "career-milestone", "ballon-dor", "golden-shoe", "young-phenom", "ageless", "keeper-wall", "keeper-goal", "defender-scorer", "assist-king", "injury-comeback", "serious-injury", "flop-signing", "record-signing", "viral", "scandal-ban", "retirement", "loan-star"] as HeadlineKind[]).includes(kind)
      && !(index === 3 && (["continental-glory", "club-world-champion", "world-cup-champion", "national-major-hero"] as HeadlineKind[]).includes(kind));
    const hasOpponent = withMatch || (["flop-signing", "record-signing", "loan-star"] as HeadlineKind[]).includes(kind);
    return {
      id: `sample-${kind}-${index}`,
      season: 2031 + index,
      kind,
      family: "sample",
      format,
      tone: "glory",
      priority: 80,
      clubId: index === 3 && kind === "scandal-ban" ? "" : scenario.club,
      countryId: scenario.country,
      opponentId: hasOpponent ? (LOAN_KINDS.has(kind) && kind !== "loan-rival-strike" ? scenario.parent : opponentId) : undefined,
      opponentType: hasOpponent ? (national ? "country" as const : "club" as const) : undefined,
      parentClubId: LOAN_KINDS.has(kind) ? scenario.parent : undefined,
      competition: focus.competition,
      derby: DERBY_KINDS.has(kind) && scenario.derby ? scenario.derby : undefined,
      matches: withMatch ? [focus, match({ ...focus, stage: "1º turno", playerGoals: 1, goalMinutes: [33] })] : [],
      n,
      t,
      repeat: index === 2 ? 1 : 0,
      player: { name: scenario.name, number: [9, 1, 4, 10][index], position: scenario.position, age: scenario.age },
    };
  });
}
