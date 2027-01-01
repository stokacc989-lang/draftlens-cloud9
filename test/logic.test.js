'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const DATA = require('../src/data.js');
const L = require('../src/logic.js');

const FULL_DRAFT = [
  'Azir','Renekton','Ahri','Vi','Ashe','Leona',           // Ban 1
  'Sejuani','Lucian','Braum','Jinx','Lulu','Aatrox',      // Pick 1
  'Orianna','Camille','Galio','Jax',                      // Ban 2
  'Kai\'Sa','Rakan','Yone','Nautilus',                    // Pick 2
];

function playDraft(names = FULL_DRAFT, series = L.createSeries()) {
  let game = series.current;
  for (const n of names) game = L.applyAction(game, n);
  return { ...series, current: game };
}

test('draft order is the 20-action pro sequence', () => {
  assert.equal(L.DRAFT_ORDER.length, 20);
  assert.deepEqual(L.DRAFT_ORDER.map(s => s.side[0] + s.type[0]).join(' '),
    'bb rb bb rb bb rb bp rp rp bp bp rp rb bb rb bb rp bp bp rp'.replace(/ /g, ' ').trim());
  assert.equal(L.DRAFT_ORDER.filter(s => s.type === 'pick' && s.side === 'blue').length, 5);
  assert.equal(L.DRAFT_ORDER.filter(s => s.type === 'pick' && s.side === 'red').length, 5);
  assert.equal(L.DRAFT_ORDER.filter(s => s.type === 'ban').length, 10);
});

test('applyAction advances steps and rejects duplicates / unknowns', () => {
  let g = L.createSeries().current;
  assert.deepEqual(L.currentStep(g), { index: 0, side: 'blue', type: 'ban', phase: 'Ban 1' });
  g = L.applyAction(g, 'Azir');
  assert.equal(L.currentStep(g).side, 'red');
  assert.throws(() => L.applyAction(g, 'Azir'), /already banned/);
  assert.throws(() => L.applyAction(g, 'NotAChampion'), /unknown champion/);
  g = L.undo(g);
  assert.equal(g.actions.length, 0);
});

test('full draft completes; further actions are rejected', () => {
  const s = playDraft();
  assert.equal(L.currentStep(s.current), null);
  assert.deepEqual(L.picksOf(s.current, 'blue'), ['Sejuani','Jinx','Lulu','Rakan','Yone']);
  assert.deepEqual(L.picksOf(s.current, 'red'), ['Lucian','Braum','Aatrox','Kai\'Sa','Nautilus']);
  assert.throws(() => L.applyAction(s.current, 'Sion'), /draft complete/);
});

test('fearless: picked champions lock next game, bans do not', () => {
  const s2 = L.finishGame(playDraft());
  assert.equal(s2.gameNumber, 2);
  assert.equal(s2.fearlessLocked.length, 10);
  assert.match(L.unavailableReason(s2.current, 'Jinx'), /fearless-locked/);
  assert.match(L.unavailableReason(s2.current, 'Lucian'), /fearless-locked/);
  assert.equal(L.unavailableReason(s2.current, 'Azir'), null); // was only banned
  assert.throws(() => L.applyAction(s2.current, 'Sejuani'), /fearless-locked/);
  assert.throws(() => L.finishGame(L.createSeries()), /not complete/);
});

test('sample dataset: labelled, sized, deterministic shape', () => {
  assert.match(DATA.DATASET_LABEL, /Sample dataset/);
  assert.equal(DATA.SAMPLE_MATCHES.length, 48);
  for (const opp of DATA.OPPONENTS) {
    assert.equal(L.opponentMatches(opp.id).length, 12, opp.id);
  }
  for (const m of DATA.SAMPLE_MATCHES) {
    assert.equal(m.picks.length, 5);
    assert.equal(new Set(m.picks.map(p => p.role)).size, 5);
    assert.equal(new Set(m.picks.map(p => p.champion)).size, 5);
  }
  assert.ok(DATA.CHAMPIONS.length >= 55);
});

test('tendency report: rates are consistent with the sample', () => {
  const t = L.tendencyReport('sample-alpha');
  assert.equal(t.sampleSize, 12);
  assert.ok(t.mostPicked.length > 0);
  for (const row of t.mostPicked) {
    assert.ok(Math.abs(row.rate - row.count / 12) < 1e-9);
    assert.ok(Math.abs(t.pickRateOf(row.champion) - row.rate) < 1e-9);
  }
  const totalPicks = t.mostPicked.reduce((s, r) => s + r.count, 0);
  assert.equal(totalPicks, 60); // 12 games x 5 picks
  assert.ok(t.earlyRoles[0].firstPickRate >= t.earlyRoles.at(-1).firstPickRate);
});

test('recommendation: legal only, explained, synergy pair surfaces', () => {
  // Blue bans x3 interleaved, then blue first-picks Sejuani is complex to set
  // up through order; instead verify on a fresh board + a mid-draft board.
  const t = L.tendencyReport('sample-alpha');
  const fresh = L.createSeries().current;
  const bans = L.recommend(fresh, t, 6);
  assert.equal(bans.length, 6);
  assert.ok(bans.every(r => r.reasons.length > 0));
  assert.ok(bans[0].total >= bans.at(-1).total);
  // Top ban should be something the opponent actually picks in the sample.
  assert.ok(t.pickRateOf(bans[0].champion) > 0);

  // After ban phase, blue picks Ahri; red Lucian+Braum; blue to pick:
  // Vi (Ahri+Vi pair) is red-side relevant, so check synergy directly too.
  let g = fresh;
  for (const n of ['Azir','Renekton','Jax','Camille','Galio','Leona','Ahri','Lucian','Braum']) {
    g = L.applyAction(g, n);
  }
  const picks = L.recommend(g, t, 60);
  assert.ok(picks.every(r => !L.unavailableReason(g, r.champion)));
  const vi = picks.find(r => r.champion === 'Vi');
  assert.ok(vi.parts.synergy >= 7, 'Ahri+Vi synergy pair counted');
  assert.ok(vi.reasons.some(r => /Synergy pair with Ahri/.test(r)));
});

test('coverage: open role and missing engage are rewarded', () => {
  const cov = L.coverageScore('Sejuani', ['Jinx']);
  assert.ok(cov.score > 0);
  assert.ok(cov.reasons.some(r => /open JGL/.test(r)));
  const dup = L.coverageScore('Caitlyn', ['Jinx']); // ADC already covered, no flex
  assert.ok(dup.reasons.some(r => /already covered/.test(r)));
});

test('comp profile warnings: all-AD and no-engage flagged', () => {
  const p = L.compProfile(['Jinx','Lucian','Jayce','Renekton']);
  assert.ok(p.warnings.some(w => /All-AD/.test(w)));
  assert.ok(p.warnings.some(w => /No hard engage/.test(w)));
  const ok = L.compProfile(['Sejuani','Jinx','Lulu','Ahri','Aatrox']);
  assert.equal(ok.warnings.length, 0);
});

test('insights and export carry sample size and honesty label', () => {
  const t = L.tendencyReport('sample-bravo');
  const s = playDraft();
  const ins = L.insights(s.current, t, 'Sample Opponent B');
  assert.ok(ins.length >= 3);
  assert.ok(ins.some(i => /sample games/.test(i.body)));
  const md = L.exportPlan(s, 'Sample Opponent B', t);
  assert.match(md, /Sample dataset/);
  assert.match(md, /n=12/);
  assert.match(md, /Blue picks: Sejuani, Jinx, Lulu, Rakan, Yone/);
  assert.match(md, /not win-rate predictions/);
});
