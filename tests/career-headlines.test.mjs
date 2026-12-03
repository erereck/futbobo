import assert from "node:assert/strict";
import { test } from "node:test";
import { loadTs, stubBrowser } from "./helpers/ts-loader.mjs";
import { sampleSeeds } from "./helpers/headline-samples.mjs";

stubBrowser();
const { CLUBS } = loadTs("app/game-data.ts");
const { initialState, normalizeSave } = loadTs("app/career/state.ts");
const { seasonHeadlines, headlinesPending, evaluate, KIND_TONE, KIND_FORMATS } = loadTs("app/career/headlines/triggers.ts");
const { buildSeasonLedger } = loadTs("app/career/headlines/ledger.ts");
const { derbyBetween, nationalDerby } = loadTs("app/career/headlines/derbies.ts");
const { archiveSeasonHeadlines, normalizeHeadlineArchive } = loadTs("app/career/headlines/archive.ts");
const { HEADLINE_FORMATS } = loadTs("app/career/headlines/model.ts");
const { loadStory, KIND_BOOK, hashtag } = loadTs("app/career/headlines/copy/index.ts");

const SEASON = 2031;
const club = (id) => {
  const found = CLUBS.find((item) => item.id === id);
  assert.ok(found, `clube ${id} existe`);
  return found;
};

/** Temporada discreta (nada de manchete sozinha), para cada teste ligar só a história que quer. */
function record(clubId, overrides = {}) {
  return {
    season: SEASON, age: 25, clubId, leagueId: club(clubId).leagueId, position: "CA", overall: 76, title: false, eventTitle: "Treino",
    competitions: [{ id: "domesticLeague", name: "Brasileirão", icon: "BR", stage: "9º lugar", champion: false }],
    awards: [], awardNominations: [], squadRole: "titular", objectiveResult: null, performanceScore: 60, averageRating: 6.8,
    appearances: 34, goals: 9, assists: 4, tackles: 10, cleanSheets: 4, goalsConceded: 40, yellowCards: 3, redCards: 0,
    botaoResults: [], promotion: null, medicalRecord: null,
    ...overrides,
  };
}

function botaoFinal({ opponentId, goalsFor, goalsAgainst, playerGoals, playerAssists = 0, won = goalsFor > goalsAgainst, competition = "Copa do Brasil", national = false, penalties = null }) {
  return {
    match: { id: `final-${opponentId}-${competition}`, source: national ? "national" : "club", competitionName: competition, stageName: "Final", opponentId },
    result: {
      goalsFor, goalsAgainst, penaltyFor: penalties?.[0] ?? null, penaltyAgainst: penalties?.[1] ?? null, playerGoals, playerAssists,
      champion: won, outcome: goalsFor > goalsAgainst ? "win" : goalsFor < goalsAgainst ? "loss" : "draw",
      decision: penalties ? "penalties" : "regulation", manOfTheMatch: playerGoals > 0, timeline: [], formerClubCelebrations: [],
    },
  };
}

function stateWith(clubId, seasonRecord, extra = {}) {
  const base = initialState(4242);
  return {
    ...base,
    seed: 4242,
    name: "Rafael Moura",
    number: 9,
    position: seasonRecord.position,
    nationality: "brasil",
    academyClubId: clubId,
    academyCountryId: "brasil",
    currentClubId: clubId,
    currentLeagueId: club(clubId).leagueId,
    season: SEASON + 1,
    age: seasonRecord.age + 1,
    phase: "season-result",
    history: [seasonRecord],
    lastResult: { ...seasonRecord, resultText: "", development: 0, europeanSpotlight: 0, europeanDevelopmentBonus: 0, breakoutBonus: 0, marketValue: 1, calledUp: false, twist: null, nationalNote: null },
    headlineArchive: [],
    headlinesSeenSeason: 0,
    ...extra,
  };
}

const kinds = (state) => seasonHeadlines(state).map((seed) => seed.kind);

test("manchetes: emprestado, marca no rival do clube dono do passe", () => {
  // Joga no Bahia, emprestado pelo Botafogo, e decide a final contra o Flamengo (rival do Botafogo).
  assert.ok(derbyBetween(club("botafogo"), club("flamengo")), "Botafogo x Flamengo é clássico");
  const seasonRecord = record("bahia", { botaoResults: [botaoFinal({ opponentId: "flamengo", goalsFor: 2, goalsAgainst: 1, playerGoals: 2 })] });
  const state = stateWith("bahia", seasonRecord, {
    academyClubId: "botafogo",
    activeLoan: { id: "loan", parentClubId: "botafogo", parentLeagueId: "brasileirao", destinationClubId: "bahia", startSeason: SEASON, endSeason: SEASON + 1, annualSalary: 1, parentSalaryShare: 0, destinationSalaryShare: 1, contractYearsAtStart: 2 },
  });
  const seeds = seasonHeadlines(state);
  const strike = seeds.find((seed) => seed.kind === "loan-rival-strike");
  assert.ok(strike, `esperava loan-rival-strike, veio ${seeds.map((seed) => seed.kind).join(", ")}`);
  assert.equal(strike.parentClubId, "botafogo");
  assert.equal(strike.opponentId, "flamengo");
  assert.ok(strike.n.rivalGoals >= 2);
  assert.equal(strike.matches[0].playerGoals, 2, "a partida citada é a do gol no rival");
  assert.ok(strike.derby?.name, "o clássico do dono do passe tem nome");
});

test("manchetes: lei do ex com 2 gols contra o ex-clube", () => {
  const previous = { ...record("bahia"), season: SEASON - 1 };
  const seasonRecord = record("palmeiras", { botaoResults: [botaoFinal({ opponentId: "bahia", goalsFor: 3, goalsAgainst: 1, playerGoals: 2 })] });
  const state = stateWith("palmeiras", seasonRecord, { history: [previous, seasonRecord], academyClubId: "santos" });
  const seed = seasonHeadlines(state).find((item) => item.kind === "lei-do-ex");
  assert.ok(seed, `esperava lei-do-ex, veio ${kinds(state).join(", ")}`);
  assert.equal(seed.opponentId, "bahia");
  assert.ok(seed.n.formerGoals >= 2);
  assert.equal(seed.n.seasonsAtFormer, 1);
});

test("manchetes: 4 gols em decisões no ano viram capa", () => {
  const seasonRecord = record("flamengo", {
    goals: 14,
    botaoResults: [
      botaoFinal({ opponentId: "palmeiras", goalsFor: 2, goalsAgainst: 0, playerGoals: 2 }),
      botaoFinal({ opponentId: "river-plate", goalsFor: 2, goalsAgainst: 1, playerGoals: 2, competition: "Libertadores" }),
    ],
  });
  const seeds = seasonHeadlines(stateWith("flamengo", seasonRecord));
  const hero = seeds.find((seed) => seed.kind === "finals-hero");
  assert.ok(hero, `esperava finals-hero, veio ${seeds.map((seed) => seed.kind).join(", ")}`);
  assert.equal(hero.n.decisionGoals, 4);
  assert.equal(hero.n.decisions, 2);
});

test("manchetes: decisivo na Copa do Mundo (8+ participações em gol)", () => {
  const seasonRecord = record("flamengo");
  const state = stateWith("flamengo", seasonRecord, {
    nationalHistory: [{
      season: SEASON, tier: "main", name: "Copa do Mundo", icon: "WC", stage: "CAMPEÃO", champion: true, countryId: "brasil",
      tournamentStats: { appearances: 7, goals: 5, assists: 3, groupAppearances: 3, groupGoals: 2, groupAssists: 1, knockoutAppearances: 4, knockoutGoals: 3, knockoutAssists: 2 },
    }],
  });
  const seeds = seasonHeadlines(state);
  const cup = seeds.filter((seed) => seed.family === "world-cup");
  // Decisivo e campeão é uma história só (a mais completa), para não ocupar as duas vagas da edição.
  assert.deepEqual(cup.map((seed) => seed.kind), ["world-cup-decisive"], seeds.map((seed) => seed.kind).join(", "));
  assert.equal(cup[0].n.wcChampion, 1, "a capa sabe que ele foi campeão");
  // Campeão sem os números de decisivo: a capa é a do título.
  const champion = stateWith("flamengo", seasonRecord, {
    nationalHistory: [{ season: SEASON, tier: "main", name: "Copa do Mundo", icon: "WC", stage: "CAMPEÃO", champion: true, countryId: "brasil", tournamentStats: { appearances: 6, goals: 2, assists: 1, groupAppearances: 3, groupGoals: 1, groupAssists: 0, knockoutAppearances: 3, knockoutGoals: 1, knockoutAssists: 1 } }],
  });
  assert.ok(kinds(champion).includes("world-cup-champion"), kinds(champion).join(", "));
  // 7 participações não bastam.
  const short = stateWith("flamengo", seasonRecord, {
    nationalHistory: [{ season: SEASON, tier: "main", name: "Copa do Mundo", icon: "WC", stage: "Quartas", champion: false, tournamentStats: { appearances: 5, goals: 4, assists: 3, groupAppearances: 3, groupGoals: 2, groupAssists: 1, knockoutAppearances: 2, knockoutGoals: 2, knockoutAssists: 2 } }],
  });
  assert.ok(!kinds(short).includes("world-cup-decisive"));
});

test("manchetes: amassando o rival (goleada no clássico)", () => {
  const seasonRecord = record("gremio");
  const state = stateWith("gremio", seasonRecord);
  const ledger = buildSeasonLedger(state, seasonRecord);
  const derby = derbyBetween(club("gremio"), club("internacional"));
  assert.ok(derby, "Grenal existe");
  const thrash = { source: "derived", competition: "Brasileirão", stage: "1º turno", opponentId: "internacional", opponentType: "club", home: true, goalsFor: 4, goalsAgainst: 0, playerGoals: 2, playerAssists: 1, won: true, draw: false };
  ledger.meetings = [{ opponentId: "internacional", tags: ["derby"], derby, matches: [thrash, { ...thrash, stage: "2º turno", home: false, goalsFor: 1, goalsAgainst: 1, playerGoals: 0, playerAssists: 0, won: false, draw: true }] }];
  const draft = evaluate(state, seasonRecord, ledger).find((item) => item.kind === "derby-thrash");
  assert.ok(draft, "goleada de 4 no Grenal com 2 gols vira história");
  assert.equal(draft.n.margin, 4);
  assert.equal(draft.derby.name, derby.name);
  assert.equal(draft.matches[0].goalsFor, 4);
});

test("manchetes: clássicos de seleção têm nome próprio", () => {
  assert.ok(nationalDerby("brasil", "argentina")?.name);
  assert.ok(!/^(o|a|os|as) /.test(nationalDerby("brasil", "argentina").name), "sem artigo no começo");
});

test("manchetes: sem nada memorável, nada sai; leitura marca a temporada", () => {
  const quiet = stateWith("bahia", record("bahia"));
  assert.deepEqual(kinds(quiet), []);
  assert.equal(headlinesPending(quiet), true);
  const read = archiveSeasonHeadlines(quiet, SEASON, []);
  assert.equal(read.headlinesSeenSeason, SEASON);
  assert.equal(headlinesPending(read), false);
});

test("manchetes: arquivo de recortes não duplica e sobrevive ao save", () => {
  const seed = sampleSeeds("derby-thrash")[0];
  const state = stateWith("flamengo", record("flamengo"));
  const once = archiveSeasonHeadlines(state, SEASON, [{ seed, kicker: "AMASSOU", title: "Baile no clássico" }]);
  const twice = archiveSeasonHeadlines(once, SEASON, [{ seed, kicker: "AMASSOU", title: "Baile no clássico" }]);
  assert.equal(twice.headlineArchive.length, 1);
  assert.equal(twice.newsFeed[0], `${seed.season}: Baile no clássico`);
  assert.deepEqual(normalizeHeadlineArchive([null, 3, { id: "x" }, ...twice.headlineArchive]), twice.headlineArchive);
  const restored = normalizeSave(JSON.parse(JSON.stringify(twice)));
  assert.equal(restored.headlineArchive.length, 1);
  assert.equal(restored.headlinesSeenSeason, SEASON);
  const legacy = normalizeSave(JSON.parse(JSON.stringify({ ...state, headlineArchive: undefined, headlinesSeenSeason: undefined })));
  assert.deepEqual(legacy.headlineArchive, []);
  assert.equal(legacy.headlinesSeenSeason, 0);
});

test("manchetes: todo tipo tem textos, formato e tom", () => {
  for (const kind of Object.keys(KIND_TONE)) {
    assert.ok(KIND_BOOK[kind], `${kind} sem arquivo de textos`);
    const formats = Object.keys(KIND_FORMATS[kind] ?? {});
    assert.ok(formats.length > 0, `${kind} sem formato`);
    for (const format of formats) assert.ok(HEADLINE_FORMATS.includes(format), `${kind}: formato ${format}`);
  }
});

test("manchetes: toda história monta sem marcador sobrando, em todos os cenários", async () => {
  const leftovers = [];
  for (const kind of Object.keys(KIND_TONE)) {
    for (const seed of sampleSeeds(kind)) {
      const story = await loadStory(seed, { otherTitles: ["Outra manchete"], ticker: ["Notícia do mundo"] });
      const texts = [
        story.kicker, story.title, story.shout, story.subtitle, story.lead, story.quote, ...story.body,
        ...story.voices.flatMap((voice) => [voice.who, voice.text]), ...story.fans.map((fan) => fan.text),
        story.takes.intro, story.takes.hype, story.takes.corneta, story.takes.analysis, story.poll.question, story.poll.yes, story.poll.no,
        ...story.radio.lines, ...story.tv.lines, ...story.chat.messages.map((message) => message.text), ...story.phone.notifications.map((item) => item.text),
        ...story.magazine.lines, ...story.hashtags,
      ];
      for (const text of texts) {
        if (/\{[^}]*\}|undefined|NaN/.test(text)) leftovers.push(`${kind}: ${text}`);
      }
      assert.ok(story.title.length > 8 && story.title.length <= 110, `${kind}: título "${story.title}"`);
      assert.ok(story.body.length >= 2, `${kind}: corpo curto`);
      assert.ok(story.fans.length >= 4, `${kind}: poucos comentários`);
    }
  }
  assert.deepEqual(leftovers.slice(0, 10), []);
});

test("manchetes: a mesma semente dá a mesma matéria (reabrir o recorte mostra igual)", async () => {
  const seed = sampleSeeds("lei-do-ex")[1];
  const first = await loadStory(seed);
  const again = await loadStory(JSON.parse(JSON.stringify(seed)));
  assert.equal(again.title, first.title);
  assert.deepEqual(again.body, first.body);
  assert.deepEqual(again.fans, first.fans);
});

test("manchetes: volta para casa campeão lembra por onde ele passou", () => {
  const titled = record("santos", { competitions: [{ id: "domesticLeague", name: "Brasileirão", icon: "BR", stage: "Campeão", champion: true }], title: true });
  const history = [{ ...record("bahia"), season: SEASON - 2 }, { ...record("palmeiras"), season: SEASON - 1 }, titled];
  const state = stateWith("santos", titled, { history, academyClubId: "santos" });
  const seed = seasonHeadlines(state).find((item) => item.kind === "homecoming-title");
  assert.ok(seed, `esperava homecoming-title, veio ${kinds(state).join(", ")}`);
  assert.equal(seed.t.awayClubs, "Palmeiras e Bahia", "clubes de fora, do mais recente ao mais antigo");
  assert.equal(seed.n.seasonsAway, 2);
  assert.equal(seed.n.national, 0);
});

test("manchetes: celular, grupo e hashtags falam com a torcida certa", async () => {
  // História de seleção: o placar do aplicativo é da seleção, não do clube.
  const cup = await loadStory(sampleSeeds("world-cup-decisive")[0]);
  assert.match(cup.phone.notifications[0].text, /^Fim de jogo: Brasil \d+ × \d+ Argentina/);
  // Emprestado que marca no rival do dono do passe: a conversa é no grupo da torcida do dono do passe.
  const loan = await loadStory(sampleSeeds("loan-rival-strike", "chat")[0]);
  assert.match(loan.chat.group, /Botafogo|BOT/);
  // Relógio do grupo vira a hora em vez de voltar para :00 na mesma hora.
  const minutes = loan.chat.messages.map((message) => message.time.split(":").map(Number)).map(([h, m]) => h * 60 + m);
  assert.deepEqual(minutes, [...minutes].sort((a, b) => a - b), "mensagens em ordem de horário");
  assert.equal(hashtag("Bola na Mesa"), "BolaNaMesa");
  for (const tag of cup.hashtags) assert.doesNotMatch(tag, /\s/);
});

test("manchetes: taça com temporada apagada não faz herói (Conference pelo Bodø com nota 6,1)", () => {
  const conference = (rating, playerGoals, overrides = {}) => record("bodo-glimt", {
    averageRating: rating, goals: 4, assists: 2, appearances: 28, squadRole: "rotacao",
    competitions: [
      { id: "domesticLeague", name: "Eliteserien", icon: "NO", stage: "3º lugar", champion: false },
      { id: "conferenceLeague", name: "Conference League", icon: "UECL", stage: "Campeão", champion: true },
    ],
    botaoResults: [botaoFinal({ opponentId: "chelsea", goalsFor: 2, goalsAgainst: 1, playerGoals, competition: "Conference League" })],
    ...overrides,
  });
  const continental = (seasonRecord) => kinds(stateWith("bodo-glimt", seasonRecord, { academyClubId: "flamengo" })).includes("continental-glory");
  assert.ok(!continental(conference(6.1, 1)), "nota 6,1 com 1 gol na final não é manchete de herói");
  assert.ok(!continental(conference(7.0, 0)), "temporada boa sem participar da final também não");
  assert.ok(continental(conference(7.0, 1)), "temporada sólida e gol na final: sai");
  assert.ok(continental(conference(7.6, 0)), "temporada grande: sai mesmo sem gol na final");
  assert.ok(!continental(conference(7.6, 0, { squadRole: "reserva" })), "reserva não é peça do título");
});

test("manchetes: no máximo 2 por temporada, as de maior feito, sem repetir família", () => {
  // Ano cheio: hat-trick na final, lei do ex, 41 gols (recorde pessoal), 100º gol e Chuteira de Ouro.
  const previous = [{ ...record("bahia"), season: SEASON - 2, goals: 45 }, { ...record("bahia"), season: SEASON - 1, goals: 40 }];
  const seasonRecord = record("flamengo", {
    goals: 46, assists: 12, averageRating: 8.9, awards: ["Chuteira de Ouro Europeia"],
    botaoResults: [
      botaoFinal({ opponentId: "palmeiras", goalsFor: 4, goalsAgainst: 1, playerGoals: 3 }),
      botaoFinal({ opponentId: "bahia", goalsFor: 3, goalsAgainst: 0, playerGoals: 2, competition: "Copa do Nordeste" }),
    ],
  });
  const state = stateWith("flamengo", seasonRecord, { history: [...previous, seasonRecord], academyClubId: "santos" });
  const ledger = buildSeasonLedger(state, seasonRecord);
  const candidates = evaluate(state, seasonRecord, ledger);
  assert.ok(new Set(candidates.map((draft) => draft.family)).size > 2, "o ano teria mais de 2 histórias");
  const seeds = seasonHeadlines(state);
  assert.equal(seeds.length, 2, `vieram ${seeds.map((seed) => seed.kind).join(", ")}`);
  assert.notEqual(seeds[0].family, seeds[1].family);
  // As escolhidas são as de maior feito entre as famílias.
  const bestByFamily = new Map();
  for (const draft of candidates) bestByFamily.set(draft.family, Math.max(bestByFamily.get(draft.family) ?? 0, draft.priority));
  const top = [...bestByFamily.values()].sort((a, b) => b - a);
  assert.ok(seeds.every((seed) => seed.priority >= Math.floor(top[1]) - 3), `prioridades ${seeds.map((seed) => seed.priority)} x ${top.slice(0, 3)}`);
});

test("manchetes: história que já saiu muito perde a vaga para a novidade", () => {
  // 41 gols (recorde pessoal) passando dos 100 na carreira e mais uma Chuteira de Ouro.
  // Mirassol não tem clássico com nome: nada de goleada no rival atravessando o teste.
  const previous = [7, 6, 5, 4].map((back) => ({ ...record("mirassol"), season: SEASON - back, goals: back === 4 ? 30 : 15 }));
  const seasonRecord = record("mirassol", { goals: 41, averageRating: 8.4, awards: ["Chuteira de Ouro Europeia"] });
  const fresh = stateWith("mirassol", seasonRecord, { history: [...previous, seasonRecord] });
  assert.ok(kinds(fresh).includes("golden-shoe"), `sem desgaste a Chuteira sai: ${kinds(fresh).join(", ")}`);
  // A Chuteira já foi capa nos três anos anteriores: dessa vez cede a vaga ao 100º gol.
  const clipping = (back) => ({ id: `${SEASON - back}-golden-shoe-season`, season: SEASON - back, kind: "golden-shoe", format: "newspaper", kicker: "", title: "", seed: { family: "award" } });
  const worn = { ...fresh, headlineArchive: [clipping(3), clipping(2), clipping(1)] };
  const chosen = kinds(worn);
  assert.ok(!chosen.includes("golden-shoe"), `a quarta Chuteira seguida não devia ser capa: ${chosen.join(", ")}`);
  assert.ok(chosen.includes("career-milestone"), `o 100º gol entra no lugar: ${chosen.join(", ")}`);
});

test("manchetes: a mesma história, quando volta, vem com outro título", async () => {
  const base = sampleSeeds("derby-thrash")[0];
  const titles = [];
  const shouts = [];
  for (let repeat = 0; repeat < 5; repeat += 1) {
    const story = await loadStory({ ...base, id: `${base.id}-${repeat}`, season: base.season + repeat, repeat });
    titles.push(story.title);
    shouts.push(story.shout);
  }
  assert.equal(new Set(titles).size, titles.length, titles.join(" | "));
  assert.equal(new Set(shouts).size, shouts.length, shouts.join(" | "));
});
