/**
 * Os veículos (todos fictícios) por onde a notícia chega: jornais de cada país, o
 * jornal popular, a emissora do plantão, a mesa redonda de domingo, a rádio, a revista,
 * os perfis de vídeo, os aplicativos do celular e os grupos da torcida.
 */

export type Masthead = {
  name: string;
  tagline: string;
  /** Jornal estrangeiro: a capa ganha o selo "tradução livre". */
  foreign: boolean;
  price: string;
};

type PressFamily = "br" | "pt" | "es" | "en" | "it" | "de" | "fr" | "nl" | "tr" | "world";

const COUNTRY_FAMILY: Record<string, PressFamily> = {
  brasil: "br",
  portugal: "pt", angola: "pt", mocambique: "pt", "cabo-verde": "pt",
  espanha: "es", argentina: "es", uruguai: "es", paraguai: "es", chile: "es", colombia: "es", peru: "es", equador: "es", bolivia: "es",
  venezuela: "es", mexico: "es", "costa-rica": "es", honduras: "es", panama: "es", guatemala: "es", "el-salvador": "es", cuba: "es",
  inglaterra: "en", escocia: "en", "pais-de-gales": "en", irlanda: "en", "irlanda-do-norte": "en", eua: "en", canada: "en", australia: "en",
  "nova-zelandia": "en", "africa-do-sul": "en", nigeria: "en", gana: "en", jamaica: "en",
  italia: "it", "san-marino": "it",
  alemanha: "de", austria: "de", suica: "de",
  franca: "fr", belgica: "fr", senegal: "fr", "costa-do-marfim": "fr", camaroes: "fr", marrocos: "fr", argelia: "fr", tunisia: "fr", monaco: "fr",
  holanda: "nl",
  turquia: "tr",
};

const PAPERS: Record<PressFamily, Array<Omit<Masthead, "foreign">>> = {
  br: [
    { name: "Diário do Gramado", tagline: "O jornal de quem vive de futebol", price: "R$ 4,50" },
    { name: "Tribuna da Bola", tagline: "Desde o primeiro apito", price: "R$ 4,00" },
    { name: "Correio da Arquibancada", tagline: "A voz de quem paga ingresso", price: "R$ 3,50" },
    { name: "Gazeta do Escanteio", tagline: "Futebol todo santo dia", price: "R$ 4,00" },
    { name: "O Matutino Esportivo", tagline: "A notícia antes do treino", price: "R$ 5,00" },
  ],
  pt: [
    { name: "O Relvado", tagline: "Diário desportivo", price: "€ 1,30" },
    { name: "Jornal da Bancada", tagline: "Todos os dias, todos os golos", price: "€ 1,20" },
  ],
  es: [
    { name: "Diario Balón", tagline: "El fútbol, cada mañana", price: "$ 1.200" },
    { name: "El Tablón", tagline: "La voz de la tribuna", price: "$ 900" },
    { name: "Tribuna Deportiva", tagline: "Pasión desde 1931", price: "€ 1,50" },
  ],
  en: [
    { name: "The Daily Terrace", tagline: "Football, first thing", price: "£1.60" },
    { name: "The Touchline", tagline: "Every match. Every morning.", price: "£1.40" },
    { name: "Matchday Herald", tagline: "Est. 1888", price: "$2.00" },
  ],
  it: [
    { name: "Il Pallone Quotidiano", tagline: "Il calcio ogni mattina", price: "€ 1,60" },
    { name: "La Curva", tagline: "Voce del tifo", price: "€ 1,50" },
  ],
  de: [
    { name: "Die Tribüne", tagline: "Fußball. Jeden Tag.", price: "€ 1,80" },
    { name: "Der Abpfiff", tagline: "Das Sportblatt", price: "€ 1,70" },
  ],
  fr: [
    { name: "Le Ballon Rond", tagline: "Le quotidien du football", price: "€ 1,40" },
    { name: "Le Petit Crampon", tagline: "Toute l'actualité du foot", price: "€ 1,30" },
  ],
  nl: [{ name: "De Tribune", tagline: "Dagblad voor voetbal", price: "€ 2,00" }],
  tr: [{ name: "Tribün Gazetesi", tagline: "Futbolun sesi", price: "₺ 15" }],
  world: [
    { name: "World Football Daily", tagline: "The global game, every morning", price: "$2.50" },
    { name: "Global Matchday", tagline: "Football without borders", price: "$2.00" },
  ],
};

const TABLOIDS: Record<"br" | "pt" | "es" | "en" | "it" | "other", string[]> = {
  br: ["O Grito da Geral", "Pá-Pum!", "A Voz da Geral", "Bafafá Esportivo"],
  pt: ["O Berro", "Bancada Popular"],
  es: ["¡Golazo Diario!", "El Bombo"],
  en: ["The Daily Roar", "Terrace Gossip"],
  it: ["Il Boato", "Ultrà Quotidiano"],
  other: ["O Grito da Geral", "Pá-Pum!"],
};

const familyOf = (countryId: string): PressFamily => COUNTRY_FAMILY[countryId] ?? "world";

/** Jornal da casa: o do país do clube (ou da seleção, nas histórias de seleção). */
export function paperFor(countryId: string, pick: number): Masthead {
  const family = familyOf(countryId);
  const list = PAPERS[family];
  return { ...list[Math.floor(pick * list.length) % list.length], foreign: family !== "br" };
}

export function tabloidFor(countryId: string, pick: number): Masthead {
  const family = familyOf(countryId);
  const key = family === "br" || family === "pt" || family === "es" || family === "en" || family === "it" ? family : "other";
  const list = TABLOIDS[key];
  return { name: list[Math.floor(pick * list.length) % list.length], tagline: "O jornal que a torcida lê", price: key === "br" || key === "other" ? "R$ 1,50" : "1,00", foreign: key !== "br" && key !== "other" };
}

export const TV = {
  channels: [
    { name: "Rede Gramado", show: "Gramado Notícias", logo: "RG" },
    { name: "Canal Arquibancada", show: "Arquibancada 24h", logo: "CA" },
    { name: "TV Escanteio", show: "Jornal do Escanteio", logo: "TVE" },
  ],
  anchors: ["Márcia Holanda", "Renato Vilela", "Cris Albuquerque", "Otávio Leme"],
  reporters: ["Lívia Beira-Campo", "Caio Microfone", "Bruna Lateral", "Diego Zona Mista"],
};

/** A mesa redonda de domingo à noite. Cada um tem seu papel. */
export const PANEL = {
  show: "Bola na Mesa",
  channel: "Canal Arquibancada",
  slot: "Domingo, 23h",
  host: { name: "Tadeu Martelo", role: "Apresentador", initials: "TM" },
  pundits: {
    hype: { name: "Dinei Canhão", role: "Ex-atacante", initials: "DC" },
    corneta: { name: "Zé Corneta", role: "Comentarista", initials: "ZC" },
    analysis: { name: "Paula Prancheta", role: "Analista tática", initials: "PP" },
  },
} as const;

export const RADIO = {
  station: "Rádio Geral",
  frequency: "AM 1090",
  slogan: "A voz da arquibancada",
  narrators: ["Juca Trovão", "Valdir Garganta", "Nelsinho Furacão"],
  commentators: ["Prof. Neném Tática", "Celsão do Comentário"],
  reporters: ["Lívia Beira-Campo", "Tonho Microfone"],
};

export const MAGAZINES = [
  { name: "CRAQUE", tagline: "A revista do futebol", price: "R$ 19,90" },
  { name: "GOL DE PLACA", tagline: "Futebol de verdade, todo mês", price: "R$ 17,90" },
  { name: "CAMISA 10", tagline: "Os protagonistas do jogo", price: "R$ 21,90" },
];

/** Chamadas de canto de capa que não são sobre ele (a revista tem outras matérias). */
export const MAGAZINE_FILLERS = [
  "Ranking: as 50 camisas mais bonitas da temporada",
  "Tática: a volta do ponta que dribla",
  "Bastidores: um dia inteiro com um roupeiro",
  "Mercado: quem vale quanto em {season}",
  "Especial: os estádios mais barulhentos do mundo",
  "Teste: que tipo de torcedor você é?",
  "Memória: as finais que ninguém esquece",
];

export const REELS_ACCOUNTS = ["lancedabola", "bolanarede.br", "resenhadebotao", "arquibancada.tv", "golacodiario", "futebolsemfiltro"];

export const REELS_AUDIO = [
  "Som original · narração Rádio Geral",
  "Batida de arquibancada (remix)",
  "Áudio em alta · \"olha o que ele fez\"",
  "Hino da torcida (versão funk)",
  "Som original · {club} TV",
];

/** Nomes dos grupos da torcida (marcadores de clube valem). */
export const CHAT_GROUPS = [
  "{clubAbbr} ATÉ MORRER",
  "Resenha {doClub}",
  "Sócios {doClub} raiz",
  "Arquibancada Norte",
  "Família {club} (oficial)",
  "Pelada de quinta + {club}",
];

export const CHAT_MEMBERS = [
  "Juninho do Bar", "Tia Cida", "Marcão", "Rafa (sócio)", "Dona Neide", "Betinho", "Careca", "Fê", "Pedrão", "Léo da Organizada",
  "Primo Diego", "Vô Zeca", "Carol", "Thiaguinho", "Seu Arlindo", "Bia", "Gordo", "Nando Ingresso",
];

/** Arrobas dos comentários (as com marcador viram a cara do clube). */
export const FAN_HANDLES = {
  home: ["{clubAbbr}_raiz", "fiel_desde_98", "camisa12oficial", "tia.da.geral", "sociotorcedor_{clubAbbr}", "arquibancada.norte", "eu_vi_do_estadio", "cronista.de.bar"],
  away: ["corneteiro_oficial", "secador.profissional", "rival.de.sempre", "anti_{clubAbbr}", "zoeiro.fc", "chorao_do_rival"],
};

export const PHONE_CONTACTS = {
  family: ["Mãe", "Pai", "Vó", "Irmão", "Grupo da família"],
  work: ["Empresário", "Assessoria", "Professor (base)", "Capitão do time", "Preparador físico"],
};

export const PHONE_APPS = { messages: "Mensagens", social: "Gramagram", score: "Placar Ao Vivo", news: "Notícias", mail: "E-mail" };
