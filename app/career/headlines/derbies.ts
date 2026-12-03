import { CLUBS } from "../../game-data";
import type { Club } from "../../game-data";
import { RIVALRIES } from "../../mega-expansion";

/**
 * Clássicos para as manchetes. Três camadas, da mais forte para a mais fraca:
 * 1. rivalidades com nome (as da carreira, em `mega-expansion`, mais as daqui);
 * 2. clubes da mesma cidade na mesma liga (dérbi local);
 * 3. no Brasil, clubes do mesmo estado na mesma liga (clássico estadual).
 *
 * As rivalidades extras moram aqui, e não em `RIVALRIES`, de propósito: lá elas
 * também ligam eventos de proposta do rival e a "traição", que têm outro peso.
 */

export type Derby = {
  name: string;
  intensity: 1 | 2 | 3 | 4 | 5;
  kind: "named" | "city" | "state";
};

const EXTRA_DERBIES: Array<{ clubIds: [string, string]; name: string; intensity: 1 | 2 | 3 | 4 | 5 }> = [
  // América do Sul
  { clubIds: ["boca-juniors", "river-plate"], name: "Superclásico", intensity: 5 },
  { clubIds: ["racing-club", "independiente"], name: "Clásico de Avellaneda", intensity: 5 },
  { clubIds: ["rosario-central", "newells"], name: "Clásico rosarino", intensity: 5 },
  { clubIds: ["estudiantes-lp", "gimnasia-lp"], name: "Clásico platense", intensity: 4 },
  { clubIds: ["san-lorenzo", "huracan"], name: "Clásico de barrio", intensity: 4 },
  { clubIds: ["talleres", "belgrano"], name: "Clásico cordobés", intensity: 4 },
  { clubIds: ["penarol", "nacional-uru"], name: "Clásico uruguaio", intensity: 5 },
  { clubIds: ["olimpia", "cerro-porteno"], name: "Superclásico paraguaio", intensity: 5 },
  { clubIds: ["colo-colo", "u-de-chile"], name: "Superclásico chileno", intensity: 5 },
  { clubIds: ["universitario", "alianza-lima"], name: "Clásico peruano", intensity: 5 },
  { clubIds: ["barcelona-sc", "emelec"], name: "Clásico del Astillero", intensity: 5 },
  { clubIds: ["atletico-nacional", "independiente-medellin"], name: "Clásico paisa", intensity: 4 },
  { clubIds: ["millonarios", "santa-fe"], name: "Clásico capitalino", intensity: 4 },
  { clubIds: ["america-cali", "deportivo-cali"], name: "Clásico vallecaucano", intensity: 4 },
  { clubIds: ["bolivar", "the-strongest"], name: "Clásico paceño", intensity: 4 },
  { clubIds: ["caracas-fc", "deportivo-la-guaira"], name: "Clássico de Caracas", intensity: 3 },
  // Brasil (divisões de acesso)
  { clubIds: ["ceara", "fortaleza"], name: "Clássico-Rei", intensity: 5 },
  { clubIds: ["sport", "nautico"], name: "Clássico dos Clássicos", intensity: 4 },
  { clubIds: ["sport", "santa-cruz"], name: "Clássico das Multidões", intensity: 4 },
  { clubIds: ["remo", "paysandu"], name: "Re-Pa", intensity: 5 },
  { clubIds: ["goias", "vila-nova"], name: "Clássico goiano", intensity: 4 },
  { clubIds: ["avai", "figueirense"], name: "Clássico da Ilha", intensity: 4 },
  { clubIds: ["guarani", "ponte-preta"], name: "Dérbi Campineiro", intensity: 4 },
  { clubIds: ["america-mg", "atletico-mg"], name: "Clássico das Multidões mineiro", intensity: 3 },
  { clubIds: ["juventude", "caxias"], name: "Ca-Ju", intensity: 3 },
  { clubIds: ["palmeiras", "santos"], name: "Clássico da Saudade", intensity: 3 },
  // Europa
  { clubIds: ["celtic", "rangers"], name: "Old Firm", intensity: 5 },
  { clubIds: ["liverpool", "everton"], name: "Dérbi de Merseyside", intensity: 4 },
  { clubIds: ["newcastle", "sunderland"], name: "Dérbi Tyne-Wear", intensity: 5 },
  { clubIds: ["man-utd", "leeds"], name: "Dérbi das Rosas", intensity: 4 },
  { clubIds: ["aston-villa", "birmingham"], name: "Dérbi da Segunda Cidade", intensity: 4 },
  { clubIds: ["sevilla", "real-betis"], name: "El Gran Derbi", intensity: 5 },
  { clubIds: ["barcelona", "espanyol"], name: "Derbi barceloní", intensity: 3 },
  { clubIds: ["athletic-bilbao", "real-sociedad"], name: "Dérbi basco", intensity: 4 },
  { clubIds: ["valencia", "levante"], name: "Derbi valenciano", intensity: 3 },
  { clubIds: ["roma", "lazio"], name: "Derby della Capitale", intensity: 5 },
  { clubIds: ["juventus", "torino"], name: "Derby della Mole", intensity: 4 },
  { clubIds: ["dortmund", "schalke"], name: "Revierderby", intensity: 5 },
  { clubIds: ["hamburger-sv", "werder-bremen"], name: "Nordderby", intensity: 4 },
  { clubIds: ["koln", "gladbach"], name: "Dérbi do Reno", intensity: 4 },
  { clubIds: ["lyon", "marseille"], name: "Olympico", intensity: 3 },
  { clubIds: ["psv", "ajax"], name: "De Topper", intensity: 4 },
  { clubIds: ["galatasaray", "fenerbahce"], name: "Dérbi Intercontinental", intensity: 5 },
  { clubIds: ["besiktas", "fenerbahce"], name: "Dérbi de Istambul", intensity: 4 },
  { clubIds: ["besiktas", "galatasaray"], name: "Dérbi do Bósforo", intensity: 4 },
  { clubIds: ["red-star-belgrade", "partizan"], name: "Dérbi Eterno sérvio", intensity: 5 },
  { clubIds: ["dinamo-zagreb", "hajduk-split"], name: "Dérbi Eterno croata", intensity: 5 },
  { clubIds: ["slavia-prague", "sparta-prague"], name: "Dérbi de Praga", intensity: 5 },
  { clubIds: ["olympiacos", "panathinaikos"], name: "Dérbi dos Eternos Inimigos", intensity: 5 },
  { clubIds: ["paok", "aris-thessaloniki"], name: "Dérbi de Salônica", intensity: 4 },
  { clubIds: ["rapid-wien", "austria-wien"], name: "Dérbi de Viena", intensity: 5 },
  { clubIds: ["spartak-moscow", "cska-moscow"], name: "Clássico de Moscou", intensity: 5 },
  { clubIds: ["dynamo-kyiv", "shakhtar-donetsk"], name: "Klasychne Derbi", intensity: 5 },
  { clubIds: ["hearts", "hibernian"], name: "Dérbi de Edimburgo", intensity: 4 },
  { clubIds: ["dundee", "dundee-united"], name: "Dérbi de Dundee", intensity: 3 },
  { clubIds: ["club-brugge", "cercle-brugge"], name: "Dérbi de Bruges", intensity: 3 },
  { clubIds: ["anderlecht", "club-brugge"], name: "Clássico belga", intensity: 4 },
  // Américas do Norte e Central
  { clubIds: ["club-america", "chivas"], name: "Clásico de México", intensity: 5 },
  { clubIds: ["club-america", "cruz-azul"], name: "Clásico Joven", intensity: 4 },
  { clubIds: ["club-america", "pumas-unam"], name: "Clásico capitalino mexicano", intensity: 4 },
  { clubIds: ["monterrey", "tigres-uanl"], name: "Clásico Regiomontano", intensity: 5 },
  { clubIds: ["chivas", "atlas"], name: "Clásico Tapatío", intensity: 4 },
  { clubIds: ["la-galaxy", "lafc"], name: "El Tráfico", intensity: 4 },
  { clubIds: ["seattle-sounders", "portland-timbers"], name: "Dérbi da Cascádia", intensity: 4 },
  { clubIds: ["nycfc", "ny-red-bulls"], name: "Dérbi do Rio Hudson", intensity: 3 },
  // Ásia, África e Oceania
  { clubIds: ["al-hilal", "al-nassr"], name: "Clássico de Riade", intensity: 5 },
  { clubIds: ["al-ittihad", "al-ahli-jeddah"], name: "Clássico de Jidá", intensity: 4 },
  { clubIds: ["al-hilal", "al-ittihad"], name: "Clássico saudita", intensity: 4 },
  { clubIds: ["al-ahly-cairo", "zamalek"], name: "Dérbi do Cairo", intensity: 5 },
  { clubIds: ["wydad-casablanca", "raja-casablanca"], name: "Dérbi de Casablanca", intensity: 5 },
  { clubIds: ["orlando-pirates", "kaizer-chiefs"], name: "Dérbi de Soweto", intensity: 5 },
  { clubIds: ["gamba-osaka", "cerezo-osaka"], name: "Dérbi de Osaka", intensity: 3 },
  { clubIds: ["shanghai-port", "shanghai-shenhua"], name: "Dérbi de Xangai", intensity: 4 },
  { clubIds: ["sydney-fc", "western-sydney-wanderers"], name: "Dérbi de Sydney", intensity: 4 },
  { clubIds: ["melbourne-city", "melbourne-victory"], name: "Dérbi de Melbourne", intensity: 3 },
];

const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

let namedIndex: Map<string, Derby> | null = null;
function named() {
  if (namedIndex) return namedIndex;
  namedIndex = new Map();
  for (const rivalry of RIVALRIES) {
    namedIndex.set(pairKey(rivalry.clubIds[0], rivalry.clubIds[1]), { name: rivalry.nickname, intensity: rivalry.intensity, kind: "named" });
  }
  for (const extra of EXTRA_DERBIES) {
    const key = pairKey(extra.clubIds[0], extra.clubIds[1]);
    if (!namedIndex.has(key)) namedIndex.set(key, { name: extra.name, intensity: extra.intensity, kind: "named" });
  }
  return namedIndex;
}

/** O clássico entre dois clubes, se houver. Clubes da mesma cidade (ou estado, no Brasil) também contam. */
const STATE_ADJECTIVE: Record<string, string> = {
  SP: "paulista", RJ: "carioca", MG: "mineiro", RS: "gaúcho", PR: "paranaense", SC: "catarinense", BA: "baiano", PE: "pernambucano",
  CE: "cearense", GO: "goiano", PA: "paraense", AM: "amazonense", MT: "mato-grossense", MS: "sul-mato-grossense", ES: "capixaba",
  DF: "candango", AL: "alagoano", SE: "sergipano", PB: "paraibano", RN: "potiguar", PI: "piauiense", MA: "maranhense", TO: "tocantinense",
  RO: "rondoniense", AC: "acriano", AP: "amapaense", RR: "roraimense",
};

export function derbyBetween(a: Club, b: Club): Derby | null {
  if (a.id === b.id) return null;
  const known = named().get(pairKey(a.id, b.id));
  if (known) return known;
  if (a.countryId !== b.countryId) return null;
  if (a.city && a.city === b.city) return { name: `Clássico de ${a.city}`, intensity: 3, kind: "city" };
  if (a.countryId === "brasil" && a.state && a.state === b.state) return { name: `Clássico ${STATE_ADJECTIVE[a.state] ?? a.state}`, intensity: 2, kind: "state" };
  return null;
}

const leagueRivalCache = new Map<string, Array<{ club: Club; derby: Derby }>>();

/**
 * Rivais de clássico de um clube dentro de uma liga, do maior para o menor.
 * Estaduais só entram quando o clube não tem clássico de cidade ou com nome ali.
 */
export function derbyRivalsInLeague(club: Club, leagueId: string, limit = 2): Array<{ club: Club; derby: Derby }> {
  const key = `${club.id}|${leagueId}|${limit}`;
  const cached = leagueRivalCache.get(key);
  if (cached) return cached;
  const found = CLUBS
    .filter((candidate) => candidate.leagueId === leagueId && candidate.id !== club.id)
    .map((candidate) => ({ club: candidate, derby: derbyBetween(club, candidate) }))
    .filter((entry): entry is { club: Club; derby: Derby } => Boolean(entry.derby))
    .sort((x, y) => y.derby.intensity - x.derby.intensity || y.club.reputation - x.club.reputation || x.club.id.localeCompare(y.club.id));
  const strong = found.filter((entry) => entry.derby.kind !== "state");
  const result = (strong.length ? strong : found).slice(0, limit);
  if (leagueRivalCache.size > 400) leagueRivalCache.clear();
  leagueRivalCache.set(key, result);
  return result;
}

/** Todos os rivais de clássico de um clube, em qualquer liga (para empréstimos: o rival do dono do passe). */
export function derbyRivalIds(club: Club): string[] {
  const ids: string[] = [];
  for (const [key, derby] of named()) {
    if (derby.kind !== "named") continue;
    const [a, b] = key.split("|");
    if (a === club.id) ids.push(b);
    else if (b === club.id) ids.push(a);
  }
  for (const candidate of CLUBS) {
    if (candidate.id === club.id || ids.includes(candidate.id)) continue;
    if (candidate.countryId === club.countryId && candidate.city && candidate.city === club.city && candidate.leagueId === club.leagueId) ids.push(candidate.id);
  }
  return ids;
}

/** Clássicos de seleções, para os mata-matas no botão. */
const NATIONAL_DERBIES: Array<{ ids: [string, string]; name: string; intensity: 1 | 2 | 3 | 4 | 5 }> = [
  { ids: ["brasil", "argentina"], name: "Superclássico das Américas", intensity: 5 },
  { ids: ["brasil", "uruguai"], name: "Clássico do Maracanazo", intensity: 4 },
  { ids: ["argentina", "inglaterra"], name: "Clássico da Mão de Deus", intensity: 5 },
  { ids: ["argentina", "uruguai"], name: "Clássico do Rio da Prata", intensity: 4 },
  { ids: ["inglaterra", "alemanha"], name: "Clássico de Wembley", intensity: 5 },
  { ids: ["inglaterra", "escocia"], name: "Clássico mais antigo do mundo", intensity: 5 },
  { ids: ["alemanha", "holanda"], name: "Clássico laranja", intensity: 5 },
  { ids: ["espanha", "portugal"], name: "Dérbi Ibérico", intensity: 4 },
  { ids: ["franca", "italia"], name: "Clássico de Berlim", intensity: 4 },
  { ids: ["alemanha", "italia"], name: "Jogo do Século", intensity: 4 },
  { ids: ["mexico", "eua"], name: "Clássico do Dos a Cero", intensity: 5 },
  { ids: ["japao", "coreia-do-sul"], name: "Clássico do Leste Asiático", intensity: 5 },
  { ids: ["ira", "arabia-saudita"], name: "Clássico do Golfo", intensity: 4 },
  { ids: ["egito", "argelia"], name: "Clássico do Norte da África", intensity: 4 },
  { ids: ["marrocos", "argelia"], name: "Dérbi do Magrebe", intensity: 4 },
  { ids: ["servia", "croacia"], name: "Clássico dos Bálcãs", intensity: 5 },
  { ids: ["chile", "peru"], name: "Clássico do Pacífico", intensity: 4 },
  { ids: ["colombia", "equador"], name: "Clássico andino", intensity: 3 },
  { ids: ["gana", "nigeria"], name: "Jollof Derby", intensity: 4 },
  { ids: ["australia", "nova-zelandia"], name: "Clássico da Oceania", intensity: 3 },
  { ids: ["holanda", "belgica"], name: "Dérbi dos Países Baixos", intensity: 4 },
  { ids: ["dinamarca", "suecia"], name: "Clássico escandinavo", intensity: 3 },
  { ids: ["grecia", "turquia"], name: "Clássico do Egeu", intensity: 4 },
];

export function nationalDerby(a: string, b: string) {
  return NATIONAL_DERBIES.find((derby) => (derby.ids[0] === a && derby.ids[1] === b) || (derby.ids[0] === b && derby.ids[1] === a)) ?? null;
}
