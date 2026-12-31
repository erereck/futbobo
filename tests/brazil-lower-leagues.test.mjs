import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { test } from "node:test";
import ts from "typescript";

const load = createRequire(import.meta.url);
load.extensions[".ts"] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }, fileName: filename,
  });
  module._compile(outputText, filename);
};
const { CLUBS, LEAGUES } = load("../app/game-data.ts");
const { academyClubOptions, initialContinentalSlot, continentalSlotAfterSeason } = load("../app/career/academy.ts");
const { VERIFIED_CLUB_ASSET_IDS } = load("../app/verified-club-assets.ts");
const { eliteSeasonProduction } = load("../app/career/season-production.ts");
const { initialState } = load("../app/career/state.ts");
const { simulateSeason } = load("../app/career/simulation.ts");

const divisionClubs = (id) => CLUBS.filter((club) => club.leagueId === id);

test("quatro divisões brasileiras têm 20, 20, 24 e 96 clubes sem duplicatas", () => {
  assert.deepEqual(["brasileirao", "brasileirao-b", "brasileirao-c", "brasileirao-d"].map((id) => divisionClubs(id).length), [20, 20, 24, 96]);
  assert.equal(new Set(CLUBS.map((club) => club.id)).size, CLUBS.length);
  for (const id of ["amazonas", "paysandu", "guarani", "figueirense"]) assert.equal(CLUBS.find((club) => club.id === id).leagueId, "brasileirao-c");
});

test("todos os novos clubes têm escudos locais e Goiás usa imagem diferente do Atlético-GO", () => {
  for (const club of [...divisionClubs("brasileirao-c"), ...divisionClubs("brasileirao-d")]) {
    assert.ok(VERIFIED_CLUB_ASSET_IDS.has(club.id), club.id);
    assert.ok(existsSync(new URL(`../public/assets/clubs/${club.id}.png`, import.meta.url)), club.id);
  }
  const hash = (name) => createHash("sha256").update(readFileSync(new URL(`../public/assets/clubs/${name}.png`, import.meta.url))).digest("hex");
  assert.notEqual(hash("goias"), hash("atletico-go"));
  const manifest = JSON.parse(readFileSync(new URL("../public/assets/football-assets.json", import.meta.url), "utf8"));
  assert.match(manifest.clubs.goias.externalSource, /static\.goiasec\.com\.br/);
});

test("base brasileira oferece exatamente três clubes de cada divisão", () => {
  for (let seed = 0; seed < 30; seed++) {
    const clubs = academyClubOptions("brasil", seed);
    assert.equal(clubs.length, 12);
    assert.equal(new Set(clubs.map((club) => club.id)).size, 12);
    for (const id of ["brasileirao", "brasileirao-b", "brasileirao-c", "brasileirao-d"]) assert.equal(clubs.filter((club) => club.leagueId === id).length, 3);
  }
  assert.equal(academyClubOptions("inglaterra", 12).length, 12);
  assert.equal(academyClubOptions("italia", 12).length, 6);
});

test("Séries C e D não classificam para a Libertadores pela liga", () => {
  for (const id of ["brasileirao-c", "brasileirao-d"]) {
    const club = divisionClubs(id)[0]; const league = LEAGUES.find((item) => item.id === id);
    assert.equal(initialContinentalSlot(club), null);
    assert.equal(continentalSlotAfterSeason(club, league, true, false, 1), null);
    assert.equal(continentalSlotAfterSeason(club, league, false, true, 12), "libertadores");
  }
});

test("temporadas de C e D são simuladas e podem garantir acesso", () => {
  const event = { id: "test", icon: "⚽", tag: "TESTE", title: "Teste", description: "", choices: [] };
  for (const [leagueId, target] of [["brasileirao-c", "brasileirao-b"], ["brasileirao-d", "brasileirao-c"]]) {
    const club = divisionClubs(leagueId)[0];
    let promoted = false;
    for (let seed = 1; seed <= 20 && !promoted; seed++) {
      const state = { ...initialState(seed), phase: "career", currentClubId: club.id, academyClubId: club.id, currentLeagueId: leagueId, academyCountryId: "brasil", position: "CA", overall: 95, potential: 95, age: 25, contractYears: 4, managerTrust: 80 };
      const result = simulateSeason(state, event, {}, "Jogar", "Jogou", null, "simulate");
      assert.equal(result.lastResult.leagueId, leagueId);
      if (result.currentLeagueId === target) promoted = true;
    }
    assert.equal(promoted, true, `${leagueId} deve permitir acesso`);
  }
  assert.equal(eliteSeasonProduction(20, 88), 24);
});

test("acessos e quedas de 2026 valem desde o primeiro contrato, sem confundir homônimos", () => {
  const { signProfessionalForSimulation } = load("../app/career/simulation.ts");
  const expected = {
    brasileirao: ["novorizontino", "juventude", "fortaleza", "vila-nova"],
    "brasileirao-b": ["botafogo", "internacional", "remo", "chapecoense", "botafogo-sp", "ferroviaria", "maringa", "santa-cruz", "inter-de-limeira"],
    "brasileirao-c": ["botafogo-pb", "america-mg", "avai", "londrina", "ponte-preta", "abc", "asa", "gama", "goiatuba", "nacional-am", "uberlandia"],
    "brasileirao-d": ["confianca", "itabaiana", "santa-cruz-ac", "primavera-sp", "sao-jose-sp", "sao-jose-ap", "sao-jose-rs"],
  };
  const state = { ...initialState(2027), position: "CA", age: 17 };
  for (const [leagueId, ids] of Object.entries(expected)) {
    for (const id of ids) {
      assert.ok(divisionClubs(leagueId).some((club) => club.id === id), id);
      const signed = signProfessionalForSimulation({ ...state, academyClubId: id }, id);
      assert.equal(signed.currentLeagueId, leagueId, id);
      if (leagueId !== "brasileirao") assert.equal(signed.continentalSlot, null, id);
    }
  }
  assert.equal(CLUBS.find((club) => club.id === "abecat-ouvidorense").shortName, "Agro EC");
});

test("modo técnico começa na divisão atual e respeita a divisão salva", () => {
  const { createManagerState, startManagerCareer, normalizeManagerState, continueAfterManagerDecision } = load("../app/career/manager-model.ts");
  const manager = startManagerCareer(createManagerState(2027), { name: "Teste", nationality: "brasil", clubId: "botafogo" });
  assert.equal(manager.currentLeagueId, "brasileirao-b");
  const season = continueAfterManagerDecision({ ...manager, careerStage: "consequence" });
  const record = season.pendingSeasonRecord ?? season.seasonHistory.at(-1);
  assert.equal(record.leagueId, "brasileirao-b");
  assert.ok(!record.competitions.some((item) => item.id === "libertadores"));
  const previous = normalizeManagerState({ ...manager, currentLeagueId: "brasileirao" });
  assert.equal(previous.currentLeagueId, "brasileirao");
});

test("clubes fora da lista de 2027 continuam identificados em saves antigos", () => {
  const { LEGACY_CLUBS } = load("../app/legacy-clubs.ts");
  const { clubById } = load("../app/career/shared.ts");
  const { normalizeSave } = load("../app/career/state.ts");
  const { normalizeManagerState, managerClub, managerSquad } = load("../app/career/manager-model.ts");
  const active = new Set(CLUBS.map((club) => club.id));
  for (const club of LEGACY_CLUBS) {
    assert.ok(!active.has(club.id), club.id);
    assert.equal(clubById(club.id), club);
  }
  const player = normalizeSave({ ...initialState(1), currentClubId: "america-rj", currentLeagueId: "brasileirao-d" });
  assert.equal(clubById(player.currentClubId).shortName, "America-RJ");
  const saved = { currentClubId: "america-rj", currentLeagueId: "brasileirao-d", phase: "career", seed: 1 };
  const manager = normalizeManagerState(normalizeManagerState(saved));
  assert.equal(managerClub(manager).id, saved.currentClubId);
  assert.ok(managerSquad(manager).length >= 5);
});
