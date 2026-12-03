import { POSITIONS, countryById } from "../../../game-data";
import { clubById, seeded } from "../../shared";
import type { HeadlineSeed, KeyMatch } from "../model";

/**
 * Contexto de texto de uma manchete: nomes com o artigo certo ("do Flamengo",
 * "da Argentina", "de Portugal", "dos Estados Unidos"), placar, números por extenso.
 *
 * Os textos usam marcadores entre chaves, por exemplo:
 *   "{surname} castiga {oOpp} e a torcida {doClub} vai à loucura"
 *   "{golsExt:matchGoals} no {derby}"
 * `fill` troca cada marcador; um marcador desconhecido fica visível (o teste acusa).
 */

const MASC_COUNTRIES = new Set([
  "brasil", "uruguai", "chile", "paraguai", "equador", "peru", "mexico", "canada", "panama", "pais-de-gales", "japao", "uzbequistao",
  "ira", "catar", "iraque", "marrocos", "senegal", "egito", "gana", "mali", "kosovo", "montenegro", "haiti", "kuwait", "bahrein", "vietna",
  "libano", "benim", "quenia", "suriname", "nepal", "butao", "bangladesh", "azerbaijao", "cazaquistao", "gabao", "zimbabue", "burkina-faso",
  "vaticano", "luxemburgo", "liechtenstein", "taiti",
]);
const NO_ARTICLE_COUNTRIES = new Set([
  "portugal", "israel", "angola", "mocambique", "cabo-verde", "malta", "andorra", "san-marino", "gibraltar", "chipre", "honduras", "fiji",
  "trinidad-e-tobago", "curacao", "vanuatu", "oma", "uganda", "el-salvador", "camaroes", "singapura", "cuba", "monaco",
]);
const MASC_PLURAL_COUNTRIES = new Set(["eua", "emirados-arabes"]);
const FEM_PLURAL_COUNTRIES = new Set(["filipinas", "ilhas-salomao", "ilhas-faroe"]);

type Article = "o" | "a" | "os" | "as" | "";

export function countryArticle(id: string): Article {
  if (MASC_PLURAL_COUNTRIES.has(id)) return "os";
  if (FEM_PLURAL_COUNTRIES.has(id)) return "as";
  if (NO_ARTICLE_COUNTRIES.has(id)) return "";
  if (MASC_COUNTRIES.has(id)) return "o";
  return "a";
}

export function competitionArticle(name: string): Article {
  if (/^(Jogos)/.test(name)) return "os";
  if (/^(Eliminat)/.test(name)) return "as";
  if (/^(Brasileir|Mundial|Campeonato|Torneio|Troféu|Trophée|Community Shield|Clausura|Apertura|Scudetto)/.test(name)) return "o";
  return "a";
}

const CONTRACT: Record<string, Record<Article, string>> = {
  de: { o: "do", a: "da", os: "dos", as: "das", "": "de" },
  em: { o: "no", a: "na", os: "nos", as: "nas", "": "em" },
  a: { o: "ao", a: "à", os: "aos", as: "às", "": "a" },
  por: { o: "pelo", a: "pela", os: "pelos", as: "pelas", "": "por" },
};

/** "do Flamengo", "na Argentina", "pelo Brasil", "contra Portugal". */
function withArticle(article: Article, name: string) {
  const forms = {
    o: article ? `${article} ${name}` : name,
    de: `${CONTRACT.de[article]} ${name}`,
    em: `${CONTRACT.em[article]} ${name}`,
    a: `${CONTRACT.a[article]} ${name}`,
    por: `${CONTRACT.por[article]} ${name}`,
    contra: article ? `contra ${article} ${name}` : `contra ${name}`,
  };
  return forms;
}

const NUMBER_WORDS = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove", "vinte"];
const NUMBER_WORDS_FEM = ["zero", "uma", "duas", ...NUMBER_WORDS.slice(3)];
export const numberWord = (value: number, feminine = false) => (value >= 0 && value <= 20 ? (feminine ? NUMBER_WORDS_FEM : NUMBER_WORDS)[value] : String(value));
export const plural = (value: number, one: string, many: string) => `${value} ${value === 1 ? one : many}`;
const pluralWords = (value: number, one: string, many: string, feminine = false) => `${numberWord(value, feminine)} ${value === 1 ? one : many}`;

const POSITION_WORD: Record<string, string> = {
  GOL: "goleiro", LD: "lateral", ZAG: "zagueiro", LE: "lateral", VOL: "volante", MC: "meio-campista", MEI: "meia",
  MD: "meia", ME: "meia", PD: "ponta", PE: "ponta", CA: "centroavante",
};

/** Apelido de imprensa, sorteado uma vez por carreira (posição + idade). */
const NICKNAMES: Record<string, string[]> = {
  GOL: ["o Paredão", "o Muralha", "o Gato", "São {surname}", "o Mãos de Tesoura"],
  defesa: ["o Xerife", "o Pitbull", "o General", "o Monstro da Zaga", "o Zagueiro-Artilheiro"],
  VOL: ["o Cão de Guarda", "o Carregador de Piano", "o Pulmão", "o Leão do Meio"],
  meio: ["o Maestro", "o Professor", "o Mago", "o Camisa {shirt}", "o Arquiteto"],
  ataque: ["o Matador", "o Artilheiro", "o Pistoleiro", "o Fenômeno", "o Rei da Área", "o Predador"],
  PD: ["o Raio", "o Foguete", "o Driblador", "o Ponta Endiabrado"],
  PE: ["o Raio", "o Foguete", "o Driblador", "o Ponta Endiabrado"],
};

export type CopyCtx = {
  vars: Record<string, string>;
  seed: HeadlineSeed;
  /** Partida em foco (a primeira da história), se houver. */
  match: KeyMatch | null;
  /** Sorteio determinístico dentro da história. */
  rand: (label: string) => number;
};

function hash(text: string) {
  let value = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

export function scoreText(match: KeyMatch) {
  return `${match.goalsFor} × ${match.goalsAgainst}`;
}

export function pensText(match: KeyMatch) {
  return match.penaltyFor !== null && match.penaltyFor !== undefined && match.penaltyAgainst !== null && match.penaltyAgainst !== undefined
    ? `${match.penaltyFor} × ${match.penaltyAgainst} nos pênaltis`
    : "";
}

/** Nome de imprensa: o último sobrenome (ou o nome, quando só há um). */
export function pressSurname(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? "Ele";
  const last = parts[parts.length - 1];
  const connector = parts[parts.length - 2]?.toLocaleLowerCase("pt-BR");
  if (["júnior", "junior", "jr.", "neto", "filho", "sobrinho"].includes(last.toLocaleLowerCase("pt-BR"))) return `${parts[parts.length - 2]} ${last}`;
  if (["de", "da", "do", "dos", "das"].includes(connector ?? "")) return `${parts[parts.length - 2]} ${last}`;
  return last;
}

export function buildCopyCtx(input: HeadlineSeed): CopyCtx {
  // Gols e assistências da partida em foco valem como números da história em qualquer tipo que tenha partida.
  const focus = input.matches[0];
  const seed: HeadlineSeed = focus
    ? { ...input, n: { matchGoals: focus.playerGoals, matchAssists: focus.playerAssists, ...input.n } }
    : input;
  const rand = (label: string) => seeded(hash(seed.id), hash(label) % 100_003);
  const club = seed.clubId ? clubById(seed.clubId) : null;
  const country = countryById(seed.countryId);
  const match = seed.matches[0] ?? null;
  const opponentIsCountry = seed.opponentType === "country";
  const opponentClub = seed.opponentId && !opponentIsCountry ? clubById(seed.opponentId) : null;
  const opponentCountry = seed.opponentId && opponentIsCountry ? countryById(seed.opponentId) : null;
  const parent = seed.parentClubId ? clubById(seed.parentClubId) : null;
  const name = seed.player.name || "Você";
  const first = name.trim().split(/\s+/)[0] || name;
  const surname = pressSurname(name);
  const position = POSITIONS.find((item) => item.key === seed.player.position);
  const zone = position?.zone ?? "meio";
  const nickPool = NICKNAMES[seed.player.position] ?? NICKNAMES[zone] ?? NICKNAMES.meio;
  const youngNick = seed.player.age <= 20 ? ["a Joia", "o Menino de Ouro", "o Garoto"] : seed.player.age >= 35 ? ["o Vovô Garoto", "o Eterno", "o Veterano"] : [];
  const nickRaw = [...nickPool, ...youngNick][Math.floor(seeded(hash(name), 77) * (nickPool.length + youngNick.length))] ?? "o Craque";

  const clubForms = withArticle(club ? "o" : "", club?.shortName ?? "time");
  const countryForms = withArticle(countryArticle(country.id), country.name);
  const oppName = opponentClub?.shortName ?? opponentCountry?.name ?? "adversário";
  const oppForms = withArticle(opponentClub ? "o" : opponentCountry ? countryArticle(opponentCountry.id) : "o", oppName);
  const parentForms = withArticle("o", parent?.shortName ?? "clube");
  const competition = seed.competition || match?.competition || seed.t.league || "temporada";
  const compForms = withArticle(competitionArticle(competition), competition);
  const derbyName = seed.derby?.name ?? "";
  const derbyLabel = derbyName
    ? /^(o |a |os |as )/.test(derbyName) ? derbyName.replace(/^(o|a|os|as) /, "") : derbyName
    : "clássico";
  const minute = match?.goalMinutes?.length ? match.goalMinutes[match.goalMinutes.length - 1] : 0;
  const rating = (seed.n.rating10 ?? 70) / 10;

  const vars: Record<string, string> = {
    player: name,
    first,
    surname,
    nick: nickRaw.replace("{surname}", surname).replace("{shirt}", String(seed.player.number)),
    shirt: String(seed.player.number),
    pos: position ? POSITION_WORD[position.key] ?? position.name.toLocaleLowerCase("pt-BR") : "jogador",
    posName: position?.name ?? "Jogador",
    age: String(seed.player.age),
    season: String(seed.season),
    // clube do jogador
    club: club?.shortName ?? "time",
    clubFull: club?.name ?? "time",
    clubAbbr: club?.abbr ?? "",
    oClub: clubForms.o,
    doClub: clubForms.de,
    noClub: clubForms.em,
    aoClub: clubForms.a,
    peloClub: clubForms.por,
    clubCity: club?.city ?? country.name,
    // seleção do jogador
    country: country.name,
    oCountry: countryForms.o,
    doCountry: countryForms.de,
    noCountry: countryForms.em,
    peloCountry: countryForms.por,
    aoCountry: countryForms.a,
    demonym: country.demonym,
    // adversário
    opp: oppName,
    oOpp: oppForms.o,
    doOpp: oppForms.de,
    noOpp: oppForms.em,
    aoOpp: oppForms.a,
    peloOpp: oppForms.por,
    contraOpp: oppForms.contra,
    oppCity: opponentClub?.city ?? opponentCountry?.name ?? "",
    // dono do passe (empréstimo)
    parent: parent?.shortName ?? "clube",
    parentAbbr: parent?.abbr ?? "",
    oParent: parentForms.o,
    doParent: parentForms.de,
    noParent: parentForms.em,
    aoParent: parentForms.a,
    peloParent: parentForms.por,
    // competição
    comp: competition,
    aComp: compForms.o,
    daComp: compForms.de,
    naComp: compForms.em,
    // clássico
    derby: derbyLabel,
    // placar da partida em foco
    score: match ? scoreText(match) : "",
    pens: match ? pensText(match) : "",
    stage: match?.stage ?? "",
    minute: minute ? `aos ${minute} minutos` : "",
    minuteN: minute ? String(minute) : "",
    // temporada
    goalsText: plural(seed.n.goals ?? 0, "gol", "gols"),
    assistsText: plural(seed.n.assists ?? 0, "assistência", "assistências"),
    appsText: plural(seed.n.apps ?? 0, "jogo", "jogos"),
    cleanText: plural(seed.n.clean ?? 0, "jogo sem sofrer gol", "jogos sem sofrer gol"),
    rating: rating.toFixed(1).replace(".", ","),
    matchGoals: match ? plural(match.playerGoals, "gol", "gols") : "",
    matchGoalsExt: match ? pluralWords(match.playerGoals, "gol", "gols") : "",
    matchAssists: match ? plural(match.playerAssists, "assistência", "assistências") : "",
    deNovo: seed.repeat > 0 ? "de novo" : "",
    vezes: seed.repeat > 0 ? `pela ${seed.repeat + 1}ª vez` : "pela primeira vez",
  };
  return { vars, seed, match, rand };
}

const TOKEN = /\{([a-zA-Z]+)(?::([a-zA-Z0-9]+))?\}/g;

/** Primeira letra de cada frase em maiúscula ("o Grêmio venceu. o Inter..." → "O Grêmio venceu. O Inter..."). */
export function sentenceCase(text: string) {
  return text.replace(/(^|[.!?]\s+)([a-zà-ú])/g, (_, before: string, letter: string) => before + letter.toLocaleUpperCase("pt-BR"));
}

/**
 * Troca os marcadores. `{n:chave}` número cru, `{ext:chave}` por extenso, `{gols:chave}` "3 gols", `{t:chave}` rótulo.
 * Por padrão acerta as maiúsculas das frases; `raw` deixa como está (arrobas, hashtags).
 */
export function fill(template: string, ctx: CopyCtx, raw = false): string {
  const text = fillTokens(template, ctx);
  return raw ? text : sentenceCase(text);
}

function fillTokens(template: string, ctx: CopyCtx): string {
  return template.replace(TOKEN, (whole, key: string, arg?: string) => {
    if (arg) {
      const value = ctx.seed.n[arg];
      switch (key) {
        case "n": return value === undefined ? whole : String(value);
        case "ext": return value === undefined ? whole : numberWord(value);
        case "extf": return value === undefined ? whole : numberWord(value, true);
        case "gols": return value === undefined ? whole : plural(value, "gol", "gols");
        case "golsExt": return value === undefined ? whole : pluralWords(value, "gol", "gols");
        case "assist": return value === undefined ? whole : plural(value, "assistência", "assistências");
        case "jogos": return value === undefined ? whole : plural(value, "jogo", "jogos");
        case "t": return ctx.seed.t[arg] ?? whole;
        default: return whole;
      }
    }
    return ctx.vars[key] ?? whole;
  }).replace(/\s{2,}/g, " ").replace(/\s+([,.!?:])/g, "$1").trim();
}

/** Escolha determinística numa lista de textos. */
export function choose<T>(items: readonly T[], ctx: CopyCtx, label: string): T {
  return items[Math.floor(ctx.rand(label) * items.length) % items.length];
}

/**
 * Para os textos que o jogador lê de cara (título, chapéu, grito, linha fina, abertura, aspas):
 * a mesma história, quando volta na carreira, sai com a variação seguinte. O ponto de partida
 * é fixo por jogador e tipo, e `repeat` (quantas vezes já saiu) anda a lista, então nada se
 * repete até as variações acabarem.
 */
export function rotating<T>(items: readonly T[], ctx: CopyCtx, label: string): T {
  const start = hash(`${ctx.seed.player.name}|${ctx.seed.kind}|${label}`);
  return items[(start + Math.max(0, ctx.seed.repeat ?? 0)) % items.length];
}
