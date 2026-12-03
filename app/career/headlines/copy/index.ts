import { countryById } from "../../../game-data";
import { clubById } from "../../shared";
import type { HeadlineFormat, HeadlineKind, HeadlineSeed, HeadlineTone } from "../model";
import { buildCopyCtx, choose, fill, rotating } from "./context";
import type { CopyCtx } from "./context";
import { CHAT_FILLER, TICKER_FILLER, TONE_LINES, goalCall } from "./generic";
import {
  CHAT_GROUPS, CHAT_MEMBERS, FAN_HANDLES, MAGAZINES, MAGAZINE_FILLERS, PANEL, PHONE_APPS, RADIO, REELS_ACCOUNTS, REELS_AUDIO, TV,
  paperFor, tabloidFor,
} from "./media";
import type { Masthead } from "./media";
import type { CopyBook, KindCopy } from "./types";

/**
 * Monta a matéria pronta para a tela a partir da semente: escolhe (sempre igual para
 * a mesma semente) as variações de texto, o veículo, os comentários, a enquete...
 * Os textos de cada família ficam num pedaço separado, carregado só quando precisa.
 */

type BookName = "decisions" | "titles" | "national" | "former" | "derby" | "season" | "feats" | "offfield";

export const KIND_BOOK: Record<HeadlineKind, BookName> = {
  "finals-hero": "decisions", "final-hat-trick": "decisions", "final-penalty-hero": "decisions", "final-heartbreak": "decisions",
  "extra-time-winner": "decisions", "final-assist-king": "decisions",
  treble: "titles", double: "titles", "continental-glory": "titles", "club-world-champion": "titles", "first-title": "titles",
  "promotion-hero": "titles", "underdog-title": "titles", "homecoming-title": "titles",
  "world-cup-decisive": "national", "world-cup-champion": "national", "world-cup-flop": "national", "national-major-hero": "national",
  "vs-homeland": "national", "national-derby": "national",
  "lei-do-ex": "former", "academy-revenge": "former", "betrayal-goal": "former", "loan-rival-strike": "former", "loan-vs-parent": "former",
  "loan-star": "former",
  "derby-thrash": "derby", "derby-hat-trick": "derby", "derby-final": "derby", "derby-ghost": "derby", "personal-rival-duel": "derby",
  "season-record": "season", "career-milestone": "season", "ballon-dor": "season", "golden-shoe": "season", "young-phenom": "season",
  ageless: "feats", "keeper-wall": "feats", "keeper-goal": "feats", "defender-scorer": "feats", "assist-king": "feats",
  "injury-comeback": "offfield", "serious-injury": "offfield", "flop-signing": "offfield", "record-signing": "offfield", viral: "offfield",
  "scandal-ban": "offfield", retirement: "offfield",
};

const BOOK_LOADERS: Record<BookName, () => Promise<{ default: CopyBook }>> = {
  decisions: () => import("./kinds/decisions"),
  titles: () => import("./kinds/titles"),
  national: () => import("./kinds/national"),
  former: () => import("./kinds/former"),
  derby: () => import("./kinds/derby"),
  season: () => import("./kinds/season"),
  feats: () => import("./kinds/feats"),
  offfield: () => import("./kinds/offfield"),
};

const bookCache = new Map<BookName, Promise<CopyBook>>();
function loadBook(name: BookName) {
  let pending = bookCache.get(name);
  if (!pending) {
    pending = BOOK_LOADERS[name]().then((module) => module.default);
    // Se o pedaço falhar (rede caiu), a próxima tentativa carrega de novo.
    pending.catch(() => bookCache.delete(name));
    bookCache.set(name, pending);
  }
  return pending;
}

export type StoryTeam = { id: string; type: "club" | "country"; name: string; abbr: string };

export type Story = {
  seed: HeadlineSeed;
  format: HeadlineFormat;
  tone: HeadlineTone;
  kicker: string;
  title: string;
  shout: string;
  subtitle: string;
  lead: string;
  body: string[];
  quote: string;
  voices: Array<{ who: string; text: string }>;
  fans: Array<{ handle: string; text: string; side: "home" | "away"; likes: number }>;
  takes: { hype: string; corneta: string; analysis: string; intro: string };
  poll: { question: string; yes: string; no: string; yesShare: number; votes: number };
  hashtags: string[];
  stats: Array<{ label: string; value: string }>;
  scoreline: null | { left: StoryTeam; right: StoryTeam; leftGoals: number; rightGoals: number; pens: string; competition: string; stage: string };
  dateline: string;
  paper: Masthead;
  tabloid: Masthead;
  tv: { channel: string; show: string; logo: string; anchor: string; reporter: string; lines: string[]; ticker: string[] };
  panel: typeof PANEL;
  radio: { station: string; frequency: string; slogan: string; narrator: string; commentator: string; reporter: string; lines: string[]; call: string[] };
  magazine: { name: string; tagline: string; price: string; issue: number; lines: string[]; fillers: string[] };
  reels: { handle: string; likes: number; views: number; comments: number; shares: number; audio: string };
  chat: { group: string; members: number; messages: Array<{ who: string; text: string; time: string; kind: "text" | "audio" | "link"; seconds?: number }> };
  phone: { time: string; date: string; notifications: Array<{ app: string; title: string; text: string; ago: string }> };
};

export type StoryExtras = {
  /** Outras manchetes da mesma temporada (rodapé da TV, chamadas do jornal). */
  otherTitles?: string[];
  /** Notícias do mundo da carreira (rodapé da TV). */
  ticker?: string[];
};

/** Sorteia `count` itens distintos, na ordem sorteada. */
function sample<T>(items: readonly T[], count: number, ctx: CopyCtx, label: string): T[] {
  const pool = items.map((item, index) => ({ item, key: ctx.rand(`${label}:${index}`) }));
  pool.sort((a, b) => a.key - b.key);
  return pool.slice(0, Math.max(0, count)).map((entry) => entry.item);
}

const compact = (value: number) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1).replace(".", ",")} mi`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(value >= 100_000 ? 0 : 1).replace(".", ",")} mil`;
  return String(value);
};
export { compact as compactNumber };

/** "Bola na Mesa" → "BolaNaMesa": junta as palavras sem perder onde cada uma começa. */
export function hashtag(text: string) {
  return text.split(/[\s'".,!?:;()-]+/).filter(Boolean).map((word, index) => (index ? word[0].toUpperCase() + word.slice(1) : word)).join("");
}

function team(id: string, type: "club" | "country"): StoryTeam {
  if (type === "country") {
    const country = countryById(id);
    return { id, type, name: country.name, abbr: country.abbr };
  }
  const club = clubById(id);
  return { id, type, name: club.shortName, abbr: club.abbr };
}

/** Rótulos dos números de cada história (o que vai no quadro de destaques). */
const STAT_LABELS: Record<string, string> = {
  decisionGoals: "Gols em decisões",
  decisionAssists: "Assistências em decisões",
  matchGoals: "Gols no jogo",
  matchAssists: "Assistências no jogo",
  clubTitles: "Títulos no ano",
  wcGoals: "Gols na Copa",
  wcAssists: "Assistências na Copa",
  wcGames: "Jogos na Copa",
  formerGoals: "Gols em ex-clubes",
  rivalGoals: "Gols no rival",
  parentGoals: "Gols no dono do passe",
  margin: "Diferença no placar",
  derbyGoals: "Gols em clássicos",
  derbyAssists: "Assistências em clássicos",
  previousBest: "Recorde anterior",
  milestone: "Marca na carreira",
  count: "Na estante",
  months: "Meses de recuperação",
  missed: "Jogos fora",
  fee: "Custou (€ milhões)",
  followersMillions: "Seguidores (milhões)",
  banSeasons: "Temporadas de gancho",
  careerGoals: "Gols na carreira",
  careerApps: "Jogos na carreira",
  careerTrophies: "Títulos na carreira",
  clubs: "Clubes",
  rivalGoals_rival: "Gols do rival",
};

const KIND_STATS: Partial<Record<HeadlineKind, string[]>> = {
  "finals-hero": ["decisionGoals", "decisionAssists"],
  "final-hat-trick": ["matchGoals"],
  "final-heartbreak": ["matchGoals"],
  "final-assist-king": ["matchAssists"],
  treble: ["clubTitles"],
  double: ["clubTitles"],
  "world-cup-decisive": ["wcGoals", "wcAssists", "wcGames"],
  "world-cup-champion": ["wcGoals", "wcAssists", "wcGames"],
  "world-cup-flop": ["wcGames", "wcGoals", "wcAssists"],
  "lei-do-ex": ["formerGoals"],
  "academy-revenge": ["formerGoals"],
  "betrayal-goal": ["formerGoals"],
  "loan-rival-strike": ["rivalGoals"],
  "loan-vs-parent": ["parentGoals"],
  "derby-thrash": ["margin", "derbyGoals", "derbyAssists"],
  "derby-hat-trick": ["matchGoals"],
  "season-record": ["previousBest"],
  "career-milestone": ["milestone"],
  "ballon-dor": ["count"],
  "golden-shoe": ["count"],
  "serious-injury": ["months", "missed"],
  "flop-signing": ["fee"],
  "record-signing": ["fee"],
  viral: ["followersMillions"],
  "scandal-ban": ["banSeasons"],
  retirement: ["careerGoals", "careerApps", "careerTrophies", "clubs"],
};

function buildStats(seed: HeadlineSeed): Story["stats"] {
  const keeper = seed.player.position === "GOL";
  const stats: Story["stats"] = [];
  for (const key of KIND_STATS[seed.kind] ?? []) {
    const value = seed.n[key];
    if (value === undefined || (key === "margin" && value <= 0)) continue;
    const label = key === "milestone" && seed.t.metric && seed.t.metric !== "gols" ? "Jogos sem sofrer gol" : STAT_LABELS[key] ?? key;
    stats.push({ label, value: key === "margin" ? `+${value}` : String(value) });
  }
  const season: Story["stats"] = keeper
    ? [{ label: "Sem sofrer gol", value: String(seed.n.clean ?? 0) }, { label: "Jogos", value: String(seed.n.apps ?? 0) }]
    : [{ label: "Gols na temporada", value: String(seed.n.goals ?? 0) }, { label: "Assistências", value: String(seed.n.assists ?? 0) }];
  for (const item of [...season, { label: "Nota média", value: ((seed.n.rating10 ?? 70) / 10).toFixed(1).replace(".", ",") }]) {
    if (stats.length >= 4) break;
    if (!stats.some((stat) => stat.label === item.label)) stats.push(item);
  }
  return stats.slice(0, 4);
}

/** Notificação "Quem: texto" vira remetente + texto; o app sai do conteúdo. */
function toNotification(line: string, index: number): Story["phone"]["notifications"][number] {
  const ago = ["agora", "1 min", "3 min", "8 min", "14 min", "27 min", "1 h", "2 h"][index] ?? "ontem";
  const split = line.match(/^([^:]{2,30}):\s+(.+)$/);
  const title = split?.[1] ?? "";
  const text = (split?.[2] ?? line).replace(/^"(.*)"$/, "$1");
  if (/^(Gramagram|Placar Ao Vivo|Notícias|E-mail|Mensagens)$/.test(title)) return { app: title, title: "", text, ago };
  if (/seguidor|curtid|marcad|coment|visualiza|post|stories|vídeo/i.test(line) && !split) return { app: PHONE_APPS.social, title: "", text, ago };
  if (split) return { app: PHONE_APPS.messages, title, text, ago };
  return { app: PHONE_APPS.news, title: "", text, ago };
}

function callKind(seed: HeadlineSeed): "goal" | "save" | "title" | "name" {
  const match = seed.matches[0];
  if (["treble", "double", "continental-glory", "club-world-champion", "first-title", "underdog-title", "homecoming-title", "world-cup-champion", "national-major-hero", "promotion-hero"].includes(seed.kind)) return "title";
  if (seed.kind === "keeper-wall" || (seed.kind === "final-penalty-hero" && seed.n.keeper)) return "save";
  if (seed.kind === "keeper-goal" || (match && match.playerGoals > 0)) return "goal";
  return "name";
}

/** Monta a história com os textos já carregados. */
export function buildStory(seed: HeadlineSeed, book: CopyBook, extras: StoryExtras = {}): Story {
  const ctx = buildCopyCtx(seed);
  const fn = book[seed.kind];
  if (!fn) throw new Error(`Sem textos para a manchete "${seed.kind}"`);
  const copy: KindCopy = fn(ctx);
  const f = (template: string) => fill(template, ctx);
  const raw = (template: string) => fill(template, ctx, true);
  const one = (items: string[], label: string) => f(choose(items, ctx, label));
  /** Variação seguinte a cada vez que a mesma história volta na carreira. */
  const fresh = (items: string[], label: string) => f(rotating(items, ctx, label));
  const tone = TONE_LINES[seed.tone];
  const club = seed.clubId ? clubById(seed.clubId) : null;
  const match = seed.matches[0] ?? null;
  const national = match?.opponentType === "country" || seed.opponentType === "country";
  const pressCountry = national ? seed.countryId : club?.countryId ?? seed.countryId;
  const heat = Math.max(0.4, Math.min(3, seed.priority / 40));

  const fans: Story["fans"] = [
    ...sample(copy.fans.home, 5, ctx, "fans-home").map((text) => ({ text, side: "home" as const })),
    ...sample(tone.fansHome, 1, ctx, "fans-home-tone").map((text) => ({ text, side: "home" as const })),
    ...sample(copy.fans.away, 3, ctx, "fans-away").map((text) => ({ text, side: "away" as const })),
  ].map((entry, index) => ({
    handle: raw(choose(FAN_HANDLES[entry.side], ctx, `handle:${entry.side}:${index}`)).toLocaleLowerCase("pt-BR").replace(/\s+/g, ""),
    text: raw(entry.text),
    side: entry.side,
    likes: Math.round((entry.side === "home" ? 1800 : 400) * heat * (0.3 + ctx.rand(`likes:${index}`) * 2.4)),
  }));
  // Deixa os de fora intercalados (como num post de verdade), com o mais curtido no topo.
  fans.sort((a, b) => b.likes - a.likes);

  const takeIntro = choose([
    "Boa noite! No {show} de hoje, o assunto é um só: {surname}.",
    "Vamos ao tema que dominou a semana. Mesa, {surname}: exagero ou é tudo isso mesmo?",
    "Boa noite, torcedor! Abrimos o programa com a história de {surname}. Dinei, começa você.",
  ], ctx, "intro").replace("{show}", PANEL.show);

  const poll = choose(copy.poll, ctx, "poll");
  const votes = Math.round(12_000 + 90_000 * heat * ctx.rand("votes"));

  const chatLines = [
    ...sample(copy.chat ?? copy.fans.home, 5, ctx, "chat"),
    ...sample(tone.chat, 2, ctx, "chat-tone"),
  ];
  const filler = choose(CHAT_FILLER, ctx, "chat-filler");
  const members = sample(CHAT_MEMBERS, 7, ctx, "members");
  let minute = 22 * 60 + 40 + Math.floor(ctx.rand("chat-time") * 15);
  const clock = () => {
    minute += 1 + Math.floor(ctx.rand(`tick:${minute}`) * 3);
    return `${String(Math.floor(minute / 60) % 24).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
  };
  const chatOrder: Array<Omit<Story["chat"]["messages"][number], "time">> = [
    { who: members[0], text: raw(filler), kind: "text" },
    { who: members[1], text: "", kind: "link" },
    ...chatLines.map((text, index) => ({ who: members[(index + 2) % members.length], text: raw(text), kind: "text" as const })),
  ];
  chatOrder.splice(4, 0, { who: members[3], text: "", kind: "audio", seconds: 7 + Math.floor(ctx.rand("audio") * 50) });
  // O horário sai depois da ordem pronta, para o áudio no meio da conversa não ficar com a hora da última mensagem.
  const chatMessages: Story["chat"]["messages"] = chatOrder.map((message) => ({ ...message, time: clock() }));

  const notificationLines = [...sample(copy.notifications ?? [], 5, ctx, "notif"), ...sample(tone.notifications, 1, ctx, "notif-tone")];
  const notifications = notificationLines.map((line, index) => toNotification(f(line), index));

  const channel = choose(TV.channels, ctx, "channel");
  const otherTitles = extras.otherTitles ?? [];
  const tickerSource = [...otherTitles, ...(extras.ticker ?? []), ...sample(TICKER_FILLER, 3, ctx, "ticker")];

  const scoreline = match
    ? {
      left: national ? team(seed.countryId, "country") : club ? team(club.id, "club") : team(seed.countryId, "country"),
      right: team(match.opponentId, match.opponentType),
      leftGoals: match.goalsFor,
      rightGoals: match.goalsAgainst,
      pens: ctx.vars.pens,
      competition: match.competition,
      stage: match.stage,
    }
    : null;
  // O placar do aplicativo usa os mesmos lados do placar da matéria (seleção quando foi pela seleção).
  notifications.unshift({
    app: PHONE_APPS.score,
    title: "",
    text: scoreline ? `Fim de jogo: ${scoreline.left.name} ${f("{score}")} ${scoreline.right.name}` : f("Temporada {season} encerrada. Veja o resumo."),
    ago: "agora",
  });

  const magazine = choose(MAGAZINES, ctx, "magazine");
  const handle = choose(REELS_ACCOUNTS, ctx, "reels-account");
  const views = Math.round(220_000 * heat * heat * (0.5 + ctx.rand("views") * 3));

  return {
    seed,
    format: seed.format,
    tone: seed.tone,
    kicker: fresh(copy.kicker, "kicker").toLocaleUpperCase("pt-BR"),
    title: fresh(copy.title, "title"),
    shout: fresh(copy.shout, "shout").toLocaleUpperCase("pt-BR"),
    subtitle: fresh(copy.subtitle, "subtitle"),
    lead: fresh(copy.lead, "lead"),
    body: sample(copy.body, 3, ctx, "body").map(f),
    quote: fresh(copy.quote, "quote"),
    voices: sample(copy.voices ?? [], 2, ctx, "voices").map((voice) => ({ who: f(voice.who), text: f(voice.text) })),
    fans,
    takes: {
      intro: f(takeIntro),
      hype: one(copy.takes.hype, "hype"),
      corneta: one(copy.takes.corneta, "corneta"),
      analysis: one(copy.takes.analysis, "analysis"),
    },
    poll: { question: f(poll.question), yes: f(poll.yes), no: f(poll.no), yesShare: Math.max(5, Math.min(95, poll.yesShare)), votes },
    hashtags: sample(copy.hashtags, 4, ctx, "hashtags").map((tag) => hashtag(raw(tag))).filter(Boolean),
    stats: buildStats(seed),
    scoreline,
    dateline: `${club?.city ?? countryById(seed.countryId).name} · Temporada ${seed.season}`,
    paper: paperFor(pressCountry, ctx.rand("paper")),
    tabloid: tabloidFor(pressCountry, ctx.rand("tabloid")),
    tv: {
      channel: channel.name,
      show: channel.show,
      logo: channel.logo,
      anchor: choose(TV.anchors, ctx, "anchor"),
      reporter: choose(TV.reporters, ctx, "reporter"),
      lines: sample([...(copy.tv ?? []), ...tone.tv], 2, ctx, "tv").map(f),
      ticker: tickerSource.map(f),
    },
    panel: PANEL,
    radio: {
      station: RADIO.station,
      frequency: RADIO.frequency,
      slogan: RADIO.slogan,
      narrator: choose(RADIO.narrators, ctx, "narrator"),
      commentator: choose(RADIO.commentators, ctx, "commentator"),
      reporter: choose(RADIO.reporters, ctx, "radio-reporter"),
      lines: [...sample(copy.radio ?? [], 3, ctx, "radio"), ...sample(tone.radio, 1, ctx, "radio-tone")].map(f),
      call: goalCall(callKind(seed), ctx.vars.surname, ctx.vars.shirt, Math.floor(ctx.rand("stretch") * 6)),
    },
    magazine: {
      ...magazine,
      issue: 300 + (seed.season % 100) * 12 + Math.floor(ctx.rand("issue") * 12),
      lines: sample(copy.cover ?? copy.title, 2, ctx, "cover").map(f),
      fillers: sample(MAGAZINE_FILLERS, 2, ctx, "fillers").map(f),
    },
    reels: {
      handle,
      likes: Math.round(views * (0.06 + ctx.rand("like-rate") * 0.08)),
      views,
      comments: Math.round(views * (0.004 + ctx.rand("comment-rate") * 0.01)),
      shares: Math.round(views * (0.002 + ctx.rand("share-rate") * 0.008)),
      audio: f(choose(REELS_AUDIO, ctx, "audio")),
    },
    chat: { group: raw(choose(copy.chatGroup ?? CHAT_GROUPS, ctx, "group")), members: 180 + Math.floor(ctx.rand("group-size") * 76), messages: chatMessages },
    phone: { time: `${7 + Math.floor(ctx.rand("hour") * 3)}:${String(Math.floor(ctx.rand("min") * 60)).padStart(2, "0")}`, date: `Temporada ${seed.season}`, notifications },
  };
}

/** Carrega o pedaço de textos certo e monta a história. */
export async function loadStory(seed: HeadlineSeed, extras?: StoryExtras): Promise<Story> {
  const book = await loadBook(KIND_BOOK[seed.kind]);
  return buildStory(seed, book, extras);
}

/** Pré-carrega os textos de várias histórias (a edição da temporada inteira de uma vez). */
export async function loadStories(seeds: HeadlineSeed[], extras?: StoryExtras): Promise<Story[]> {
  const titlesFirst = await Promise.all(seeds.map(async (seed) => {
    const book = await loadBook(KIND_BOOK[seed.kind]);
    return { seed, book };
  }));
  // Cada história mostra as outras manchetes da edição no rodapé / nas chamadas.
  const draft = titlesFirst.map(({ seed, book }) => buildStory(seed, book, extras));
  return titlesFirst.map(({ seed, book }, index) => buildStory(seed, book, {
    ...extras,
    otherTitles: draft.filter((_, other) => other !== index).map((story) => story.title),
  }));
}
