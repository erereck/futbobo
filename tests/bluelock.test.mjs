import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadTs } from "./helpers/ts-loader.mjs";

const { stages, initial, advance, recruit, pending, readSave } = loadTs("app/bluelock/campaign.ts");
const { Match } = loadTs("app/bluelock/match.ts");

function tick(game, seconds) {
  for (let i = 0; i < seconds * 60; i++) game.step(1/60);
}

test("a campanha não aparece no menu ou no sitemap", () => {
  for (const name of ["page.tsx", "sitemap.ts"]) {
    assert.doesNotMatch(readFileSync(new URL("../app/"+name, import.meta.url),"utf8"),/bluelock/i);
  }
});

test("salvamento valida o elenco, retoma a escolha e protege a progressão nos replays", () => {
  for (const data of ["{", "null", '{"cleared":3}', JSON.stringify({...initial, partners:[1]})]) {
    assert.deepEqual(readSave(data),initial);
  }
  for (const lineup of [[0,1,3],[0,2,4]]) {
    let s = initial;
    for (const [i, stage] of stages.entries()) {
      assert.equal(s.partners.length,stage.size-1);
      const g = new Match(i,s);
      assert.equal(g.players.length,stage.size*2);
      assert.equal(new Set(g.players.map(p=>p.id)).size,g.players.length);
      s = advance(s,i);
      assert.equal(s.cleared, i+1);
      assert.equal(advance(s,i),s);
      assert.deepEqual(readSave(JSON.stringify(s)),s);
      if (pending(s)) {
        assert.equal(recruit(s,5),s);
        assert.equal(advance(s,i+1),s);
        s = recruit(s,lineup[s.partners.length]);
      }
      assert.deepEqual(readSave(JSON.stringify(s)),s);
    }
    assert.deepEqual(s.partners,lineup);
    assert.equal(s.goals,18);
  }
});

test("o passe troca o controle e a visão total carrega 40 de Flow", () => {
  const game = new Match(2,{...initial,cleared:2,partners:[0],weapon:2});
  game.command("pass");
  tick(game,.4);
  assert.equal(game.passes,1);
  assert.equal(game.active,game.home[1]);
  assert.ok(game.flow>=65);
});

test("Flow atravessa a marcação, é consumido e encerra o duelo na meta", () => {
  const game = new Match(0,initial);
  game.score[0] = 1;
  game.flow = 100;
  game.command("shot");
  assert.equal(game.flight.power,true);
  assert.equal(game.flow,0);
  tick(game,3);
  assert.equal(game.finished,true);
  assert.deepEqual(game.score,[2,0]);
});

test("o drible tem recarga e o rival vence se ninguém reagir", () => {
  const game = new Match(0,initial);
  game.command("dash");
  tick(game,.33);
  assert.equal(game.active.dash,0);
  game.command("dash");
  assert.equal(game.active.dash,0);
  tick(game,90);
  assert.equal(game.finished,true);
  assert.equal(game.score[1],2);
});
