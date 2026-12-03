import type { PositionKey } from "../../game-data";

/**
 * Manchetes da carreira: depois de uma temporada memorável, antes do resumo do ano,
 * o mundo reage (capa de jornal, reels, plantão na TV, mesa redonda, rádio...).
 *
 * O domínio (este diretório, sem os textos) roda no pacote da carreira e só decide
 * O QUE aconteceu e QUAIS histórias merecem capa. Os textos (`copy/`) e as telas
 * (`components/career/headlines/`) baixam sob demanda, quando há manchete.
 */

/** Cada história possível. A ordem não importa; a prioridade sai de `triggers.ts`. */
export type HeadlineKind =
  // decisões
  | "finals-hero"
  | "final-hat-trick"
  | "final-penalty-hero"
  | "final-heartbreak"
  | "extra-time-winner"
  | "final-assist-king"
  // taças
  | "treble"
  | "double"
  | "continental-glory"
  | "club-world-champion"
  | "first-title"
  | "promotion-hero"
  | "underdog-title"
  | "homecoming-title"
  // seleção
  | "world-cup-decisive"
  | "world-cup-champion"
  | "world-cup-flop"
  | "national-major-hero"
  | "vs-homeland"
  | "national-derby"
  // ex-clubes e empréstimos
  | "lei-do-ex"
  | "academy-revenge"
  | "betrayal-goal"
  | "loan-rival-strike"
  | "loan-vs-parent"
  | "loan-star"
  // clássicos
  | "derby-thrash"
  | "derby-hat-trick"
  | "derby-final"
  | "derby-ghost"
  | "personal-rival-duel"
  // temporada e marcas
  | "season-record"
  | "career-milestone"
  | "ballon-dor"
  | "golden-shoe"
  | "young-phenom"
  | "ageless"
  | "keeper-wall"
  | "keeper-goal"
  | "defender-scorer"
  | "assist-king"
  // drama e fora de campo
  | "injury-comeback"
  | "serious-injury"
  | "flop-signing"
  | "record-signing"
  | "viral"
  | "scandal-ban"
  | "retirement";

/** Como a notícia chega ao jogador. */
export type HeadlineFormat =
  | "newspaper" // capa de jornal tradicional
  | "tabloid" // jornal popular, letras garrafais, trocadilho
  | "reels" // vídeo vertical das redes
  | "tv" // plantão / telejornal
  | "panel" // mesa redonda de domingo à noite
  | "radio" // narração do gol no rádio
  | "magazine" // capa de revista
  | "phone" // o celular explodindo de notificações
  | "chat"; // grupo da torcida

export const HEADLINE_FORMATS: HeadlineFormat[] = ["newspaper", "tabloid", "reels", "tv", "panel", "radio", "magazine", "phone", "chat"];

/** Tom geral, usado pelos textos genéricos e pelas cores de cada formato. */
export type HeadlineTone = "glory" | "rivalry" | "drama" | "scandal" | "emotion" | "corneta";

/** Uma partida que entra na história: jogada no botão (dado real do save) ou derivada da temporada simulada. */
export type KeyMatch = {
  source: "botao" | "derived";
  competition: string;
  /** "Final", "Semifinal", "1º turno", "2º turno"... */
  stage: string;
  opponentId: string;
  opponentType: "club" | "country";
  /** Mando de campo, quando faz sentido (clássicos da liga). */
  home?: boolean;
  goalsFor: number;
  goalsAgainst: number;
  penaltyFor?: number | null;
  penaltyAgainst?: number | null;
  playerGoals: number;
  playerAssists: number;
  won: boolean;
  draw: boolean;
  decision?: "regulation" | "extra-time" | "penalties" | "goal-limit";
  manOfTheMatch?: boolean;
  /** Minutos (aproximados) dos gols do protagonista. */
  goalMinutes?: number[];
  celebrations?: Array<"celebrate" | "respect">;
  /** O jogador não entrou em campo (jogo derivado): não conta para as histórias dele. */
  absent?: boolean;
};

/**
 * A história escolhida, com todos os fatos de que os textos precisam. Fica guardada
 * no save (arquivo de recortes) para a notícia poder ser reaberta exatamente igual.
 */
export type HeadlineSeed = {
  id: string;
  season: number;
  kind: HeadlineKind;
  family: string;
  format: HeadlineFormat;
  tone: HeadlineTone;
  priority: number;
  /** Clube do protagonista na temporada ("" sem clube). */
  clubId: string;
  /** Seleção do protagonista. */
  countryId: string;
  opponentId?: string;
  opponentType?: "club" | "country";
  /** Clube dono do passe, em histórias de empréstimo. */
  parentClubId?: string;
  competition?: string;
  derby?: { name: string; intensity: number };
  matches: KeyMatch[];
  /** Números da história (gols, assistências, margem, marca...). */
  n: Record<string, number>;
  /** Rótulos extras (prêmio, rival pessoal, cidade...). */
  t: Record<string, string>;
  /** Quantas vezes essa mesma história já saiu na carreira (para o "de novo!"). */
  repeat: number;
  player: { name: string; number: number; position: PositionKey; age: number };
};

/** Recorte arquivado: a capa que saiu e os fatos para reabrir a matéria. */
export type PressClipping = {
  id: string;
  season: number;
  kind: HeadlineKind;
  format: HeadlineFormat;
  kicker: string;
  title: string;
  seed: HeadlineSeed;
};

/** Teto do arquivo de recortes no save (uma carreira de 30 anos com 2 capas por ano cabe com folga). */
export const PRESS_ARCHIVE_LIMIT = 120;
