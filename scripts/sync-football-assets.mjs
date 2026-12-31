import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const DATA_FILE = path.join(ROOT, "app", "game-data.ts");
const VERIFIED_ASSETS_FILE = path.join(ROOT, "app", "verified-club-assets.ts");
const ASSET_ROOT = path.join(ROOT, "public", "assets");
const API_ROOT = "https://www.thesportsdb.com/api/v1/json/123";
const repairOnly = process.argv.includes("--repair");
const refresh = process.argv.includes("--refresh") || repairOnly;
const missingOnly = process.argv.includes("--missing");
const assetsOnly = process.argv.includes("--assets-only");
const externalClubsOnly = process.argv.includes("--external-clubs");
const competitionOnly = process.argv.find((argument) => argument.startsWith("--competition="))?.split("=")[1] ?? "";

const LEAGUE_SEARCH_NAMES = {
  brasileirao: "Brazilian Serie A",
  premier: "English Premier League",
  laliga: "Spanish La Liga",
  seriea: "Italian Serie A",
  bundesliga: "German Bundesliga",
  ligue1: "French Ligue 1",
  primeira: "Portuguese Primeira Liga",
  eredivisie: "Dutch Eredivisie",
  "liga-argentina": "Argentinian Primera Division",
  "liga-uruguaia": "Uruguayan Primera Division",
  "liga-chilena": "Chilean Primera Division",
  "liga-colombiana": "Colombian Primera A",
  "liga-paraguaia": "Paraguayan Primera Division",
  "liga-equatoriana": "Ecuadorian Serie A",
  "liga-peruana": "Peruvian Primera Division",
  "liga-mx": "Mexican Primera League",
  mls: "American Major League Soccer",
  proleague: "Belgian Jupiler League",
  superlig: "Turkish Super Lig",
  "austria-bundesliga": "Austrian Bundesliga",
  "swiss-super-league": "Swiss Super League",
  "premiership-sco": "Scottish Premier League",
  "danish-superliga": "Danish Superliga",
  eliteserien: "Norwegian Eliteserien",
  allsvenskan: "Swedish Allsvenskan",
  ekstraklasa: "Polish Ekstraklasa",
  hnl: "Croatian HNL",
  "serbian-superliga": "Serbian SuperLiga",
  "saudi-pro-league": "Saudi-Arabian Pro League",
  "j1-league": "Japanese J1 League",
  "k-league": "South Korean K League 1",
  csl: "Chinese Super League",
  "brasileirao-b": "Brazilian Serie B",
  championship: "English League Championship",
  "egypt-premier": "Egyptian Premier League",
  "south-africa-premiership": "South African Premier Division",
  "a-league": "Australian A-League",
  "botola-pro": "Moroccan Botola Pro",
  "super-league-greece": "Greek Super League",
  "liga-boliviana": "Bolivian Primera Division",
  "liga-futve": "Venezuelan Primera Division",
  "chance-liga": "Czech First League",
  "qatar-stars-league": "Qatar Stars League",
  "uae-pro-league": "UAE Pro League",
  "persian-gulf-pro-league": "Iranian Persian Gulf Pro League",
  "tunisia-ligue-1": "Tunisian Ligue 1",
  "primera-nacional": "Argentinian Primera B Nacional",
  "romania-superliga": "Romanian Liga I",
  "bulgaria-first-league": "Bulgarian First League",
  "cyprus-first-division": "Cypriot First Division",
  "hungary-nb1": "Hungarian NB I",
  "costa-rica-primera": "Costa-Rica Liga FPD",
  "thai-league-1": "Thai Premier League",
};

const COUNTRY_NAMES = {
  brasil: ["brazil"],
  argentina: ["argentina"],
  uruguai: ["uruguay"],
  chile: ["chile"],
  colombia: ["colombia"],
  paraguai: ["paraguay"],
  equador: ["ecuador"],
  peru: ["peru"],
  mexico: ["mexico"],
  eua: ["united states", "usa"],
  portugal: ["portugal"],
  espanha: ["spain"],
  franca: ["france"],
  inglaterra: ["england"],
  alemanha: ["germany"],
  italia: ["italy"],
  holanda: ["netherlands", "holland"],
  belgica: ["belgium"],
  escocia: ["scotland"],
  turquia: ["turkey", "turkiye"],
  grecia: ["greece"],
  austria: ["austria"],
  suica: ["switzerland"],
  dinamarca: ["denmark"],
  noruega: ["norway"],
  suecia: ["sweden"],
  polonia: ["poland"],
  croacia: ["croatia"],
  servia: ["serbia"],
  "republica-tcheca": ["czech republic", "czechia"],
  "arabia-saudita": ["saudi arabia"],
  japao: ["japan"],
  "coreia-do-sul": ["south korea", "korea"],
  china: ["china"],
  egito: ["egypt"],
  "africa-do-sul": ["south africa"],
  australia: ["australia"],
  marrocos: ["morocco"],
  bolivia: ["bolivia"],
  venezuela: ["venezuela"],
};

const FLAG_CODES = {
  brasil: "br",
  argentina: "ar",
  uruguai: "uy",
  chile: "cl",
  colombia: "co",
  paraguai: "py",
  equador: "ec",
  peru: "pe",
  mexico: "mx",
  eua: "us",
  portugal: "pt",
  espanha: "es",
  franca: "fr",
  inglaterra: "gb-eng",
  alemanha: "de",
  italia: "it",
  holanda: "nl",
  bolivia: "bo",
  venezuela: "ve",
  canada: "ca",
  "costa-rica": "cr",
  jamaica: "jm",
  panama: "pa",
  belgica: "be",
  croacia: "hr",
  dinamarca: "dk",
  noruega: "no",
  suecia: "se",
  suica: "ch",
  austria: "at",
  polonia: "pl",
  servia: "rs",
  turquia: "tr",
  ucrania: "ua",
  "republica-tcheca": "cz",
  escocia: "gb-sct",
  "pais-de-gales": "gb-wls",
  irlanda: "ie",
  grecia: "gr",
  romenia: "ro",
  hungria: "hu",
  islandia: "is",
  georgia: "ge",
  japao: "jp",
  "coreia-do-sul": "kr",
  uzbequistao: "uz",
  australia: "au",
  "arabia-saudita": "sa",
  china: "cn",
  ira: "ir",
  catar: "qa",
  iraque: "iq",
  marrocos: "ma",
  senegal: "sn",
  nigeria: "ng",
  egito: "eg",
  argelia: "dz",
  gana: "gh",
  "costa-do-marfim": "ci",
  "africa-do-sul": "za",
  camaroes: "cm",
  tunisia: "tn",
  mali: "ml",
  "nova-zelandia": "nz",
  albania: "al",
  bosnia: "ba",
  bulgaria: "bg",
  finlandia: "fi",
  israel: "il",
  kosovo: "xk",
  montenegro: "me",
  "macedonia-do-norte": "mk",
  "irlanda-do-norte": "gb-nir",
  eslovaquia: "sk",
  eslovenia: "si",
  chipre: "cy",
  "el-salvador": "sv",
  guatemala: "gt",
  honduras: "hn",
  haiti: "ht",
  "trinidad-e-tobago": "tt",
  curacao: "cw",
  "emirados-arabes": "ae",
  jordania: "jo",
  oma: "om",
  bahrein: "bh",
  kuwait: "kw",
  tailandia: "th",
  vietna: "vn",
  indonesia: "id",
  india: "in",
  "coreia-do-norte": "kp",
  angola: "ao",
  "burkina-faso": "bf",
  "cabo-verde": "cv",
  "congo-rd": "cd",
  gabao: "ga",
  guine: "gn",
  zambia: "zm",
  zimbabue: "zw",
  mocambique: "mz",
  fiji: "fj",
  "ilhas-salomao": "sb",
  taiti: "pf",
  armenia: "am",
  azerbaijao: "az",
  cazaquistao: "kz",
  luxemburgo: "lu",
  siria: "sy",
  libano: "lb",
  palestina: "ps",
  malasia: "my",
  filipinas: "ph",
  benim: "bj",
  uganda: "ug",
  tanzania: "tz",
  quenia: "ke",
  "guine-equatorial": "gq",
  suriname: "sr",
  nicaragua: "ni",
  "republica-dominicana": "do",
  "papua-nova-guine": "pg",
  vanuatu: "vu",
  "nova-caledonia": "nc",
  vaticano: "va",
  "san-marino": "sm",
  andorra: "ad",
  liechtenstein: "li",
  malta: "mt",
  gibraltar: "gi",
  "ilhas-faroe": "fo",
  moldavia: "md",
  estonia: "ee",
  letonia: "lv",
  lituania: "lt",
  nepal: "np",
  butao: "bt",
  mongolia: "mn",
  bangladesh: "bd",
};

// Segunda fonte para clubes que não estão disponíveis ou estão desatualizados no TheSportsDB.
// A consulta é sempre limitada à liga do clube, evitando homônimos de outros países.
const ESPN_LEAGUE_IDS = {
  premier: "eng.1",
  championship: "eng.2",
  ligue1: "fra.1",
  primeira: "por.1",
  eredivisie: "ned.1",
  proleague: "bel.1",
  "austria-bundesliga": "aut.1",
  "liga-argentina": "arg.1",
  "liga-uruguaia": "uru.1",
  "liga-chilena": "chi.1",
  "liga-colombiana": "col.1",
  "liga-paraguaia": "par.1",
  "liga-equatoriana": "ecu.1",
  "liga-peruana": "per.1",
  "liga-mx": "mex.1",
  mls: "usa.1",
  "saudi-pro-league": "ksa.1",
  "j1-league": "jpn.1",
  "brasileirao-b": "bra.2",
  "egypt-premier": "egy.1",
  "south-africa-premiership": "rsa.1",
  "a-league": "aus.1",
  "botola-pro": "mar.1",
  "super-league-greece": "gre.1",
  "liga-boliviana": "bol.1",
  "liga-futve": "ven.1",
  "chance-liga": "cze.1",
  "danish-superliga": "den.1",
  eliteserien: "nor.1",
  allsvenskan: "swe.1",
  ekstraklasa: "pol.1",
  hnl: "cro.1",
  "serbian-superliga": "srb.1",
  "primera-nacional": "arg.2",
  "uae-pro-league": "uae.1",
  "qatar-stars-league": "qat.1",
  "costa-rica-primera": "crc.1",
};

const SUPER_CUP_SEARCH_NAMES = {
  brasileirao: "Brazilian Supercopa Rei",
  premier: "FA Community Shield",
  laliga: "Supercopa de Espana",
  seriea: "Supercoppa Italiana",
  bundesliga: "German DFL-Supercup",
  ligue1: "French Trophée des Champions",
  primeira: "Portuguese Supertaça Cândido de Oliveira",
  eredivisie: "Johan Cruijff Schaal",
  "liga-argentina": "Trofeo de Campeones",
  "liga-uruguaia": "Uruguayan Supercopa",
  "liga-chilena": "Chilean Supercopa",
  "liga-colombiana": "Colombian Superliga",
  "liga-paraguaia": "Paraguayan Supercopa",
  "liga-equatoriana": "Ecuadorian Supercopa",
  "liga-peruana": "Peruvian Supercopa",
  "liga-mx": "Mexican Campeon de Campeones",
  proleague: "Belgian Super Cup",
  superlig: "Turkish Super Cup",
};

const SUPER_CUP_ID_OVERRIDES = {
  brasileirao: "5776",
  laliga: "4511",
  seriea: "4507",
  ligue1: "4901",
  "liga-mx": "5662",
  "saudi-pro-league": "5650",
};

const LEAGUE_ID_OVERRIDES = {
  proleague: "4338",
  superlig: "4339",
  "austria-bundesliga": "4621",
  "swiss-super-league": "4675",
  "premiership-sco": "4330",
  "saudi-pro-league": "4668",
  "j1-league": "4633",
  "k-league": "4689",
  csl: "4359",
  "brasileirao-b": "4404",
  championship: "4329",
};

const CUP_ID_OVERRIDES = {
  proleague: "5831",
  superlig: "4960",
  "austria-bundesliga": "5883",
  "swiss-super-league": "5489",
  "premiership-sco": "4723",
  "saudi-pro-league": "5649",
  "j1-league": "5637",
  "k-league": "5635",
  csl: "5525",
  "brasileirao-b": "4725",
  championship: "4482",
};

const EXTERNAL_COMPETITION_ASSETS = {
  "league:league-one": { path: path.join("leagues", "league-one.png"), providerName: "EFL League One", source: "https://assets.football-logos.cc/logos/england/700x700/efl-league-one.22db0245.png" },
  "league:league-two": { path: path.join("leagues", "league-two.png"), providerName: "EFL League Two", source: "https://assets.football-logos.cc/logos/england/700x700/efl-league-two.e37d5ec5.png" },
  "league:brasileirao-c": { path: path.join("leagues", "brasileirao-c.png"), providerName: "Brasileirão Série C", source: "https://assets.football-logos.cc/logos/brazil/700x700/brazilian-serie-c.81968f68.png" },
  "league:brasileirao-d": { path: path.join("leagues", "brasileirao-d.png"), providerName: "Brasileirão Série D", source: "https://assets.football-logos.cc/logos/brazil/700x700/brazilian-serie-d.869d9825.png" },
  "league:russian-premier-league": { path: path.join("leagues", "russian-premier-league.png"), providerName: "Russian Premier League", source: "https://heritage.premierliga.ru/favicon/android-chrome-192x192.png" },
  "league:ukrainian-premier-league": { path: path.join("leagues", "ukrainian-premier-league.png"), providerName: "Ukrainian Premier League", source: "https://upl.ua/images/upl_logo.png" },
  afcChampions: {
    path: "afcChampions.png",
    providerName: "AFC Champions League Elite",
    source: "https://assets.fclogo.top/png/acl-elite-v2024.png",
  },
  "supercup:proleague": {
    path: path.join("supercups", "proleague.png"),
    providerName: "Belgian Super Cup",
    source: "https://upload.wikimedia.org/wikipedia/en/thumb/1/19/Logo_of_the_Belgian_Super_Cup.png/250px-Logo_of_the_Belgian_Super_Cup.png",
  },
  "supercup:superlig": {
    path: path.join("supercups", "superlig.png"),
    providerName: "Turkcell Super Kupa 2025",
    source: "https://upload.wikimedia.org/wikipedia/commons/2/2c/Turkcell-super-kupa-2025-koyu.jpg",
  },
};

const RUSSIA_UKRAINE_CLUB_ASSETS = {
  "zenit-spb": "https://heritage.premierliga.ru/netcat_files/6/6/3_new_1.svg",
  "krasnodar-ru": "https://heritage.premierliga.ru/netcat_files/6/6/584_1.svg",
  "spartak-moscow": "https://heritage.premierliga.ru/netcat_files/6/6/1.svg",
  "cska-moscow": "https://heritage.premierliga.ru/netcat_files/6/6/2.svg",
  "dynamo-moscow": "https://heritage.premierliga.ru/netcat_files/6/6/dynamo_big_0.svg",
  "lokomotiv-moscow": "https://heritage.premierliga.ru/netcat_files/6/6/5.svg",
  "baltika-kaliningrad": "https://heritage.premierliga.ru/netcat_files/6/6/logo.svg",
  "rubin-kazan": "https://heritage.premierliga.ru/netcat_files/6/6/4.svg",
  "rodina-moscow": "https://heritage.premierliga.ru/netcat_files/6/6/club_rod_color_main_1_.svg",
  "akhmat-grozny": "https://heritage.premierliga.ru/netcat_files/6/6/702.svg",
  "rostov-ru": "https://heritage.premierliga.ru/netcat_files/6/6/11.svg",
  "krylya-sovetov": "https://heritage.premierliga.ru/netcat_files/6/6/10.svg",
  "akron-tolyatti": "https://heritage.premierliga.ru/netcat_files/90/64/807_0.svg",
  "orenburg-ru": "https://heritage.premierliga.ru/netcat_files/6/6/504_new_1.svg",
  "dynamo-makhachkala": "https://heritage.premierliga.ru/netcat_files/6/6/125_1.svg",
  "fakel-voronezh": "https://heritage.premierliga.ru/netcat_files/6/6/Fakel_Logo_RGB_0.svg",
  "shakhtar-donetsk": "https://upl.ua/uploads/1611/fMDO1b8zb6sMeeGDfV1bAKdJ2aQOgU1C.png",
  "polissya-zhytomyr": "https://upl.ua/uploads/2407/JHwLLcfZdR8tIV1IreDQR9ZFbHgkkLqk.png",
  "dynamo-kyiv": "https://upl.ua/uploads/2507/M2UkQxtEVWCT7XYedPmC7Gay7EJo7dG5.png",
  "kharkiv-ua": "https://upl.ua/uploads/2606/meGPAp1fX8JS2W9XM_T66tNoZ1JvvIpO.png",
  "karpaty-lviv": "https://upl.ua/uploads/2306/mpbOyupJlai6xwtN3kYTCNLwWs9-D1aV.png",
  "lnz-cherkasy": "https://upl.ua/uploads/2306/nRhjQV77UW6NOGfGDv97PKgjn-Y-idb_.png",
  "zorya-luhansk": "https://upl.ua/uploads/2302/33o6ntOLp_iVUKYHr2DigOuTjeXp34iH.png",
  "bukovyna-chernivtsi": "https://upl.ua/uploads/2506/Ah-h_mEc57-oD7wr0hJHZOzeuTC3FFLD.png",
  "kolos-kovalivka": "https://upl.ua/uploads/2008/PYYClJ2ba6Rwe4YAQ3d767GNeZBj1fHu.png",
  "epicentr-kamianets": "https://upl.ua/uploads/2507/eKUMtne7woyuc_U_fYw1qVltNLApToLJ.png",
  "chornomorets-odesa": "https://upl.ua/uploads/1611/2gohsLQhqNZedAdq9hAcU6mPV2uqmQ9K.png",
  "livyi-bereh-kyiv": "https://upl.ua/uploads/2408/vvNsJkwoYH9dLIY1-dLRD0Dqpd3X4EmM.png",
  "veres-rivne": "https://upl.ua/uploads/2107/8vALRF-nW80WW9IpEQ-orW6uTxShQVzM.png",
  "obolon-kyiv": "https://upl.ua/uploads/2307/jp9YtQumoBmnBr-CyS9qG84Z2T0uJDBM.png",
  "kudrivka": "https://upl.ua/uploads/2408/5-MgyAUluq3Td6cz8tto9XKAJd1VoauR.png",
  "kryvbas-kryvyi-rih": "https://upl.ua/uploads/2207/6mgkU1zsv7XhBZVByQiuThlgR_N9robF.png",
};

const EXTERNAL_CLUB_ASSETS = {
  // Clubes incorporados na atualização de 2026/27 e 2027.
  "9-de-octubre": "https://upload.wikimedia.org/wikipedia/commons/3/30/9_de_Octubre_FC_escudo.png",
  "abecat-ouvidorense": "https://upload.wikimedia.org/wikipedia/pt/1/1e/AgroEC_escudo.png",
  "abha": "https://a.espncdn.com/i/teamlogos/soccer/500/21833.png",
  "abu-qir": "https://upload.wikimedia.org/wikipedia/en/0/00/Abou_Qir_Fertilizers_SC_logo.svg",
  "al-diriyah": "https://a.espncdn.com/i/teamlogos/soccer/500/131746.png",
  "al-faisaly-ksa": "https://a.espncdn.com/i/teamlogos/soccer/500/21446.png",
  "albion-uru": "https://a.espncdn.com/i/teamlogos/soccer/500/21403.png",
  "amal-tiznit": "https://img.sofascore.com/api/v1/team/223445/image",
  "amarante": "https://upload.wikimedia.org/wikipedia/en/1/1a/Amarante_F.C._logo.svg",
  "amed-sfk": "https://a.espncdn.com/i/teamlogos/soccer/500/132335.png",
  "anapolina": "https://upload.wikimedia.org/wikipedia/commons/f/f2/AA_Anapolina-06.svg",
  "arezzo": "https://a.espncdn.com/i/teamlogos/soccer/500/3345.png",
  "arsenal-sarandi": "https://upload.wikimedia.org/wikipedia/en/6/60/Arsenal_Sarand%C3%AD_logo.svg",
  "ascoli": "https://a.espncdn.com/i/teamlogos/soccer/500/3346.png",
  "asyut-petroleum": "https://img.sofascore.com/api/v1/team/270807/image",
  "atlante": "https://a.espncdn.com/i/teamlogos/soccer/500/226.png",
  "atletico-pi": "https://upload.wikimedia.org/wikipedia/pt/9/9a/Escudo_Atl%C3%A9tico_Piauiense.png",
  "atletico-rojiblanco": "https://img.sofascore.com/api/v1/team/1173418/image",
  "austria-lustenau": "https://a.espncdn.com/i/teamlogos/soccer/500/21540.png",
  "avs": "https://upload.wikimedia.org/wikipedia/en/3/34/AVS_Futebol_SAD_logo.svg",
  "bangu": "https://upload.wikimedia.org/wikipedia/commons/c/ca/Bangu_Atletico_Clube.svg",
  "bare": "https://upload.wikimedia.org/wikipedia/commons/8/8c/Bar%C3%A9EC_logo.png",
  "barquisimeto-sc": "https://upload.wikimedia.org/wikipedia/en/d/d7/Barquisimeto_S.C.svg",
  "bataguassu": "https://upload.wikimedia.org/wikipedia/pt/2/24/Bataguassu-MS.png",
  "benevento": "https://a.espncdn.com/i/teamlogos/soccer/500/4059.png",
  "benfica-b": "https://r2.thesportsdb.com/images/media/team/badge/hj4kyc1781152436.png",
  "beveren": "https://a.espncdn.com/i/teamlogos/soccer/500/13450.png",
  "boavista-rj": "https://upload.wikimedia.org/wikipedia/commons/d/d5/Boavista_Sport_Club_SAF_logo.png",
  "bucheon": "https://upload.wikimedia.org/wikipedia/en/9/9e/Bucheon_FC_1995_logo.svg",
  "camboriu": "https://upload.wikimedia.org/wikipedia/pt/1/17/Escudo_do_Cambori%C3%BA_FC_%282022%29.png",
  "cameta": "https://upload.wikimedia.org/wikipedia/pt/3/3b/CametaSC.png",
  "campinense": "https://upload.wikimedia.org/wikipedia/commons/6/67/Campinense_Clube_logo_%287_stars%2C_with_name%29.png",
  "capivariano": "https://upload.wikimedia.org/wikipedia/commons/4/43/Capivariano_FC.png",
  "carlos-mannucci": "https://upload.wikimedia.org/wikipedia/en/f/fb/Carlos_A._Mannucci.svg",
  "castanhal": "https://upload.wikimedia.org/wikipedia/commons/b/b0/Castanhal_Esporte_Clube.svg",
  "celta-fortuna": "https://a.espncdn.com/i/teamlogos/soccer/500/131858.png",
  "central-espanol": "https://a.espncdn.com/i/teamlogos/soccer/500/131688.png",
  "chongqing-tonglianglong": "https://upload.wikimedia.org/wikipedia/en/d/d4/Chongqing_Tongliang_Long_F.C.svg",
  "cipolletti": "https://upload.wikimedia.org/wikipedia/en/0/0c/Club_Cipolletti_logo.svg",
  "cobreloa": "https://upload.wikimedia.org/wikipedia/commons/6/64/Escudo_cobreloa.svg",
  "colon-uru": "https://upload.wikimedia.org/wikipedia/commons/7/72/Col%C3%B3n_F%C3%BAtbol_Club_logo.png",
  "corum-fk": "https://a.espncdn.com/i/teamlogos/soccer/500/132334.png",
  "deportes-quindio": "https://upload.wikimedia.org/wikipedia/commons/0/08/ESCUDO_DEP_QUINDIO_2023.png",
  "deportivo-binacional": "https://upload.wikimedia.org/wikipedia/en/c/c5/Deportivo_Binacional.png",
  "deportivo-maldonado": "https://a.espncdn.com/i/teamlogos/soccer/500/10000.png",
  "deportivo-moquegua": "https://a.espncdn.com/i/teamlogos/soccer/500/131654.png",
  "deportivo-pereira": "https://a.espncdn.com/i/teamlogos/soccer/500/5486.png",
  "deportivo-santani": "https://upload.wikimedia.org/wikipedia/en/8/8c/Deportivo_Santan%C3%AD.svg",
  "desportiva-aracaju": "https://fsf-se.com.br/wp-content/uploads/escudos-512/desportiva-aracaju.png",
  "dijon": "https://a.espncdn.com/i/teamlogos/soccer/500/3170.png",
  "el-qanah": "https://upload.wikimedia.org/wikipedia/en/f/f6/El_Qanah_FC_logo.svg",
  "energie-cottbus": "https://a.espncdn.com/i/teamlogos/soccer/500/123.png",
  "erzurumspor": "https://a.espncdn.com/i/teamlogos/soccer/500/19267.png",
  "excursionistas": "https://upload.wikimedia.org/wikipedia/commons/1/10/Club_Atletico_Excursionistas.svg",
  "eyupspor": "https://a.espncdn.com/i/teamlogos/soccer/500/20729.png",
  "falkenberg": "https://upload.wikimedia.org/wikipedia/en/a/a9/Falkenbergs_FF_new_logo.svg",
  "falkirk": "https://a.espncdn.com/i/teamlogos/soccer/500/254.png",
  "foz-do-iguacu": "https://upload.wikimedia.org/wikipedia/pt/c/c2/FOZ-FC-2014-229x300_%281%29.png",
  "gramadense": "https://upload.wikimedia.org/wikipedia/commons/e/e4/CEGramadense.svg",
  "guangdong": "https://upload.wikimedia.org/wikipedia/en/c/c9/Guangzhou_E-Power_F.C.svg",
  "guayaquil-city": "https://a.espncdn.com/i/teamlogos/soccer/500/11124.png",
  "haugesund": "https://upload.wikimedia.org/wikipedia/en/0/06/FK_Haugesund_logo.svg",
  "hellas-verona": "https://a.espncdn.com/i/teamlogos/soccer/500/119.png",
  "horizonte": "https://upload.wikimedia.org/wikipedia/commons/a/a8/Horizonte_Futebol_Clube.png",
  "horsens": "https://a.espncdn.com/i/teamlogos/soccer/500/3585.png",
  "incheon-united": "https://upload.wikimedia.org/wikipedia/en/6/66/Emblem_of_Incheon_United.svg",
  "iraklis": "https://a.espncdn.com/i/teamlogos/soccer/500/2575.png",
  "jataiense": "https://upload.wikimedia.org/wikipedia/commons/c/c9/Associa%C3%A7%C3%A3o_Esportiva_Jataiense_2025%281%29.png",
  "jequie": "https://upload.wikimedia.org/wikipedia/commons/e/e7/Jequi%C3%A9Futebol.png",
  "kalamata": "https://a.espncdn.com/i/teamlogos/soccer/500/132429.png",
  "kocaelispor": "https://a.espncdn.com/i/teamlogos/soccer/500/995.png",
  "kruger-united": "https://img.sofascore.com/api/v1/team/828831/image",
  "leones-norte": "https://a.espncdn.com/i/teamlogos/soccer/500/131702.png",
  "liaoning-tieren": "https://upload.wikimedia.org/wikipedia/en/b/be/Liaoning_Tieren_F.C.svg",
  "lommel": "https://a.espncdn.com/i/teamlogos/soccer/500/22269.png",
  "lusitania-lourosa": "https://upload.wikimedia.org/wikipedia/en/4/45/Lusit%C3%A2nia_F.C._logo.svg",
  "lyngby": "https://a.espncdn.com/i/teamlogos/soccer/500/7860.png",
  "macva": "https://upload.wikimedia.org/wikipedia/en/4/4a/FK_Ma%C4%8Dva.svg",
  "milford": "https://upload.wikimedia.org/wikipedia/en/a/ad/Milford_FC_logo.jpg",
  "moghreb-tetouan": "https://upload.wikimedia.org/wikipedia/en/a/a5/Moghreb_Atl%C3%A9tico_Tetu%C3%A1n_logo.webp",
  "murici": "https://upload.wikimedia.org/wikipedia/commons/7/77/Murici_FC_%282017%29.png",
  "nantong": "https://upload.wikimedia.org/wikipedia/en/9/9c/Nantong_Zhiyun_F.C.svg",
  "neom": "https://a.espncdn.com/i/teamlogos/soccer/500/130899.png",
  "norrkoping": "https://img.sofascore.com/api/v1/team/1769/image",
  "north-mg": "https://upload.wikimedia.org/wikipedia/pt/8/8d/Logo_do_North_Esporte_Clube.png",
  "novo-hamburgo": "https://upload.wikimedia.org/wikipedia/commons/b/b9/Esporte_Clube_Novo_Hamburgo.svg",
  "osnabruck": "https://a.espncdn.com/i/teamlogos/soccer/500/7013.png",
  "padova": "https://a.espncdn.com/i/teamlogos/soccer/500/3952.png",
  "porto-b": "https://r2.thesportsdb.com/images/media/team/badge/xu47rb1628855600.png",
  "porto-vitoria": "https://upload.wikimedia.org/wikipedia/pt/f/fa/Escudo_Porto_Vit%C3%B3ria.png",
  "potiguar-mossoro": "https://s.sde.globo.com/media/organizations/2019/01/11/Potiguar_de_Mossor%C3%B3-RN.svg",
  "primavera-sp": "https://upload.wikimedia.org/wikipedia/pt/0/0c/Esporte_Clube_Primavera_logo.png",
  "raal-la-louviere": "https://a.espncdn.com/i/teamlogos/soccer/500/131235.png",
  "rayo-zuliano": "https://upload.wikimedia.org/wikipedia/en/2/27/Deportivo_Rayo_Zuliano.svg",
  "real-cartagena": "https://img.sofascore.com/api/v1/team/6119/image",
  "real-sociedad-b": "https://a.espncdn.com/i/teamlogos/soccer/500/20983.png",
  "rentistas": "https://upload.wikimedia.org/wikipedia/en/c/ca/C.A._Rentistas.svg",
  "ried": "https://a.espncdn.com/i/teamlogos/soccer/500/3759.png",
  "rio-branco-ac": "https://upload.wikimedia.org/wikipedia/commons/5/55/Escudorbfc.png",
  "rio-branco-vn": "https://upload.wikimedia.org/wikipedia/commons/9/9e/Rio-branco-futebol-clube-de-venda-nova-es.png",
  "rondoniense": "https://upload.wikimedia.org/wikipedia/pt/a/a1/RondonienseSocialClube.png",
  "rudes": "https://upload.wikimedia.org/wikipedia/en/5/59/NK_Rude%C5%A1.svg",
  "sabadell": "https://a.espncdn.com/i/teamlogos/soccer/500/11487.png",
  "san-juan-bol": "https://img.sofascore.com/api/v1/team/1084619/image",
  "san-luis-quillota": "https://upload.wikimedia.org/wikipedia/commons/7/7a/LOGO_SAN_LUIS_DE_QUILLOTA_OFICIAL.png",
  "san-martin-formosa": "https://img.sofascore.com/api/v1/team/314629/image",
  "san-martin-peru": "https://upload.wikimedia.org/wikipedia/commons/4/40/Club_USMP.png",
  "santa-cruz-ac": "https://upload.wikimedia.org/wikipedia/pt/5/5a/Santa_Cruz-AC.png",
  "santos-ap": "https://upload.wikimedia.org/wikipedia/commons/9/9b/Santos_Futebol_Clube_%28Macap%C3%A1%29_logo.png",
  "sao-jose-ap": "https://upload.wikimedia.org/wikipedia/pt/2/2e/SERS%C3%A3oJos%C3%A9.png",
  "sao-jose-sp": "https://upload.wikimedia.org/wikipedia/commons/8/85/S%C3%A3o_Jos%C3%A9_Esporte_Clube.svg",
  "slask-wroclaw": "https://upload.wikimedia.org/wikipedia/en/1/15/%C5%9Al%C4%85sk_Wroc%C5%82aw_logo.svg",
  "sobradinho": "https://upload.wikimedia.org/wikipedia/pt/b/b5/SobradinhoEC.png",
  "sochaux": "https://a.espncdn.com/i/teamlogos/soccer/500/272.png",
  "sporting-b": "https://a.espncdn.com/i/teamlogos/soccer/500/2250.png",
  "stromsgodset": "https://upload.wikimedia.org/wikipedia/en/3/30/Str%C3%B8msgodset_IF_logo.svg",
  "suwon-bluewings": "https://upload.wikimedia.org/wikipedia/en/7/7b/Suwon_Samsung_Bluewings.svg",
  "thun": "https://img.sofascore.com/api/v1/team/2454/image",
  "uniao-to": "https://upload.wikimedia.org/wikipedia/pt/9/93/Uni%C3%A3o_Atl%C3%A9tico_Clube_%28Tocantins%29.png",
  "urt": "https://upload.wikimedia.org/wikipedia/pt/d/d2/URTmg.png",
  "vaduz": "https://upload.wikimedia.org/wikipedia/en/c/c5/FC_Vaduz_logo.svg",
  "vicenza": "https://a.espncdn.com/i/teamlogos/soccer/500/120.png",
  "virtus-entella": "https://a.espncdn.com/i/teamlogos/soccer/500/11137.png",
  "widad-temara": "https://img.sofascore.com/api/v1/team/204302/image",
  "wieczysta": "https://upload.wikimedia.org/wikipedia/en/f/f2/Wieczysta_Krak%C3%B3w_logo.svg",
  "wisla-krakow": "https://upload.wikimedia.org/wikipedia/en/1/15/Wis%C5%82a_Krak%C3%B3w_logo.svg",
  "zbrojovka-brno": "https://upload.wikimedia.org/wikipedia/en/b/b3/Logo_of_FC_Zbrojovka_Brno.svg",
  "zemun": "https://upload.wikimedia.org/wikipedia/en/3/3d/FK_Zemun.svg",
  "zulte-waregem": "https://a.espncdn.com/i/teamlogos/soccer/500/4691.png",
  "afc-wimbledon": "https://assets.football-logos.cc/logos/england/700x700/afc-wimbledon.44f230a3.png",
  "barnsley": "https://assets.football-logos.cc/logos/england/700x700/barnsley.6998131b.png",
  "blackpool": "https://assets.football-logos.cc/logos/england/700x700/blackpool.12b48b1e.png",
  "bradford": "https://assets.football-logos.cc/logos/england/700x700/bradford.c77781e2.png",
  "bromley": "https://assets.football-logos.cc/logos/england/700x700/bromley.ced2dddc.png",
  "burton": "https://assets.football-logos.cc/logos/england/700x700/burton.5049d89d.png",
  "cambridge-united": "https://assets.football-logos.cc/logos/england/700x700/cambridge-united.5eec8b36.png",
  "doncaster-rovers": "https://assets.football-logos.cc/logos/england/700x700/doncaster-rovers.1274e1f7.png",
  "huddersfield": "https://assets.football-logos.cc/logos/england/700x700/huddersfield.f923ac1c.png",
  "leyton-orient": "https://assets.football-logos.cc/logos/england/700x700/leyton-orient.2a1f421b.png",
  "mansfield": "https://assets.football-logos.cc/logos/england/700x700/mansfield.eccfc124.png",
  "mk-dons": "https://assets.football-logos.cc/logos/england/700x700/mk-dons.8b3ddd71.png",
  "notts-county": "https://assets.football-logos.cc/logos/england/700x700/notts-county.d6850575.png",
  "peterborough": "https://assets.football-logos.cc/logos/england/700x700/peterborough.01110ad5.png",
  "plymouth-argyle": "https://assets.football-logos.cc/logos/england/700x700/plymouth-argyle.07c1d2ac.png",
  "reading": "https://assets.football-logos.cc/logos/england/700x700/reading.905092d0.png",
  "stevenage": "https://assets.football-logos.cc/logos/england/700x700/stevenage.d5c8b3c8.png",
  "stockport-county": "https://assets.football-logos.cc/logos/england/700x700/stockport-county.9b094327.png",
  "wigan": "https://assets.football-logos.cc/logos/england/700x700/wigan.497a406a.png",
  "wycombe": "https://assets.football-logos.cc/logos/england/700x700/wycombe.dc49bcad.png",
  "accrington": "https://assets.football-logos.cc/logos/england/700x700/accrington.e875991f.png",
  "barnet": "https://assets.football-logos.cc/logos/england/700x700/barnet.24aa3224.png",
  "bristol-rovers": "https://assets.football-logos.cc/logos/england/700x700/bristol-rovers.5f0909a2.png",
  "cheltenham": "https://assets.football-logos.cc/logos/england/700x700/cheltenham.a5db31bf.png",
  "chesterfield": "https://assets.football-logos.cc/logos/england/700x700/chesterfield.81b6937e.png",
  "colchester": "https://assets.football-logos.cc/logos/england/700x700/colchester.3c39be93.png",
  "crawley-town": "https://assets.football-logos.cc/logos/england/700x700/crawley-town.5cd6b2f0.png",
  "crewe": "https://assets.football-logos.cc/logos/england/700x700/crewe.afbd46b6.png",
  "exeter": "https://assets.football-logos.cc/logos/england/700x700/exeter.204aaa1d.png",
  "fleetwood-town": "https://assets.football-logos.cc/logos/england/700x700/fleetwood-town.0979e97e.png",
  "gillingham": "https://assets.football-logos.cc/logos/england/700x700/gillingham.ff00ff52.png",
  "grimsby": "https://assets.football-logos.cc/logos/england/700x700/grimsby.2b0e7bd1.png",
  "newport": "https://assets.football-logos.cc/logos/england/700x700/newport.fa6f7e56.png",
  "northampton": "https://assets.football-logos.cc/logos/england/700x700/northampton.f9fa9c96.png",
  "oldham": "https://assets.football-logos.cc/logos/england/700x700/oldham.2ed82911.png",
  "port-vale": "https://assets.football-logos.cc/logos/england/700x700/port-vale.627eb2f0.png",
  "rochdale": "https://assets.football-logos.cc/logos/england/700x700/rochdale.067d797f.png",
  "rotherham": "https://assets.football-logos.cc/logos/england/700x700/rotherham.5ecdf884.png",
  "salford-city": "https://assets.football-logos.cc/logos/england/700x700/salford-city.36038209.png",
  "shrewsbury": "https://assets.football-logos.cc/logos/england/700x700/shrewsbury.b46eea8b.png",
  "swindon-town": "https://assets.football-logos.cc/logos/england/700x700/swindon-town.d59c742b.png",
  "tranmere": "https://assets.football-logos.cc/logos/england/700x700/tranmere.fae8b954.png",
  "walsall": "https://assets.football-logos.cc/logos/england/700x700/walsall.79f6ba28.png",
  "york": "https://assets.football-logos.cc/logos/england/700x700/york.6ed1b103.png",
  "bolton": "https://assets.football-logos.cc/logos/england/700x700/bolton.ef0a1fe7.png",
  "lincoln-city": "https://assets.football-logos.cc/logos/england/700x700/lincoln-city.7952f8a6.png",
  "west-ham": "https://assets.football-logos.cc/logos/england/700x700/west-ham.f5e80dff.png",

  "athletic": "https://assets.football-logos.cc/logos/brazil/700x700/athletic.9f09aa77.png",
  "fortaleza": "https://assets.football-logos.cc/logos/brazil/700x700/fortaleza.b0aa0e9c.png",
  "londrina": "https://assets.football-logos.cc/logos/brazil/700x700/londrina.87afbee1.png",
  "sao-bernardo": "https://assets.football-logos.cc/logos/brazil/700x700/sao-bernardo.469ae35c.png",
  "itabaiana": "https://assets.football-logos.cc/logos/brazil/700x700/itabaiana.d5e947da.png",
  "anapolis": "https://assets.football-logos.cc/logos/brazil/700x700/anapolis.6340f789.png",
  "barra": "https://assets.football-logos.cc/logos/brazil/700x700/barra.949cc5c7.png",
  "botafogo-pb": "https://assets.football-logos.cc/logos/brazil/700x700/botafogo-pb.cd294317.png",
  "brusque": "https://assets.football-logos.cc/logos/brazil/700x700/brusque.5511cc9f.png",
  "caxias": "https://assets.football-logos.cc/logos/brazil/700x700/caxias.87683e4f.png",
  "confianca": "https://assets.football-logos.cc/logos/brazil/700x700/confianca.5fd4e2d0.png",
  "floresta": "https://assets.football-logos.cc/logos/brazil/700x700/floresta.f5b8e67a.png",
  "inter-de-limeira": "https://assets.football-logos.cc/logos/brazil/700x700/inter-de-limeira.052ad3c9.png",
  "ituano": "https://assets.football-logos.cc/logos/brazil/700x700/ituano.2f59703e.png",
  "maranhao": "https://assets.football-logos.cc/logos/brazil/700x700/maranhao.6afcb6d2.png",
  "maringa": "https://assets.football-logos.cc/logos/brazil/700x700/maringa.ca053062.png",
  "santa-cruz": "https://assets.football-logos.cc/logos/brazil/700x700/santa-cruz.dec0f5ff.png",
  "ypiranga": "https://assets.football-logos.cc/logos/brazil/700x700/ypiranga.121585e7.png",
  "ferroviaria": "https://assets.football-logos.cc/logos/brazil/700x700/ferroviaria.ee71494b.png",
  "volta-redonda": "https://assets.football-logos.cc/logos/brazil/700x700/volta-redonda.9e002e7b.png",
  "nacional-am": "https://assets.football-logos.cc/logos/brazil/700x700/nacional-am.aa54e40a.png",
  "manauara": "https://assets.football-logos.cc/logos/brazil/700x700/manauara.cf8ca82f.png",
  "sao-raimundo-rr": "https://assets.football-logos.cc/logos/brazil/700x700/sao-raimundo-rr.98fc977b.png",
  "manaus": "https://assets.football-logos.cc/logos/brazil/700x700/manaus.2b5d81f0.png",
  "gremio-atletico-sampaio": "https://assets.football-logos.cc/logos/brazil/700x700/gremio-atletico-sampaio.fcf1c01a.png",
  "monte-roraima": "https://assets.football-logos.cc/logos/brazil/700x700/monte-roraima.03cd524e.png",
  "porto-velho": "https://assets.football-logos.cc/logos/brazil/700x700/porto-velho.b560f3ea.png",
  "araguaina": "https://assets.football-logos.cc/logos/brazil/700x700/araguaina.469013e4.png",
  "guapore": "https://assets.football-logos.cc/logos/brazil/700x700/guapore.fb955764.png",
  "independencia-ac": "https://assets.football-logos.cc/logos/brazil/700x700/independencia-ac.c4e57851.png",
  "galvez": "https://assets.football-logos.cc/logos/brazil/700x700/galvez.a1e7e88d.png",
  "humaita-ac": "https://assets.football-logos.cc/logos/brazil/700x700/humaita-ac.bf6d9cf7.png",
  "gama": "https://assets.football-logos.cc/logos/brazil/700x700/gama.c7592aa4.png",
  "luverdense": "https://assets.football-logos.cc/logos/brazil/700x700/luverdense.dc71e0c4.png",
  "aparecidense": "https://assets.football-logos.cc/logos/brazil/700x700/aparecidense.c9783bb2.png",
  "brasiliense": "https://assets.football-logos.cc/logos/brazil/700x700/brasiliense.f0e85301.png",
  "primavera": "https://assets.football-logos.cc/logos/brazil/700x700/primavera.74d207eb.png",
  "inhumas": "https://assets.football-logos.cc/logos/brazil/700x700/inhumas.4105deec.png",
  "capital-cf": "https://assets.football-logos.cc/logos/brazil/700x700/capital-cf.ff7ea45a.png",
  "goiatuba": "https://assets.football-logos.cc/logos/brazil/700x700/goiatuba.b67e8789.png",
  "mixto": "https://assets.football-logos.cc/logos/brazil/700x700/mixto.907746e2.png",
  "operario-varzea-grandense": "https://assets.football-logos.cc/logos/brazil/700x700/operario-varzea-grandense.253f6334.png",
  "uniao-rondonopolis": "https://assets.football-logos.cc/logos/brazil/700x700/uniao-rondonopolis.4ace726e.png",
  "ceilandia": "https://assets.football-logos.cc/logos/brazil/700x700/ceilandia.9d5edd5c.png",
  "imperatriz": "https://assets.football-logos.cc/logos/brazil/700x700/imperatriz.369c3edf.png",
  "trem": "https://assets.football-logos.cc/logos/brazil/700x700/trem.ad0923df.png",
  "aguia-de-maraba": "https://assets.football-logos.cc/logos/brazil/700x700/aguia-de-maraba.7f9508bc.png",
  "tuna-luso": "https://assets.football-logos.cc/logos/brazil/700x700/tuna-luso.7e7b3f7a.png",
  "tocantinopolis": "https://assets.football-logos.cc/logos/brazil/700x700/tocantinopolis.2da49083.png",
  "oratorio": "https://assets.football-logos.cc/logos/brazil/700x700/oratorio.4ec32521.png",
  "maracana": "https://assets.football-logos.cc/logos/brazil/700x700/maracana.18b69502.png",
  "iguatu": "https://assets.football-logos.cc/logos/brazil/700x700/iguatu.c4c1ad09.png",
  "iape": "https://assets.football-logos.cc/logos/brazil/700x700/iape.528d170a.png",
  "sampaio-correa": "https://assets.football-logos.cc/logos/brazil/700x700/sampaio-correa.d4b29471.png",
  "moto-club-sao-luis": "https://assets.football-logos.cc/logos/brazil/700x700/moto-club-sao-luis.3d27f76d.png",
  "parnahyba": "https://assets.football-logos.cc/logos/brazil/700x700/parnahyba.401ea299.png",
  "fluminense-pi": "https://assets.football-logos.cc/logos/brazil/700x700/fluminense-pi.759d6101.png",
  "piaui": "https://assets.football-logos.cc/logos/brazil/700x700/piaui.88945bc6.png",
  "ferroviario-ce": "https://assets.football-logos.cc/logos/brazil/700x700/ferroviario-ce.2c64a451.png",
  "altos": "https://assets.football-logos.cc/logos/brazil/700x700/altos.c6ee62f2.png",
  "atletico-cearense": "https://assets.football-logos.cc/logos/brazil/700x700/atletico-cearense.82726b02.png",
  "tirol": "https://assets.football-logos.cc/logos/brazil/700x700/tirol.1be4d69a.png",
  "america-rn": "https://assets.football-logos.cc/logos/brazil/700x700/america-rn.a6b4beff.png",
  "maguary-pe": "https://assets.football-logos.cc/logos/brazil/700x700/maguary-pe.17d7315d.png",
  "abc": "https://assets.football-logos.cc/logos/brazil/700x700/abc.9a745131.png",
  "sousa": "https://assets.football-logos.cc/logos/brazil/700x700/sousa.9975e730.png",
  "central-pe": "https://assets.football-logos.cc/logos/brazil/700x700/central-pe.c91595e2.png",
  "laguna-rn": "https://assets.football-logos.cc/logos/brazil/700x700/laguna-rn.0aee2f03.png",
  "treze": "https://assets.football-logos.cc/logos/brazil/700x700/treze.55f18fd3.png",
  "sergipe": "https://assets.football-logos.cc/logos/brazil/700x700/sergipe.c2f55fbf.png",
  "serra-branca": "https://assets.football-logos.cc/logos/brazil/700x700/serra-branca.73a0a5a3.png",
  "lagarto": "https://assets.football-logos.cc/logos/brazil/700x700/lagarto.67b58658.png",
  "retro": "https://assets.football-logos.cc/logos/brazil/700x700/retro.039fab4b.png",
  "decisao": "https://assets.football-logos.cc/logos/brazil/700x700/decisao.f13fb16e.png",
  "csa": "https://assets.football-logos.cc/logos/brazil/700x700/csa.2cf265ce.png",
  "juazeirense": "https://assets.football-logos.cc/logos/brazil/700x700/juazeirense.0df2ca83.png",
  "asa": "https://assets.football-logos.cc/logos/brazil/700x700/asa.27f46fa4.png",
  "jacuipense": "https://assets.football-logos.cc/logos/brazil/700x700/jacuipense.cdb2e255.png",
  "cse": "https://assets.football-logos.cc/logos/brazil/700x700/cse.ce7ac827.png",
  "atletico-de-alagoinhas": "https://assets.football-logos.cc/logos/brazil/700x700/atletico-de-alagoinhas.927acbb6.png",
  "uberlandia": "https://assets.football-logos.cc/logos/brazil/700x700/uberlandia.b6151a23.png",
  "betim": "https://assets.football-logos.cc/logos/brazil/700x700/betim.10e75926.png",
  "crac": "https://assets.football-logos.cc/logos/brazil/700x700/crac.7f30bbc5.png",
  "ivinhema": "https://assets.football-logos.cc/logos/brazil/700x700/ivinhema.99731d8a.png",
  "operario-ms": "https://assets.football-logos.cc/logos/brazil/700x700/operario-ms.33bf1adc.png",
  "democrata-gv": "https://assets.football-logos.cc/logos/brazil/700x700/democrata-gv.c2af088c.png",
  "tombense": "https://assets.football-logos.cc/logos/brazil/700x700/tombense.6e1646b6.png",
  "vitoria-es": "https://assets.football-logos.cc/logos/brazil/700x700/vitoria-es.7e4646c9.png",
  "rio-branco-es": "https://assets.football-logos.cc/logos/brazil/700x700/rio-branco-es.b248ea71.png",
  "porto-ba": "https://assets.football-logos.cc/logos/brazil/700x700/porto-ba.114dbd8f.png",
  "real-noroeste": "https://assets.football-logos.cc/logos/brazil/700x700/real-noroeste.7dd7667f.png",
  "portuguesa": "https://assets.football-logos.cc/logos/brazil/700x700/portuguesa.6da8e896.png",
  "agua-santa": "https://assets.football-logos.cc/logos/brazil/700x700/agua-santa.0b3791e2.png",
  "portuguesa-rj": "https://assets.football-logos.cc/logos/brazil/700x700/portuguesa-rj.e342eeed.png",
  "america-rj": "https://assets.football-logos.cc/logos/brazil/700x700/america-rj.d8446fdf.png",
  "madureira": "https://assets.football-logos.cc/logos/brazil/700x700/madureira.ad576967.png",
  "pouso-alegre": "https://assets.football-logos.cc/logos/brazil/700x700/pouso-alegre.85045133.png",
  "xv-de-piracicaba": "https://assets.football-logos.cc/logos/brazil/700x700/xv-de-piracicaba.d0047ee0.png",
  "noroeste": "https://assets.football-logos.cc/logos/brazil/700x700/noroeste.dd255d98.png",
  "velo-clube": "https://assets.football-logos.cc/logos/brazil/700x700/velo-clube.33b51a08.png",
  "sampaio-correa-rj": "https://assets.football-logos.cc/logos/brazil/700x700/sampaio-correa-rj.7dfcc301.png",
  "nova-iguacu": "https://assets.football-logos.cc/logos/brazil/700x700/nova-iguacu.c1664d9d.png",
  "marica": "https://assets.football-logos.cc/logos/brazil/700x700/marica.575b4c19.png",
  "santa-catarina": "https://assets.football-logos.cc/logos/brazil/700x700/santa-catarina.80932de8.png",
  "cianorte": "https://assets.football-logos.cc/logos/brazil/700x700/cianorte.b4bce48b.png",
  "fc-cascavel": "https://assets.football-logos.cc/logos/brazil/700x700/fc-cascavel.83bda8b6.png",
  "sao-luiz": "https://assets.football-logos.cc/logos/brazil/700x700/sao-luiz.22928afc.png",
  "joinville": "https://assets.football-logos.cc/logos/brazil/700x700/joinville.d6f74fec.png",
  "guarany-de-bage": "https://assets.football-logos.cc/logos/brazil/700x700/guarany-de-bage.c1ca842b.png",
  "blumenau": "https://assets.football-logos.cc/logos/brazil/700x700/blumenau.7461ade9.png",
  "marcilio-dias": "https://assets.football-logos.cc/logos/brazil/700x700/marcilio-dias.29307a4b.png",
  "sao-joseense": "https://assets.football-logos.cc/logos/brazil/700x700/sao-joseense.755b3936.png",
  "sao-jose-rs": "https://assets.football-logos.cc/logos/brazil/700x700/sao-jose-rs.7fef3330.png",
  "brasil-de-pelotas": "https://assets.football-logos.cc/logos/brazil/700x700/brasil-de-pelotas.7a2ad104.png",
  "azuriz": "https://assets.football-logos.cc/logos/brazil/700x700/azuriz.75998bd9.png",

  "wisla-plock": "https://upload.wikimedia.org/wikipedia/commons/0/0e/Wisla_P%C5%82ock.png",
  "lokomotiva-zagreb": "https://webp.vp.cdn.pxr.nl/tag/clubs/7nk3gfpmnuay3xe6v58zsvp0y.png?width=1200",
  "vukovar-1991": "https://hnk-vukovar1991.hr/wp-content/uploads/2024/07/grb-vukovar.png",
  "red-star-belgrade": "https://a.espncdn.com/i/teamlogos/soccer/500/2290.png",
  partizan: "https://a.espncdn.com/i/teamlogos/soccer/500/541.png",
  "western-sydney-wanderers": "https://r2.thesportsdb.com/images/media/team/badge/yotugj1759632879.png",
  "maghreb-fes": "https://r2.thesportsdb.com/images/media/team/badge/l8ma1e1653314001.png",
  "asteras-aktor": "https://www.thesportsdb.com/images/media/team/badge/eaf2vb1785777279.png",
  "ael-larissa": "https://r2.thesportsdb.com/images/media/team/badge/xlln3b1782459015.png",
  panserraikos: "https://r2.thesportsdb.com/images/media/team/badge/uz7slk1689689598.png",
  "slavia-prague": "https://r2.thesportsdb.com/images/media/team/badge/l7kl4n1759252139.png",
  "sparta-prague": "https://r2.thesportsdb.com/images/media/team/badge/j00qct1718287150.png",
  karvina: "https://r2.thesportsdb.com/images/media/team/badge/5w2blo1578836734.png",
  teplice: "https://r2.thesportsdb.com/images/media/team/badge/0hnqi61777766291.png",
  "ittihad-tanger": "https://www.irtfoot.ma/assets/logo.png",
  "haras-el-hodood": "https://r2.thesportsdb.com/images/media/team/badge/jbz3fc1729784423.png",
  "al-shabab-riyadh": "https://assets.football-logos.cc/logos/saudi-arabia/1500x1500/al-shabab.787733e5.png",
  "zhejiang-fc": "https://assets.football-logos.cc/logos/china/1500x1500/zhejiang-professional.dc402788.png",
  swansea: "https://assets.football-logos.cc/logos/england/1500x1500/swansea-city.fff229fe.png",
  wrexham: "https://assets.football-logos.cc/logos/england/1500x1500/wrexham.eaf0e9de.png",
  "rwd-molenbeek": "https://r2.thesportsdb.com/images/media/team/badge/gyv8231753030497.png",
  "rapid-wien": "https://a.espncdn.com/i/teamlogos/soccer/500/519.png",
  "austria-wien": "https://a.espncdn.com/i/teamlogos/soccer/500/1382.png",
  instituto: "https://a.espncdn.com/i/teamlogos/soccer/500/2975.png",
  "estudiantes-rio-cuarto": "https://a.espncdn.com/i/teamlogos/soccer/500/19685.png",
  "river-plate-uru": "https://r2.thesportsdb.com/images/media/team/badge/vstxtq1473541083.png",
  "alianza-universidad": "https://r2.thesportsdb.com/images/media/team/badge/z3nftr1681318889.png",
  "al-riyadh": "https://a.espncdn.com/i/teamlogos/soccer/500/21965.png",
  "tokyo-verdy": "https://a.espncdn.com/i/teamlogos/soccer/500/3393.png",
  goias: "https://static.goiasec.com.br/upload/editor/2021/04/ESCUDO-OFICIAL-PANTONE-3537C-1-1024x1024.png",
  ...RUSSIA_UKRAINE_CLUB_ASSETS,
};

const TEAM_QUERY_OVERRIDES = {
  athletico: "Athletico Paranaense",
  "atletico-mg": "Atletico Mineiro",
  "bragantino": "Red Bull Bragantino",
  gremio: "Gremio",
  "man-city": "Manchester City",
  girona: "Girona",
  "man-utd": "Manchester United",
  "nottingham-forest": "Nottingham Forest",
  "real-betis": "Real Betis",
  inter: "Inter Milan",
  milan: "AC Milan",
  napoli: "Napoli",
  roma: "AS Roma",
  lecce: "Lecce",
  sassuolo: "Sassuolo",
  bayern: "Bayern Munich",
  "werder-bremen": "Werder Bremen",
  mainz: "Mainz",
  "union-berlin": "Union Berlin",
  schalke: "Schalke",
  paderborn: "Paderborn",
  psg: "Paris Saint Germain",
  monaco: "Monaco",
  rennes: "Rennes",
  "paris-fc": "Paris FC",
  "athletic-bilbao": "Athletic Club",
  "deportivo-coruna": "Deportivo La Coruna",
  "gladbach": "Borussia Monchengladbach",
  "vitoria-guimaraes": "Vitoria Guimaraes",
  sporting: "Sporting CP",
  "nacional-madeira": "Nacional Madeira",
  psv: "PSV",
  utrecht: "Utrecht",
  twente: "Twente",
  "sparta-rotterdam": "Sparta Rotterdam",
  "nec-nijmegen": "NEC",
  "willem-ii": "Willem II",
  "pec-zwolle": "PEC Zwolle",
  telstar: "Telstar",
  "racing-club": "Racing Club",
  independiente: "Independiente",
  "san-lorenzo": "San Lorenzo",
  "newells": "Newells Old Boys",
  "nacional-uru": "Nacional Montevideo",
  "colo-colo": "Colo Colo",
  "u-catolica": "Universidad Catolica Chile",
  "u-de-chile": "Universidad de Chile",
  nublense: "Nublense",
  "atletico-nacional": "Atletico Nacional Medellin",
  junior: "Junior",
  "deportes-tolima": "Deportes Tolima",
  "once-caldas": "Once Caldas",
  "deportivo-pasto": "Deportivo Pasto",
  trinidense: "Sportivo Trinidense",
  "general-caballero": "General Caballero",
  "u-catolica-ecu": "Universidad Catolica Ecuador",
  "universitario": "Universitario de Deportes",
  "club-america": "Club America",
  "chivas": "Guadalajara",
  "pumas-unam": "Pumas UNAM",
  "tigres-uanl": "Tigres",
  toluca: "Toluca",
  pachuca: "Pachuca",
  "club-leon": "Leon",
  "inter-miami": "Inter Miami",
  "nycfc": "New York City FC",
  lafc: "Los Angeles FC",
  "seattle-sounders": "Seattle Sounders",
  "club-brugge": "Club Brugge",
  gent: "KAA Gent",
  "standard-liege": "Standard Liege",
  "union-sg": "Union Saint-Gilloise",
  "sint-truiden": "Sint-Truiden",
  "oh-leuven": "OH Leuven",
  "rwd-molenbeek": "RWD Molenbeek",
  fenerbahce: "Fenerbahce",
  besiktas: "Besiktas",
  basaksehir: "Istanbul Basaksehir",
  "adana-demirspor": "Adana Demirspor",
  kasimpasa: "Kasimpasa",
  genclerbirligi: "Genclerbirligi",
  goztepe: "Goztepe",
  rizespor: "Caykur Rizespor",
  "sturm-graz": "Sturm Graz",
  salzburg: "Red Bull Salzburg",
  "rapid-wien": "Rapid Wien",
  "austria-wien": "Austria Wien",
  "wolfsberger-ac": "Wolfsberger AC",
  "austria-klagenfurt": "Austria Klagenfurt",
  "grazer-ak": "Grazer AK",
  "wsg-tirol": "WSG Tirol",
  "blau-weiss-linz": "Blau Weiss Linz",
  "young-boys": "BSC Young Boys",
  servette: "Servette FC",
  grasshoppers: "Grasshopper Club Zurich",
  "st-gallen": "St Gallen",
  "lausanne-sport": "Lausanne Sport",
  "dundee-united": "Dundee United",
  "st-mirren": "St Mirren",
  "ross-county": "Ross County",
  "st-johnstone": "St Johnstone",
};

const TEAM_ID_OVERRIDES = {
  // Golfo, Irã, Tunísia e Primera Nacional: a busca em lote da conta gratuita não traz todos.
  "shabab-al-ahli": "137828",
  "sharjah-fc": "137829",
  "united-fc-dubai": "156157",
  "khor-fakkan": "137842",
  "qatar-sc": "137995",
  "lusail-sc": "155255",
  persepolis: "139013",
  sepahan: "139014",
  "tractor-tabriz": "139162",
  paykan: "139164",
  nassaji: "139158",
  "sanat-naft": "139166",
  "us-monastir": "139871",
  "stade-tunisien": "139869",
  "us-ben-guerdane": "139870",
  "olympique-beja": "140430",
  "ps-sakiet-eddaier": "156381",
  "js-omrane": "152591",
  "colon-santa-fe": "135157",
  // Romênia, Bulgária, Chipre, Hungria, Costa Rica e Tailândia: ids conferidos um a um.
  saprissa: "139011",
  alajuelense: "139703",
  herediano: "139105",
  cartagines: "139705",
  "sporting-fc-costa-rica": "140122",
  "puntarenas-fc": "146464",
  "perez-zeledon": "139707",
  "ad-san-carlos": "139010",
  "inter-san-carlos": "155931",
  "escorpiones-belen": "156436",
  "buriram-united": "139208",
  "port-fc-thailand": "139221",
  "bangkok-united": "139222",
  "bg-pathum-united": "139227",
  "ratchaburi-fc": "139217",
  "pt-prachuap": "139210",
  "chiangrai-united": "139019",
  "chonburi-fc": "139209",
  "lamphun-warriors": "143534",
  "ayutthaya-united": "139239",
  "uthai-thani-fc": "139235",
  "sukhothai-fc": "139211",
  "rayong-fc": "139232",
  "sisaket-united": "149121",
  "rasisalai-united": "152721",
  "pattani-fc": "152723",
  fcsb: "134005",
  "universitatea-craiova": "138188",
  "cfr-cluj": "133955",
  "rapid-bucuresti": "134017",
  "dinamo-bucuresti": "134121",
  "universitatea-cluj": "138198",
  "farul-constanta": "138926",
  "petrolul-ploiesti": "134398",
  "corvinul-hunedoara": "147629",
  "arges-pitesti": "138932",
  "uta-arad": "138924",
  "sepsi-osk": "138192",
  "otelul-galati": "135929",
  "fc-botosani": "138191",
  "fc-voluntari": "138197",
  csikszereda: "138930",
  ludogorets: "133981",
  "levski-sofia": "134085",
  "cska-sofia": "134088",
  "cska-1948": "140107",
  "botev-plovdiv": "134343",
  "lokomotiv-plovdiv": "134092",
  "arda-kardzhali": "137916",
  "cherno-more": "137915",
  "slavia-sofia": "137914",
  "lokomotiv-sofia": "140769",
  "spartak-varna": "142832",
  "botev-vratsa": "137920",
  "septemvri-sofia": "140036",
  "pafos-fc": "137928",
  "omonia-nicosia": "133986",
  apoel: "133999",
  "aek-larnaca": "136251",
  "apollon-limassol": "134407",
  "aris-limassol": "141094",
  "ael-limassol": "137922",
  anorthosis: "133994",
  "olympiakos-nicosia": "137927",
  "nea-salamina": "137926",
  "omonia-aradippou": "141101",
  "omonia-29m": "143789",
  karmiotissa: "140064",
  "krasava-ypsonas": "141098",
  ferencvaros: "134620",
  "eto-gyor": "134314",
  "puskas-akademia": "138182",
  debrecen: "133945",
  "paksi-fc": "138185",
  ujpest: "138183",
  "kispest-honved": "134070",
  "mtk-budapest": "134028",
  vasas: "141231",
  zalaegerszeg: "138186",
  kisvarda: "138184",
  "nyiregyhaza-spartacus": "141223",
  // Evita que a busca por nome confunda o Liverpool FC com AFC Liverpool.
  liverpool: "133602",
  "man-city": "133613",
  girona: "134700",
  "man-utd": "133612",
  "real-madrid": "133738",
  "rayo-vallecano": "133728",
  malaga: "133736",
  nice: "133712",
  stuttgart: "133660",
  koln: "133654",
  internacional: "134281",
  palmeiras: "134465",
  mallorca: "133733",
  nantes: "133861",
  "river-plate": "135171",
  "independiente-medellin": "137613",
};

const GLOBAL_COMPETITIONS = {
  libertadores: "4501",
  mundial: "4503",
  championsLeague: "4480",
  europaLeague: "4481",
  conferenceLeague: "5071",
  concacafChampions: "4721",
  recopaSudamericana: "5665",
  uefaSuperCup: "4512",
};

const STOP_WORDS = new Set([
  "1",
  "1907",
  "club",
  "clube",
  "football",
  "futebol",
  "futbol",
  "calcio",
  "association",
  "associacao",
  "sociedade",
  "sport",
  "sporting",
  "deportivo",
  "deportiva",
  "desportivo",
  "desportiva",
  "atletico",
  "athletic",
  "fc",
  "cf",
  "ac",
  "sc",
  "afc",
  "cd",
  "ec",
  "sa",
  "the",
  "do",
  "da",
  "de",
  "del",
  "la",
  "el",
]);

const source = (await Promise.all([
  readFile(DATA_FILE, "utf8"),
  readFile(path.join(ROOT, "app", "legacy-clubs.ts"), "utf8"),
  readFile(path.join(ROOT, "app", "career", "second-divisions.ts"), "utf8"),
  readFile(path.join(ROOT, "app", "brazil-clubs.ts"), "utf8"),
  readFile(path.join(ROOT, "app", "english-2026-clubs.ts"), "utf8"),
  readFile(path.join(ROOT, "app", "russia-ukraine-2026-clubs.ts"), "utf8"),
  readFile(path.join(ROOT, "app", "middle-east-2026-clubs.ts"), "utf8"),
  readFile(path.join(ROOT, "app", "tunisia-2026-clubs.ts"), "utf8"),
  readFile(path.join(ROOT, "app", "argentina-clubs.ts"), "utf8"),
  readFile(path.join(ROOT, "app", "eastern-europe-2026-clubs.ts"), "utf8"),
  readFile(path.join(ROOT, "app", "costa-rica-2026-clubs.ts"), "utf8"),
  readFile(path.join(ROOT, "app", "thailand-2026-clubs.ts"), "utf8"),
])).join("\n");
const clubs = [...source.matchAll(/\{ id: "([^"]+)", name: "([^"]+)", shortName: "([^"]+)", abbr: "([^"]+)", city: "[^"]+"[^}]*countryId: "([^"]+)", leagueId: "([^"]+)"/g)]
  .map((match) => ({
    id: match[1],
    name: match[2],
    shortName: match[3],
    abbr: match[4],
    countryId: match[5],
    leagueId: match[6],
  }));
// As cinco segundas divisões europeias usam tuplas no lugar de objetos Club.
for (const [, countryId, leagueId, rows] of source.matchAll(/clubsFor\("([^"]+)", "([^"]+)", \[([\s\S]*?)\n\]\);/g)) {
  for (const [, id, name, shortName, abbr] of rows.matchAll(/\["([^"]+)", "([^"]+)", "([^"]+)", "([^"]+)"/g)) {
    clubs.push({ id, name, shortName, abbr, countryId, leagueId });
  }
}
const leagues = [...source.matchAll(/\{ id: "([^"]+)", countryId: "([^"]+)", name: "([^"]+)", cupName: "([^"]+)"/g)]
  .map((match) => ({ id: match[1], countryId: match[2], name: match[3], cupName: match[4] }));

if (!clubs.length || !leagues.length) throw new Error("Não foi possível ler os clubes e ligas de app/game-data.ts.");

await Promise.all([
  mkdir(path.join(ASSET_ROOT, "clubs"), { recursive: true }),
  mkdir(path.join(ASSET_ROOT, "flags"), { recursive: true }),
  mkdir(path.join(ASSET_ROOT, "competitions", "leagues"), { recursive: true }),
  mkdir(path.join(ASSET_ROOT, "competitions", "cups"), { recursive: true }),
  mkdir(path.join(ASSET_ROOT, "competitions", "supercups"), { recursive: true }),
]);

let lastApiRequest = 0;
let manifest = {
  generatedAt: new Date().toISOString(),
  providers: {
    clubsAndCompetitions: "TheSportsDB",
    flags: "FlagCDN",
  },
  clubs: {},
  flags: {},
  competitions: {},
};
if (missingOnly || repairOnly) {
  try {
    manifest = JSON.parse(await readFile(path.join(ASSET_ROOT, "football-assets.json"), "utf8"));
    manifest.generatedAt = new Date().toISOString();
  } catch {
    throw new Error("Rode a sincronização completa antes de usar --missing.");
  }
}
const queuedDownloads = [];

function plain(value = "") {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function meaningful(value = "") {
  return plain(value)
    .split(" ")
    .filter((token) => token && !STOP_WORDS.has(token))
    .join(" ");
}

function variants(team) {
  return [
    team.strTeam,
    team.strTeamShort,
    ...(team.strTeamAlternate ?? "").split(","),
  ].filter(Boolean);
}

function similarity(a, b) {
  const rawLeft = plain(a);
  const rawRight = plain(b);
  if (!rawLeft || !rawRight) return 0;
  if (rawLeft === rawRight) return 1;
  if (rawLeft.replaceAll(" ", "") === rawRight.replaceAll(" ", "")) return 0.96;
  const left = meaningful(a);
  const right = meaningful(b);
  if (!left || !right) return 0;
  if (left === right) return 0.94;
  if (left.replaceAll(" ", "") === right.replaceAll(" ", "")) return 0.92;
  if (left.includes(right) || right.includes(left)) return 0.84;
  const leftTokens = new Set(left.split(" "));
  const rightTokens = new Set(right.split(" "));
  const intersection = [...leftTokens].filter((token) => rightTokens.has(token)).length;
  const union = new Set([...leftTokens, ...rightTokens]).size;
  return union ? intersection / union : 0;
}

function teamScore(club, team, enforceCountry = false) {
  const names = [club.name, club.shortName, TEAM_QUERY_OVERRIDES[club.id]].filter(Boolean);
  const bestNameScore = Math.max(...names.flatMap((name) => variants(team).map((variant) => similarity(name, variant))), 0);
  const acceptedCountries = COUNTRY_NAMES[club.countryId] ?? [];
  const countryMatches = acceptedCountries.includes(plain(team.strCountry));
  if (enforceCountry && team.strCountry && !countryMatches) return -1;
  return bestNameScore + (countryMatches ? 0.12 : 0);
}

function auditManifestClubMappings() {
  const clubIndex = new Map(clubs.map((club) => [club.id, club]));
  const claims = new Map();
  for (const [clubId, asset] of Object.entries(manifest.clubs)) {
    const club = clubIndex.get(clubId);
    if (!club) {
      delete manifest.clubs[clubId];
      continue;
    }
    if (asset.externalSource && EXTERNAL_CLUB_ASSETS[clubId] === asset.externalSource) continue;
    if (!asset.providerId || !asset.providerName) {
      delete manifest.clubs[clubId];
      continue;
    }
    const nameScore = Math.max(
      similarity(club.name, asset.providerName),
      similarity(club.shortName, asset.providerName),
      similarity(TEAM_QUERY_OVERRIDES[club.id] ?? "", asset.providerName),
    );
    if (nameScore < 0.42) {
      delete manifest.clubs[clubId];
      continue;
    }
    const previous = claims.get(asset.providerId);
    if (!previous || nameScore > previous.score) {
      if (previous) delete manifest.clubs[previous.clubId];
      claims.set(asset.providerId, { clubId, score: nameScore });
    } else {
      delete manifest.clubs[clubId];
    }
  }
}

async function apiJson(endpoint, attempt = 0) {
  const elapsed = Date.now() - lastApiRequest;
  if (elapsed < 2050) await new Promise((resolve) => setTimeout(resolve, 2050 - elapsed));
  const response = await fetch(`${API_ROOT}/${endpoint}`, {
    headers: { "User-Agent": "Futbobo asset sync (github.com/erereck/futbobo)" },
  });
  lastApiRequest = Date.now();
  if (response.status === 429 && attempt < 5) {
    const backoff = 4000 * (attempt + 1);
    console.log(`\nLimite temporário da API; nova tentativa em ${backoff / 1000}s (${attempt + 1}/5)...`);
    await new Promise((resolve) => setTimeout(resolve, backoff));
    return apiJson(endpoint, attempt + 1);
  }
  if (response.status === 429) {
    console.warn(`TheSportsDB continuou limitando ${endpoint}; asset ignorado sem abortar a sincronização.`);
    return {};
  }
  if (!response.ok) throw new Error(`TheSportsDB respondeu ${response.status} em ${endpoint}`);
  return response.json();
}

async function fileExists(file) {
  try {
    return (await stat(file)).size > 0;
  } catch {
    return false;
  }
}

async function espnLeagueTeams(leagueId) {
  const response = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${leagueId}/teams?limit=100`, {
    headers: { "User-Agent": "Futbobo asset sync (github.com/erereck/futbobo)" },
  });
  if (!response.ok) return [];
  const payload = await response.json();
  const rows = payload?.sports?.[0]?.leagues?.[0]?.teams ?? [];
  return rows.map(({ team }) => ({
    idTeam: `espn:${team.id}`,
    strTeam: team.displayName,
    strTeamShort: team.shortDisplayName,
    strTeamAlternate: [team.location, team.name, team.abbreviation].filter(Boolean).join(","),
    strSport: "Soccer",
    strBadge: team.logos?.find((logo) => logo.rel?.includes("default"))?.href ?? team.logos?.[0]?.href,
  }));
}

async function writeVerifiedClubAssetIds() {
  const verifiedIds = [];
  for (const clubId of Object.keys(manifest.clubs).sort()) {
    if (await fileExists(path.join(ASSET_ROOT, "clubs", `${clubId}.png`))) verifiedIds.push(clubId);
  }
  const source = [
    "// Gerado a partir de public/assets/football-assets.json. Somente escudos auditados entram aqui.",
    "export const VERIFIED_CLUB_ASSET_IDS = new Set([",
    ...verifiedIds.map((clubId) => `  \"${clubId}\",`),
    "]);",
    "",
  ].join("\n");
  await writeFile(VERIFIED_ASSETS_FILE, source, "utf8");
}

function queueImage(url, destination, metadataTarget, metadata) {
  if (!url) return;
  queuedDownloads.push({ url, destination });
  Object.assign(metadataTarget, metadata, { source: url });
}

async function downloadImage({ url, destination }) {
  if (!refresh && await fileExists(destination)) return "cached";
  const response = await fetch(url, {
    headers: url.startsWith("https://assets.football-logos.cc/")
      ? { "User-Agent": "Mozilla/5.0", Referer: "https://football-logos.cc/" }
      : { "User-Agent": "Futbobo asset sync (github.com/erereck/futbobo)" },
  });
  if (!response.ok) return "failed";
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) return "failed";
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 100) return "failed";
  const image = !contentType.startsWith("image/png") && destination.endsWith(".png")
    ? await sharp(bytes).resize(192, 192, { fit: "inside" }).png().toBuffer()
    : bytes;
  await writeFile(destination, image);
  return "downloaded";
}

function chooseTeam(club, candidates, enforceCountry = false) {
  return candidates
    .filter((team) => (
      team?.strSport === "Soccer"
      && team.strBadge
      && team.strGender !== "Female"
      && !/\b(women|feminino|femenino|u-?\d{2}|under-?\d{2})\b/i.test(team.strTeam)
    ))
    .map((team) => ({ team, score: teamScore(club, team, enforceCountry) }))
    .sort((a, b) => b.score - a.score)[0];
}

function findCompetitionId(teamRows, wantedName) {
  const wanted = meaningful(wantedName);
  for (const team of teamRows) {
    const entries = [
      [team.strLeague, team.idLeague],
      ...Array.from({ length: 6 }, (_, index) => [team[`strLeague${index + 2}`], team[`idLeague${index + 2}`]]),
    ];
    const exact = entries.find(([name, id]) => id && meaningful(name) === wanted);
    if (exact) return exact[1];
    const close = entries.find(([name, id]) => id && (meaningful(name).includes(wanted) || wanted.includes(meaningful(name))));
    if (close) return close[1];
  }
  return null;
}

if (missingOnly || repairOnly) {
  const remaining = [];
  for (const club of assetsOnly ? [] : clubs) {
    const externalSource = EXTERNAL_CLUB_ASSETS[club.id];
    if (externalClubsOnly && !externalSource) continue;
    if (missingOnly && externalSource) {
      manifest.clubs[club.id] = { providerName: club.name, externalSource };
      if (!await fileExists(path.join(ASSET_ROOT, "clubs", `${club.id}.png`))) {
        queueImage(
          externalSource,
          path.join(ASSET_ROOT, "clubs", `${club.id}.png`),
          manifest.clubs[club.id],
          { providerName: club.name, externalSource },
        );
      }
      continue;
    }
    if (externalClubsOnly) continue;
    if (
      (repairOnly && TEAM_ID_OVERRIDES[club.id])
      || (missingOnly && (
        !manifest.clubs[club.id]
        || !await fileExists(path.join(ASSET_ROOT, "clubs", `${club.id}.png`))
      ))
    ) remaining.push(club);
  }
  const resolvedByLeague = new Set();
  if (missingOnly) {
    for (const league of leagues) {
      const leagueClubs = remaining.filter((club) => club.leagueId === league.id);
      const searchName = LEAGUE_SEARCH_NAMES[league.id];
      if (!leagueClubs.length || !searchName) continue;
      process.stdout.write(`Recuperando ${league.name} em lote... `);
      const payload = await apiJson(`search_all_teams.php?l=${encodeURIComponent(searchName.replaceAll(" ", "_"))}`);
      const teams = (payload.teams ?? []).filter((team) => team.strSport === "Soccer");
      let leagueMatches = 0;
      for (const club of leagueClubs) {
        const choice = chooseTeam(club, teams);
        if (!choice?.team?.strBadge || choice.score < 0.48) continue;
        manifest.clubs[club.id] = {};
        queueImage(
          choice.team.strBadge,
          path.join(ASSET_ROOT, "clubs", `${club.id}.png`),
          manifest.clubs[club.id],
          { providerId: choice.team.idTeam, providerName: choice.team.strTeam },
        );
        resolvedByLeague.add(club.id);
        leagueMatches += 1;
      }
      console.log(`${leagueMatches}/${leagueClubs.length}`);
    }

    for (const league of leagues) {
      const leagueClubs = remaining.filter((club) => club.leagueId === league.id && !resolvedByLeague.has(club.id));
      const espnLeagueId = ESPN_LEAGUE_IDS[league.id];
      if (!leagueClubs.length || !espnLeagueId) continue;
      process.stdout.write(`Recuperando ${league.name} pela fonte reserva... `);
      const teams = await espnLeagueTeams(espnLeagueId);
      let leagueMatches = 0;
      for (const club of leagueClubs) {
        const choice = chooseTeam(club, teams);
        if (!choice?.team?.strBadge || choice.score < 0.42) continue;
        manifest.clubs[club.id] = {};
        queueImage(
          choice.team.strBadge,
          path.join(ASSET_ROOT, "clubs", `${club.id}.png`),
          manifest.clubs[club.id],
          { providerId: choice.team.idTeam, providerName: choice.team.strTeam, provider: "ESPN" },
        );
        resolvedByLeague.add(club.id);
        leagueMatches += 1;
      }
      console.log(`${leagueMatches}/${leagueClubs.length}`);
    }
  }
  const individualLookups = remaining.filter((club) => !resolvedByLeague.has(club.id));
  for (let index = 0; index < individualLookups.length; index += 1) {
    const club = individualLookups[index];
    const providerId = TEAM_ID_OVERRIDES[club.id];
    if (providerId) {
      process.stdout.write(`Confirmando ${index + 1}/${individualLookups.length}: ${club.shortName}... `);
      const payload = await apiJson(`lookupteam.php?id=${providerId}`);
      const exactChoice = chooseTeam(club, payload.teams ?? [], true);
      if (exactChoice?.team) {
        manifest.clubs[club.id] = {};
        queueImage(
          exactChoice.team.strBadge,
          path.join(ASSET_ROOT, "clubs", `${club.id}.png`),
          manifest.clubs[club.id],
          { providerId: exactChoice.team.idTeam, providerName: exactChoice.team.strTeam },
        );
        console.log("ok");
        continue;
      }
      console.log("não encontrado");
    }
    const queries = [...new Set([
      TEAM_QUERY_OVERRIDES[club.id],
      club.name,
      club.shortName,
      meaningful(club.shortName),
    ].filter(Boolean))];
    let choice;
    for (const query of queries) {
      process.stdout.write(`Recuperando ${index + 1}/${individualLookups.length}: ${club.shortName} (${query})... `);
      const payload = await apiJson(`searchteams.php?t=${encodeURIComponent(query)}`);
      choice = chooseTeam(club, payload.teams ?? [], true);
      if (choice?.score >= 0.2) {
        console.log("ok");
        break;
      }
      console.log("não encontrado");
      choice = undefined;
    }
    if (!choice?.team?.strBadge) continue;
    manifest.clubs[club.id] = {};
    queueImage(
      choice.team.strBadge,
      path.join(ASSET_ROOT, "clubs", `${club.id}.png`),
      manifest.clubs[club.id],
      { providerId: choice.team.idTeam, providerName: choice.team.strTeam },
    );
  }

  if (missingOnly) {
    for (const [countryId, code] of competitionOnly ? [] : Object.entries(FLAG_CODES)) {
      const destination = path.join(ASSET_ROOT, "flags", `${countryId}.png`);
      if (!refresh && await fileExists(destination)) continue;
      const url = `https://flagcdn.com/w160/${code}.png`;
      manifest.flags[countryId] = {};
      queueImage(url, destination, manifest.flags[countryId], { code });
    }

    const missingCompetitionLookups = [
      ...Object.entries(GLOBAL_COMPETITIONS).map(([key, providerId]) => ({ key, providerId, path: `${key}.png` })),
      ...Object.entries(LEAGUE_ID_OVERRIDES).map(([leagueId, providerId]) => ({
        key: `league:${leagueId}`,
        providerId,
        path: path.join("leagues", `${leagueId}.png`),
      })),
      ...Object.entries(CUP_ID_OVERRIDES).map(([leagueId, providerId]) => ({
        key: `cup:${leagueId}`,
        providerId,
        path: path.join("cups", `${leagueId}.png`),
      })),
      ...Object.entries(SUPER_CUP_ID_OVERRIDES).map(([leagueId, providerId]) => ({
        key: `supercup:${leagueId}`,
        providerId,
        path: path.join("supercups", `${leagueId}.png`),
      })),
    ];
    for (const lookup of missingCompetitionLookups.filter((item) => !competitionOnly || item.key === competitionOnly)) {
      const destination = path.join(ASSET_ROOT, "competitions", lookup.path);
      if (!refresh && await fileExists(destination)) continue;
      process.stdout.write(`Recuperando competição ${lookup.key}... `);
      const payload = await apiJson(`lookupleague.php?id=${lookup.providerId}`);
      const competition = payload.leagues?.[0];
      if (competition?.strBadge) {
        manifest.competitions[lookup.key] = {};
        queueImage(
          competition.strBadge,
          destination,
          manifest.competitions[lookup.key],
          { providerId: lookup.providerId, providerName: competition.strLeague },
        );
        console.log("ok");
      } else {
        console.log("sem imagem");
      }
    }
    for (const [key, asset] of Object.entries(EXTERNAL_COMPETITION_ASSETS).filter(([assetKey]) => !competitionOnly || assetKey === competitionOnly)) {
      const destination = path.join(ASSET_ROOT, "competitions", asset.path);
      if (!refresh && await fileExists(destination)) continue;
      manifest.competitions[key] = { providerName: asset.providerName };
      queueImage(asset.source, destination, manifest.competitions[key], { providerName: asset.providerName });
    }
  }

  let downloaded = 0;
  let failed = 0;
  for (let index = 0; index < queuedDownloads.length; index += 8) {
    const results = await Promise.all(queuedDownloads.slice(index, index + 8).map(downloadImage));
    downloaded += results.filter((result) => result === "downloaded").length;
    failed += results.filter((result) => result === "failed").length;
  }
  auditManifestClubMappings();
  await writeFile(path.join(ASSET_ROOT, "football-assets.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  await writeVerifiedClubAssetIds();
  console.log(`${repairOnly ? "Auditoria" : "Segunda passagem"}: ${downloaded} escudos atualizados; ${failed} falhas.`);
  process.exit(0);
}

const matched = new Map();
const leagueTeams = new Map();
const lookupClubs = clubs.filter((club) => !RUSSIA_UKRAINE_CLUB_ASSETS[club.id]);

for (const club of lookupClubs.filter((item) => TEAM_ID_OVERRIDES[item.id])) {
  const payload = await apiJson(`lookupteam.php?id=${TEAM_ID_OVERRIDES[club.id]}`);
  const choice = chooseTeam(club, payload.teams ?? [], true);
  if (choice?.team) matched.set(club.id, choice.team);
}

for (const league of leagues) {
  const searchName = LEAGUE_SEARCH_NAMES[league.id];
  if (!searchName) continue;
  process.stdout.write(`Buscando ${league.name}... `);
  const payload = await apiJson(`search_all_teams.php?l=${encodeURIComponent(searchName.replaceAll(" ", "_"))}`);
  const teams = (payload.teams ?? []).filter((team) => team.strSport === "Soccer");
  leagueTeams.set(league.id, teams);
  const leagueClubs = lookupClubs.filter((club) => club.leagueId === league.id);
  for (const club of leagueClubs) {
    if (matched.has(club.id)) continue;
    const choice = chooseTeam(club, teams);
    if (choice?.score >= 0.48) matched.set(club.id, choice.team);
  }
  console.log(`${matched.size}/${clubs.length} escudos identificados`);
}

const unmatched = lookupClubs.filter((club) => !matched.has(club.id));
for (let index = 0; index < unmatched.length; index += 1) {
  const club = unmatched[index];
  const query = TEAM_QUERY_OVERRIDES[club.id] ?? club.name;
  process.stdout.write(`Completando ${index + 1}/${unmatched.length}: ${club.shortName}... `);
  const payload = await apiJson(`searchteams.php?t=${encodeURIComponent(query)}`);
  const choice = chooseTeam(club, payload.teams ?? [], true);
  if (choice?.score >= 0.42) {
    matched.set(club.id, choice.team);
    console.log("ok");
  } else {
    console.log("fallback");
  }
}

for (const club of clubs) {
  const team = matched.get(club.id);
  if (!team?.strBadge) continue;
  manifest.clubs[club.id] = {};
  queueImage(
    team.strBadge,
    path.join(ASSET_ROOT, "clubs", `${club.id}.png`),
    manifest.clubs[club.id],
    { providerId: team.idTeam, providerName: team.strTeam },
  );
}

for (const [countryId, code] of Object.entries(FLAG_CODES)) {
  const url = `https://flagcdn.com/w160/${code}.png`;
  manifest.flags[countryId] = {};
  queueImage(url, path.join(ASSET_ROOT, "flags", `${countryId}.png`), manifest.flags[countryId], { code });
}

const competitionLookups = [];
for (const league of leagues) {
  const teams = leagueTeams.get(league.id) ?? [];
  const leagueProviderId = LEAGUE_ID_OVERRIDES[league.id] ?? teams.find((team) => team.idLeague)?.idLeague;
  const cupProviderId = CUP_ID_OVERRIDES[league.id] ?? findCompetitionId(teams, league.cupName);
  const superCupSearchName = SUPER_CUP_SEARCH_NAMES[league.id];
  const superCupProviderId = SUPER_CUP_ID_OVERRIDES[league.id]
    ?? (superCupSearchName ? findCompetitionId(teams, superCupSearchName) : null);
  if (leagueProviderId) competitionLookups.push({ key: `league:${league.id}`, providerId: leagueProviderId, path: path.join("leagues", `${league.id}.png`) });
  if (cupProviderId) competitionLookups.push({ key: `cup:${league.id}`, providerId: cupProviderId, path: path.join("cups", `${league.id}.png`) });
  if (superCupProviderId) competitionLookups.push({ key: `supercup:${league.id}`, providerId: superCupProviderId, path: path.join("supercups", `${league.id}.png`) });
  if (league.id === "mls") {
    const campeonesCupId = findCompetitionId(teams, "Campeones Cup");
    if (campeonesCupId) competitionLookups.push({ key: "campeonesCup", providerId: campeonesCupId, path: "campeonesCup.png" });
  }
}
for (const [key, providerId] of Object.entries(GLOBAL_COMPETITIONS)) {
  competitionLookups.push({ key, providerId, path: `${key}.png` });
}
for (const [key, asset] of Object.entries(EXTERNAL_COMPETITION_ASSETS)) {
  manifest.competitions[key] = { providerName: asset.providerName };
  queueImage(
    asset.source,
    path.join(ASSET_ROOT, "competitions", asset.path),
    manifest.competitions[key],
    { providerName: asset.providerName },
  );
}
for (const [clubId, source] of Object.entries(EXTERNAL_CLUB_ASSETS)) {
  const club = clubs.find((candidate) => candidate.id === clubId);
  if (!club) continue;
  manifest.clubs[clubId] = { providerName: club.name, externalSource: source };
  queueImage(
    source,
    path.join(ASSET_ROOT, "clubs", `${clubId}.png`),
    manifest.clubs[clubId],
    { providerName: club.name, externalSource: source },
  );
}

const uniqueLookups = [...new Map(competitionLookups.map((lookup) => [`${lookup.key}:${lookup.providerId}`, lookup])).values()];
for (const lookup of uniqueLookups) {
  process.stdout.write(`Baixando competição ${lookup.key}... `);
  const payload = await apiJson(`lookupleague.php?id=${lookup.providerId}`);
  const competition = payload.leagues?.[0];
  if (competition?.strBadge) {
    manifest.competitions[lookup.key] = {};
    queueImage(
      competition.strBadge,
      path.join(ASSET_ROOT, "competitions", lookup.path),
      manifest.competitions[lookup.key],
      { providerId: lookup.providerId, providerName: competition.strLeague },
    );
    console.log("ok");
  } else {
    console.log("fallback");
  }
}

let downloaded = 0;
let cached = 0;
let failed = 0;
for (let index = 0; index < queuedDownloads.length; index += 8) {
  const results = await Promise.all(queuedDownloads.slice(index, index + 8).map(downloadImage));
  downloaded += results.filter((result) => result === "downloaded").length;
  cached += results.filter((result) => result === "cached").length;
  failed += results.filter((result) => result === "failed").length;
}

auditManifestClubMappings();
await writeFile(path.join(ASSET_ROOT, "football-assets.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
await writeVerifiedClubAssetIds();

console.log("");
console.log(`Clubes com escudo: ${Object.keys(manifest.clubs).length}/${clubs.length}`);
console.log(`Bandeiras: ${Object.keys(manifest.flags).length}/${Object.keys(FLAG_CODES).length}`);
console.log(`Competições: ${Object.keys(manifest.competitions).length}/${competitionLookups.length}`);
console.log(`Arquivos baixados: ${downloaded}; em cache: ${cached}; falhas: ${failed}`);
