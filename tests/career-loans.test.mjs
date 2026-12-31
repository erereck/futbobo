import assert from "node:assert/strict";
import { test } from "node:test";
import { loadTs, stubBrowser } from "./helpers/ts-loader.mjs";

stubBrowser();
const { CLUBS } = loadTs("app/game-data.ts");
const { initialState, normalizeSave } = loadTs("app/career/state.ts");
const {
  applyAcceptedTransfer, buildRenewalOffer, completeLoanReturn, generateTransferOffers, loanClubPermanentOffer,
  loanReturnReason, materializeTransferOffers, requestPlayerLoan, settleSeasonScouting,
} = loadTs("app/career/transfer-market.ts");
const { simulateSeason, completeSimulationTransfer } = loadTs("app/career/simulation.ts");
const squadRole = loadTs("app/career/squad-role.ts");

const club = (id) => CLUBS.find((item) => item.id === id);
function atClub(clubId, overall, extra = {}) {
  const source = club(clubId);
  return { ...initialState(321), phase: "career", currentClubId: clubId, currentLeagueId: source.leagueId, academyClubId: clubId, overall, age: 20, position: "CA", squadRole: "reserva", contractYears: 3, managerTrust: 50, ...extra };
}

test("empréstimo: clube grande não pede quem não jogaria lá (70 de overall não vai para o Atlético)", () => {
  for (const source of ["real-madrid", "atletico-madrid", "palmeiras"]) {
    const requested = requestPlayerLoan(atClub(source, 70));
    assert.equal(requested.phase, "transfer");
    assert.ok(requested.transferMarketOffers.length >= 5, `${source}: ${requested.transferMarketOffers.length} propostas`);
    for (const offer of requested.transferMarketOffers) {
      assert.notEqual(offer.clubId, "atletico-madrid");
      assert.ok(club(offer.clubId).strength <= 70 + squadRole.LOAN_PLAY_MARGIN, `${offer.clubId} (${club(offer.clubId).strength}) é forte demais para 70`);
      assert.ok(club(offer.clubId).strength >= 70 - squadRole.LOAN_FLOOR_MARGIN, `${offer.clubId} é fraco demais`);
    }
  }
  // Quem jogaria lá pode, sim, ir emprestado para um clube grande.
  const strong = requestPlayerLoan(atClub("real-madrid", 82));
  assert.ok(strong.transferMarketOffers.some((offer) => club(offer.clubId).strength >= 80));
});

test("empréstimo: quem te pede emprestado te quer como titular, e o papel se mantém emprestado", () => {
  const requested = requestPlayerLoan(atClub("real-madrid", 66));
  assert.ok(requested.transferMarketOffers.every((offer) => offer.type === "loan" && ["titular", "estrela"].includes(offer.role)));
  const loaned = applyAcceptedTransfer(requested, requested.transferMarketOffers[0]);
  assert.ok(loaned.activeLoan);
  assert.equal(loaned.squadRole, "titular");
  // Na simulação da temporada o papel emprestado nunca cai abaixo de titular.
  assert.equal(squadRole.adjustedSquadRole(loaned, loaned.currentClubId, loaned.overall, "reserva"), "titular");
  assert.equal(squadRole.adjustedSquadRole(loaned, loaned.currentClubId, loaned.overall, "estrela"), "estrela");
  // Fora de empréstimo, nada muda.
  const home = atClub("real-madrid", 66);
  assert.equal(squadRole.adjustedSquadRole(home, home.currentClubId, 66, "reserva"), "reserva");
});

test("empréstimo: faixa de clubes que fazem sentido", () => {
  assert.equal(squadRole.loanFits(70, 73), true);
  assert.equal(squadRole.loanFits(70, 74), false);
  assert.equal(squadRole.loanFits(70, 58), true);
  assert.equal(squadRole.loanFits(70, 57), false);
});

function prospect(extra = {}) {
  const state = atClub("porto", 76, { potential: 92 });
  return { ...state, attention: { ...state.attention, global: 52 }, ...extra };
}

function cityOffer(state) {
  return materializeTransferOffers(state, ["man-city"], 57)[0];
}

function cityProspect(extra = {}) {
  const state = prospect(extra);
  const seed = Array.from({ length: 32 }, (_, index) => index + 1)
    .find((seed) => cityOffer({ ...state, seed }).arrivalLoan?.clubId === "girona");
  assert.ok(seed, "Há propostas reais do City com empréstimo ao Girona");
  return { ...state, seed };
}

test("mercado oferece City → Girona com cinco anos de contrato e três de empréstimo", () => {
  const state = cityProspect();
  const offers = generateTransferOffers(state, 57);
  const offer = offers.find((offer) => offer.clubId === "man-city");
  assert.equal(offer.type, "permanent");
  assert.equal(offer.arrivalLoan.clubId, "girona");
  assert.equal(offer.arrivalLoan.groupName, "City Football Group");
  assert.equal(offer.arrivalLoan.seasons, 3);
  assert.equal(offer.arrivalLoan.recallOverall, 85);
  assert.equal(offer.contractYears, 5);
  assert.ok(offer.transferFee > 0);
  assert.deepEqual(offers.find((offer) => offer.clubId === "man-city").arrivalLoan,
    materializeTransferOffers(state, ["benfica", "man-city"], 901)[1].arrivalLoan);
  const saved = normalizeSave(JSON.parse(JSON.stringify({
    ...state, phase: "transfer", transferOffers: ["man-city"], transferMarketOffers: [offer],
  })));
  assert.deepEqual(saved.transferMarketOffers[0].arrivalLoan, offer.arrivalLoan);
  assert.equal(saved.currentClubId, "porto");
  assert.equal(saved.activeLoan, null);
});

test("grupos usam o plano com mais frequência, com destino compatível e sem obrigar o jovem a sair", () => {
  const plans = { city: 0, arsenal: 0, redBull: 0 };
  for (let seed = 1; seed <= 80; seed += 1) {
    const state = prospect({ seed });
    const [city, arsenal] = materializeTransferOffers(state, ["man-city", "arsenal"], 57);
    if (city.arrivalLoan?.groupName) plans.city += 1;
    if (arsenal.arrivalLoan) {
      plans.arsenal += 1;
      assert.equal(arsenal.arrivalLoan.groupName, undefined);
      assert.ok(arsenal.arrivalLoan.seasons <= 2);
      assert.equal(club(arsenal.arrivalLoan.clubId).countryId, "inglaterra");
    }
    const [leipzig] = materializeTransferOffers({ ...state, overall: 74 }, ["leipzig"], 57);
    if (leipzig.arrivalLoan?.clubId === "salzburg") plans.redBull += 1;
  }
  assert.ok(plans.city >= 65 && plans.city < 80, JSON.stringify(plans));
  assert.ok(plans.arsenal > 0 && plans.city > plans.arsenal * 3, JSON.stringify(plans));
  assert.ok(plans.redBull >= 65, JSON.stringify(plans));
  const state = cityProspect();
  for (const extra of [{ age: 26 }, { overall: 85 }, { potential: 81 }, { overall: 66 }]) {
    assert.equal(cityOffer({ ...state, ...extra }).arrivalLoan, undefined);
  }
  assert.equal(buildRenewalOffer(state).arrivalLoan, undefined);
  assert.ok(generateTransferOffers(state, 57, { mode: "loan" }).every((offer) => !offer.arrivalLoan));
  assert.ok(generateTransferOffers(state, 57, { forceDomestic: true }).every((offer) =>
    club(offer.clubId).countryId === "portugal"
    && (!offer.arrivalLoan || club(offer.arrivalLoan.clubId).countryId === "portugal")));
});

test("olheiros de grupo abrem proposta espontânea para promessa com vitrine", () => {
  const state = cityProspect();
  const record = {
    ...state.stats, clubId: "porto", leagueId: "primeira", season: state.season - 1, age: 19,
    overall: 76, appearances: 36, goals: 30, assists: 15, competitions: [], awards: [], botaoResults: [],
  };
  const scouted = settleSeasonScouting({ ...state, history: [record], lastResult: record });
  const offer = scouted.transferMarketOffers.find((offer) => offer.clubId === "man-city");
  assert.equal(offer.reason, "scouted");
  assert.equal(offer.arrivalLoan.clubId, "girona");
  assert.equal(scouted.transferRequested, false);
  assert.equal(settleSeasonScouting(scouted), scouted);
});

test("aceite registra compra e empréstimo, preserva salário e volta após três temporadas", () => {
  const state = cityProspect();
  const offer = cityOffer(state);
  const loaned = completeSimulationTransfer({ ...state, transferMarketOffers: [offer] }, offer.clubId);
  assert.equal(loaned.currentClubId, "girona");
  assert.equal(loaned.currentLeagueId, "segunda-division");
  assert.equal(loaned.activeLoan.parentClubId, "man-city");
  assert.equal(loaned.loanParentClubId, "man-city");
  assert.equal(loaned.loanEndSeason, state.season + 3);
  assert.equal(loaned.contractYears, 5);
  assert.equal(loaned.annualSalary, offer.annualSalary);
  assert.equal(loaned.activeLoan.parentSalaryShare + loaned.activeLoan.destinationSalaryShare, 100);
  assert.equal(loaned.squadRole, "titular");
  assert.match(loaned.newsFeed[0], /Manchester City.*Girona/);
  assert.deepEqual(loaned.transferHistory.map(({ type, fromClubId, toClubId, transferFee }) =>
    [type, fromClubId, toClubId, transferFee]), [
    ["permanent", "porto", "man-city", offer.transferFee],
    ["loan", "man-city", "girona", 0],
  ]);

  const event = { id: "test", title: "Teste" };
  let cursor = loaned;
  for (let year = 1; year <= 3; year += 1) {
    cursor = simulateSeason({ ...cursor, overall: state.overall }, event, {}, "Jogar", "Jogou", null, "simulate");
    assert.equal(cursor.lastResult.clubId, "girona");
    assert.equal(cursor.contractYears, 5 - year);
    if (year < 3) assert.equal(completeLoanReturn(cursor), cursor);
    cursor = normalizeSave(JSON.parse(JSON.stringify(cursor)));
  }
  assert.equal(loanReturnReason(cursor), "ended");
  const returned = completeLoanReturn(cursor);
  assert.equal(returned.currentClubId, "man-city");
  assert.equal(returned.currentLeagueId, "premier");
  assert.equal(returned.contractYears, 2);
  assert.equal(returned.annualSalary, offer.annualSalary);
  assert.equal(returned.activeLoan, null);
  assert.equal(returned.loanParentClubId, "");
  assert.equal(returned.transferHistory.at(-1).type, "loan-return");
  assert.equal(completeLoanReturn(returned), returned);
});

test("overall antecipa a volta entre temporadas, inclusive em contrato de agente livre", () => {
  const state = cityProspect({ isFreeAgent: true, contractYears: 0 });
  const offer = cityOffer(state);
  assert.equal(offer.type, "free-agent");
  assert.equal(offer.transferFee, 0);
  const loaned = applyAcceptedTransfer(state, offer);
  assert.equal(loaned.isFreeAgent, false);
  const ready = { ...loaned, overall: offer.arrivalLoan.recallOverall };
  assert.equal(loanReturnReason(ready), null);
  const nextSeason = normalizeSave(JSON.parse(JSON.stringify({
    ...ready, season: ready.season + 1, contractYears: 4,
  })));
  assert.equal(loanReturnReason(nextSeason), "recalled");
  assert.equal(loanClubPermanentOffer(nextSeason), null);
  const returned = completeLoanReturn(nextSeason);
  assert.equal(returned.currentClubId, "man-city");
  assert.equal(returned.contractYears, 4);
  assert.equal(returned.transferHistory.length, 3);
  assert.match(returned.newsFeed[0], /antecipou a volta.*evolução durante o empréstimo/);
  assert.doesNotMatch(returned.newsFeed[0], /\d+ de overall/);
  const previousSave = normalizeSave({ ...returned, newsFeed: [
    `${returned.season}: Manchester City antecipou a volta de ${returned.name} após atingir 85 de overall.`,
    "O jogador chegou a 85 de overall durante a temporada.",
  ] });
  assert.equal(previousSave.newsFeed[0], returned.newsFeed[0]);
  assert.equal(previousSave.newsFeed[1], "O jogador chegou a 85 de overall durante a temporada.");
  assert.ok(generateTransferOffers(ready, 57).every((offer) =>
    offer.fromClubId === "man-city" && offer.clubId !== "girona" && offer.type !== "loan" && !offer.arrivalLoan));

  const shortState = cityProspect({ overall: 83 });
  const shortOffer = cityOffer(shortState);
  assert.equal(shortOffer.arrivalLoan.seasons, 1);
  const shortLoan = applyAcceptedTransfer(shortState, shortOffer);
  assert.equal(loanReturnReason({ ...shortLoan, overall: 85 }), null);
  assert.equal(loanReturnReason({ ...shortLoan, overall: 85, season: shortLoan.season + 1 }), "ended");
});
