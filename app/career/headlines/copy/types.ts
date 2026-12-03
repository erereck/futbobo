import type { HeadlineKind } from "../model";
import type { CopyCtx } from "./context";

/**
 * Textos de um tipo de manchete. Todos os campos são listas de variações; a história
 * sorteia (de forma determinística) uma ou várias. Os textos usam os marcadores de
 * `context.ts` ({surname}, {doClub}, {oOpp}, {score}, {gols:formerGoals}...).
 *
 * Regras de escrita:
 * - Português do Brasil, jeito de imprensa esportiva brasileira. Nada de nome real de
 *   jornalista, jornal, emissora ou programa.
 * - O jogador é sempre tratado no masculino ("o camisa 9", "ele").
 * - Clubes: use os marcadores com artigo ({oOpp}, {doOpp}...), nunca "o {opp}" à mão
 *   (seleções têm artigos diferentes: "a Argentina", "Portugal", "os Estados Unidos").
 * - Não invente números: só os que estão nos marcadores.
 */
export type KindCopy = {
  /** Retranca de 1 a 3 palavras ("LEI DO EX"). */
  kicker: string[];
  /** Manchete de jornal (até ~70 caracteres). */
  title: string[];
  /** Grito de capa popular / legenda curta, até ~26 caracteres ("CARRASCO!"). */
  shout: string[];
  /** Linha fina: uma frase que explica a manchete. */
  subtitle: string[];
  /** Abertura da matéria: 1 ou 2 frases. */
  lead: string[];
  /** Parágrafos da matéria (2 a 4 frases cada). */
  body: string[];
  /** Fala do protagonista, sem aspas. */
  quote: string[];
  /** Outras vozes: técnico, presidente, ex-companheiro, torcedor-símbolo... */
  voices?: Array<{ who: string; text: string }>;
  /** Comentários de torcedores nas redes: do lado dele e do outro lado. */
  fans: { home: string[]; away: string[] };
  /** Mesa redonda: empolgação, corneta e análise. */
  takes: { hype: string[]; corneta: string[]; analysis: string[] };
  /** Enquete na tela (yesShare = % do "sim", 0..100). */
  poll: Array<{ question: string; yes: string; no: string; yesShare: number }>;
  /** Falas do narrador/comentarista em volta do lance (o grito de gol é montado à parte). */
  radio?: string[];
  /** Mensagens do grupo de WhatsApp da torcida. */
  chat?: string[];
  /** Nome do grupo quando a conversa é de outra torcida (ex.: a do dono do passe). */
  chatGroup?: string[];
  /** Notificações no celular dele. */
  notifications?: string[];
  /** Hashtags sem "#". */
  hashtags: string[];
  /** Fala do âncora do telejornal. */
  tv?: string[];
  /** Chamadas de capa de revista. */
  cover?: string[];
};


/**
 * Os textos de um tipo são uma função do contexto, para poder variar com os fatos
 * (venceu ou empatou, um gol ou três, goleiro ou atacante...).
 */
export type CopyFn = (c: CopyCtx) => KindCopy;

/** Um arquivo de textos cobre alguns tipos (é carregado sob demanda, um pedaço por família). */
export type CopyBook = Partial<Record<HeadlineKind, CopyFn>>;
