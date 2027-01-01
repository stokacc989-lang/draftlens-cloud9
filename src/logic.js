/* DraftLens core logic — pure functions, no DOM.
 * Runs in the browser (window.DraftLensLogic) and in Node tests (require).
 * Every score the UI shows comes from here and carries its reasons, so a
 * coach can audit a recommendation instead of trusting a black box.
 */
(function (root, factory) {
  const data = (typeof module !== 'undefined' && module.exports)
    ? require('./data.js') : root.DraftLensData;
  const api = factory(data);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DraftLensLogic = api;
})(typeof self !== 'undefined' ? self : this, function (DATA) {
  'use strict';
  const { CHAMPIONS, CHAMPION_MAP, SYNERGY_PAIRS, COUNTERS, SAMPLE_MATCHES, ROLES } = DATA;

  /* Official-style draft order: 20 actions.
   * Ban1 B R B R B R · Pick1 B R R B B R · Ban2 R B R B · Pick2 R B B R */
  const DRAFT_ORDER = [
    ...['blue','red','blue','red','blue','red'].map(side => ({ side, type: 'ban', phase: 'Ban 1' })),
    ...['blue','red','red','blue','blue','red'].map(side => ({ side, type: 'pick', phase: 'Pick 1' })),
    ...['red','blue','red','blue'].map(side => ({ side, type: 'ban', phase: 'Ban 2' })),
    ...['red','blue','blue','red'].map(side => ({ side, type: 'pick', phase: 'Pick 2' })),
  ];

  function createSeries() {
    return { gameNumber: 1, fearlessLocked: [], history: [], current: createGame(1, []) };
  }
  function createGame(gameNumber, fearlessLocked) {
    return { gameNumber, actions: [], fearlessLocked: [...fearlessLocked] };
  }
  function currentStep(game) {
    return game.actions.length < DRAFT_ORDER.length
      ? { index: game.actions.length, ...DRAFT_ORDER[game.actions.length] } : null;
  }
  function usedChampions(game) {
    return new Set(game.actions.map(a => a.champion));
  }
  function picksOf(game, side) {
    return game.actions.filter(a => a.type === 'pick' && a.side === side).map(a => a.champion);
  }
  function bansOf(game, side) {
    return game.actions.filter(a => a.type === 'ban' && a.side === side).map(a => a.champion);
  }

  /* Why a champion cannot be taken right now, or null if it can. */
  function unavailableReason(game, champion) {
    if (!CHAMPION_MAP[champion]) return 'unknown champion';
    if (game.fearlessLocked.includes(champion)) return 'fearless-locked (played earlier in this series)';
    const existing = game.actions.find(a => a.champion === champion);
    if (existing) return existing.type === 'ban' ? 'already banned' : 'already picked';
    if (!currentStep(game)) return 'draft complete';
    return null;
  }

  function applyAction(game, champion) {
    const step = currentStep(game);
    if (!step) throw new Error('draft complete');
    const reason = unavailableReason(game, champion);
    if (reason) throw new Error(champion + ': ' + reason);
    return { ...game, actions: [...game.actions,
      { champion, side: step.side, type: step.type, phase: step.phase }] };
  }

  function undo(game) {
    return { ...game, actions: game.actions.slice(0, -1) };
  }

  /* Fearless rule: every champion PICKED (either side) in a finished game is
   * locked for both teams for the rest of the series. Bans do not lock. */
  function finishGame(series) {
    const game = series.current;
    if (currentStep(game)) throw new Error('draft is not complete yet');
    const played = [...picksOf(game, 'blue'), ...picksOf(game, 'red')];
    const locked = [...new Set([...series.fearlessLocked, ...played])];
    const nextNumber = series.gameNumber + 1;
    return {
      gameNumber: nextNumber,
      fearlessLocked: locked,
      history: [...series.history, game],
      current: createGame(nextNumber, locked),
    };
  }

  /* ---------- Opponent tendency analytics (from the sample dataset) ---------- */

  function opponentMatches(opponentId, matches = SAMPLE_MATCHES) {
    return matches.filter(m => m.opponentId === opponentId);
  }

  function tendencyReport(opponentId, matches = SAMPLE_MATCHES) {
    const games = opponentMatches(opponentId, matches);
    const n = games.length;
    const pickCount = {}, banAgainstCount = {}, firstPickCount = {}, rolePickCount = {};
    const roleFirstPick = {};
    let wins = 0;
    for (const m of games) {
      if (m.result === 'W') wins++;
      for (const p of m.picks) {
        pickCount[p.champion] = (pickCount[p.champion] || 0) + 1;
        rolePickCount[p.role] = (rolePickCount[p.role] || 0) + 1;
        if (p.order === 1) {
          firstPickCount[p.champion] = (firstPickCount[p.champion] || 0) + 1;
          roleFirstPick[p.role] = (roleFirstPick[p.role] || 0) + 1;
        }
      }
      for (const b of m.bansAgainst) banAgainstCount[b] = (banAgainstCount[b] || 0) + 1;
    }
    const rows = (counts) => Object.entries(counts)
      .map(([champion, count]) => ({ champion, count, rate: n ? count / n : 0 }))
      .sort((a, b) => b.count - a.count || a.champion.localeCompare(b.champion));
    const presence = {};
    for (const c of new Set([...Object.keys(pickCount), ...Object.keys(banAgainstCount)])) {
      presence[c] = (pickCount[c] || 0) + (banAgainstCount[c] || 0);
    }
    const earlyRoles = ROLES.map(role => ({
      role,
      firstPickRate: n ? (roleFirstPick[role] || 0) / n : 0,
      pickShare: n ? (rolePickCount[role] || 0) / (n * 5) : 0,
    })).sort((a, b) => b.firstPickRate - a.firstPickRate);
    return {
      opponentId, sampleSize: n, wins, winRate: n ? wins / n : 0,
      mostPicked: rows(pickCount),
      mostBannedAgainst: rows(banAgainstCount),
      firstPicks: rows(firstPickCount),
      presence: rows(presence),
      earlyRoles,
      pickRateOf: (champion) => n ? (pickCount[champion] || 0) / n : 0,
      banAgainstRateOf: (champion) => n ? (banAgainstCount[champion] || 0) / n : 0,
      presenceRateOf: (champion) => n ? (presence[champion] || 0) / n : 0,
    };
  }

  /* ---------- Composition analysis ---------- */

  const NEEDS = [
    { key: 'engage', label: 'Engage', test: tags => tags.includes('engage') },
    { key: 'frontline', label: 'Frontline', test: tags => tags.includes('frontline') },
    { key: 'peel', label: 'Peel / disengage', test: tags => tags.includes('peel') || tags.includes('enchanter') },
    { key: 'pick', label: 'Pick threat', test: tags => tags.includes('pick') },
    { key: 'scaling', label: 'Late-game scaling', test: (tags, c) => c.scale >= 5 },
    { key: 'waveclear', label: 'Siege / waveclear', test: tags => tags.includes('siege') || tags.includes('poke') },
  ];

  function compProfile(championNames) {
    const champs = championNames.map(n => CHAMPION_MAP[n]).filter(Boolean);
    const needs = NEEDS.map(need => ({
      key: need.key, label: need.label,
      coveredBy: champs.filter(c => need.test(c.tags, c)).map(c => c.name),
    }));
    const rolesCovered = new Set();
    for (const c of champs) { rolesCovered.add(c.role); }
    const ad = champs.filter(c => c.dmg === 'AD').length;
    const ap = champs.filter(c => c.dmg === 'AP').length;
    const mix = champs.filter(c => c.dmg === 'MIX').length;
    const avgEarly = champs.length ? champs.reduce((s, c) => s + c.early, 0) / champs.length : 0;
    const avgScale = champs.length ? champs.reduce((s, c) => s + c.scale, 0) / champs.length : 0;
    const warnings = [];
    if (champs.length >= 3 && ad === 0 && mix === 0) warnings.push('All-AP damage — enemy can stack magic resist');
    if (champs.length >= 3 && ap === 0 && mix === 0) warnings.push('All-AD damage — enemy can stack armor');
    if (champs.length >= 4 && !needs.find(x => x.key === 'engage').coveredBy.length)
      warnings.push('No hard engage — hard to force fights or punish positioning');
    if (champs.length >= 4 && !needs.find(x => x.key === 'frontline').coveredBy.length)
      warnings.push('No frontline — carries have no space in teamfights');
    return { needs, rolesCovered: [...rolesCovered], ad, ap, mix, avgEarly, avgScale, warnings };
  }

  function synergyScore(champion, allyNames) {
    let score = 0; const reasons = [];
    for (const [a, b, v] of SYNERGY_PAIRS) {
      if ((a === champion && allyNames.includes(b)) || (b === champion && allyNames.includes(a))) {
        const other = a === champion ? b : a;
        score += v; reasons.push(`Synergy pair with ${other} (+${v})`);
      }
    }
    const c = CHAMPION_MAP[champion];
    const allies = allyNames.map(n => CHAMPION_MAP[n]).filter(Boolean);
    // Tag-level combos a coach actually drafts around.
    if (c.tags.includes('engage') && allies.some(x => x.tags.includes('teamfight') && x.range === 'ranged')) {
      score += 3; reasons.push('Engage sets up ranged teamfight follow-up (+3)');
    }
    if ((c.tags.includes('peel') || c.tags.includes('enchanter')) &&
        allies.some(x => x.tags.includes('marksman') && x.scale >= 5)) {
      score += 3; reasons.push('Peel protects a scaling marksman (+3)');
    }
    if (c.tags.includes('dive') && allies.some(x => x.tags.includes('global'))) {
      score += 2; reasons.push('Dive pairs with global follow-up (+2)');
    }
    if (c.tags.includes('poke') && allies.some(x => x.tags.includes('poke'))) {
      score += 2; reasons.push('Double poke — siege identity (+2)');
    }
    return { score, reasons };
  }

  function counterScore(champion, enemyNames) {
    let score = 0; const reasons = [];
    for (const [a, b, v, note] of COUNTERS) {
      if (a === champion && enemyNames.includes(b)) {
        score += v;
        reasons.push(v > 0 ? `Counters ${b} — ${note} (+${v})` : `Struggles into ${b} — ${note} (${v})`);
      }
    }
    const c = CHAMPION_MAP[champion];
    const enemies = enemyNames.map(n => CHAMPION_MAP[n]).filter(Boolean);
    if (c.tags.includes('peel') && enemies.filter(x => x.tags.includes('dive')).length >= 2) {
      score += 3; reasons.push('Peel answers a double-dive enemy comp (+3)');
    }
    if (c.early >= 5 && enemies.some(x => x.role === c.role && x.scale >= 5 && x.early <= 2)) {
      const target = enemies.find(x => x.role === c.role);
      score += 3; reasons.push(`Early bully punishes scaling ${target.name} lane (+3)`);
    }
    return { score, reasons };
  }

  function coverageScore(champion, allyNames) {
    const c = CHAMPION_MAP[champion];
    const before = compProfile(allyNames);
    let score = 0; const reasons = [];
    if (!before.rolesCovered.includes(c.role)) {
      score += 6; reasons.push(`Fills open ${c.role} role (+6)`);
    } else if (c.flex.some(r => !before.rolesCovered.includes(r))) {
      score += 3; reasons.push(`Flexes into open ${c.flex.find(r => !before.rolesCovered.includes(r))} (+3)`);
    } else if (allyNames.length) {
      score -= 4; reasons.push(`Role already covered — flex or bench pick (-4)`);
    }
    for (const need of before.needs) {
      const def = NEEDS.find(x => x.key === need.key);
      if (!need.coveredBy.length && def.test(c.tags, c) && allyNames.length >= 1) {
        score += 3; reasons.push(`Adds missing ${need.label.toLowerCase()} (+3)`);
      }
    }
    // Damage-profile balance.
    if (allyNames.length >= 2) {
      if (before.ad >= 2 && before.ap === 0 && (c.dmg === 'AP' || c.dmg === 'MIX')) {
        score += 3; reasons.push('Fixes all-AD damage profile (+3)');
      }
      if (before.ap >= 2 && before.ad === 0 && (c.dmg === 'AD' || c.dmg === 'MIX')) {
        score += 3; reasons.push('Fixes all-AP damage profile (+3)');
      }
    }
    return { score, reasons };
  }

  /* Rank every legal champion for the side to act.
   * For a PICK: synergy + counter + coverage + denial (taking a champion the
   * opponent picks often) + presence priority from the sample.
   * For a BAN: opponent pick rate + first-pick threat + presence, discounted
   * if the champion is already fearless-locked (illegal anyway) — i.e. ban
   * what they actually want, not what is generically strong. */
  function recommend(game, tendency, limit = 6) {
    const step = currentStep(game);
    if (!step) return [];
    const allies = picksOf(game, step.side);
    const enemies = picksOf(game, step.side === 'blue' ? 'red' : 'blue');
    const scored = [];
    for (const champ of CHAMPIONS) {
      if (unavailableReason(game, champ.name)) continue;
      let total = 0; const reasons = []; const parts = {};
      if (step.type === 'pick') {
        const syn = synergyScore(champ.name, allies);
        const ctr = counterScore(champ.name, enemies);
        const cov = coverageScore(champ.name, allies);
        parts.synergy = syn.score; parts.counter = ctr.score; parts.coverage = cov.score;
        total += syn.score + ctr.score + cov.score;
        reasons.push(...syn.reasons, ...ctr.reasons, ...cov.reasons);
        if (tendency && step.side === 'blue') {
          const denial = Math.round(tendency.pickRateOf(champ.name) * 10);
          if (denial > 0) {
            parts.denial = denial; total += denial;
            reasons.push(`Denies opponent comfort pick — picked in ${Math.round(tendency.pickRateOf(champ.name) * 100)}% of sample games (+${denial})`);
          }
        }
        if (tendency) {
          const presence = Math.round(tendency.presenceRateOf(champ.name) * 4);
          if (presence > 0) { parts.presence = presence; total += presence; }
        }
      } else {
        // Ban value is judged against the team that would pick it: for our ban
        // that is the opponent (red); for their ban we model generic presence.
        const pickRate = tendency ? tendency.pickRateOf(champ.name) : 0;
        const presenceRate = tendency ? tendency.presenceRateOf(champ.name) : 0;
        const firstPick = tendency
          ? (tendency.firstPicks.find(f => f.champion === champ.name)?.rate || 0) : 0;
        parts.opponentPickRate = Math.round(pickRate * 20);
        parts.firstPickThreat = Math.round(firstPick * 15);
        parts.presence = Math.round(presenceRate * 6);
        total = parts.opponentPickRate + parts.firstPickThreat + parts.presence;
        if (pickRate > 0) reasons.push(`Opponent picks it in ${Math.round(pickRate * 100)}% of sample games (n=${tendency.sampleSize})`);
        if (firstPick > 0) reasons.push(`Their first pick in ${Math.round(firstPick * 100)}% of sample games`);
        if (!reasons.length) reasons.push('Low sample presence — ban is low value here');
        // Counter-protection: banning a counter to our locked-in pick.
        for (const ally of allies) {
          const hit = COUNTERS.find(([a, b, v]) => a === champ.name && b === ally && v > 0);
          if (hit) { total += 5; parts.protectsAlly = 5; reasons.push(`Counters our ${ally} — protect the lane (+5)`); }
        }
      }
      scored.push({ champion: champ.name, role: champ.role, total, parts, reasons });
    }
    return scored.sort((a, b) => b.total - a.total || a.champion.localeCompare(b.champion))
      .slice(0, limit);
  }

  /* Data-backed insight cards for the current board state. */
  function insights(game, tendency, opponentName) {
    const out = [];
    const blue = picksOf(game, 'blue'), red = picksOf(game, 'red');
    const bp = compProfile(blue), rp = compProfile(red);
    if (tendency && tendency.sampleSize) {
      const top = tendency.mostPicked[0];
      if (top) out.push({
        kind: 'tendency', title: 'Opponent comfort pick',
        body: `${opponentName} picked ${top.champion} in ${top.count}/${tendency.sampleSize} sample games (${Math.round(top.rate * 100)}%). ` +
          (unavailableReason(game, top.champion)
            ? 'It is already off the board this game.'
            : 'It is still available — ban it, take it, or draft an answer.'),
      });
      const early = tendency.earlyRoles[0];
      if (early && early.firstPickRate > 0) out.push({
        kind: 'tendency', title: 'Where they draft first',
        body: `${Math.round(early.firstPickRate * 100)}% of their first picks in the sample are ${early.role}. ` +
          `Expect their ${early.role} to be locked early; hold your counter-pick if you can.`,
      });
      const banned = tendency.mostBannedAgainst[0];
      if (banned) out.push({
        kind: 'tendency', title: 'What others ban against them',
        body: `${banned.champion} was banned against them in ${banned.count}/${tendency.sampleSize} sample games — ` +
          'the field already respects it. Check whether your comp answers it before spending a ban.',
      });
    }
    if (blue.length >= 3) {
      out.push({ kind: 'comp', title: 'Your composition curve',
        body: `Early ${bp.avgEarly.toFixed(1)}/5 · Scaling ${bp.avgScale.toFixed(1)}/5 · Damage ${bp.ad} AD / ${bp.ap} AP / ${bp.mix} mixed.` +
          (bp.warnings.length ? ' ' + bp.warnings.join(' ') + '.' : ' No structural warnings.') });
    }
    if (red.length >= 3) {
      out.push({ kind: 'comp', title: 'Enemy composition curve',
        body: `Early ${rp.avgEarly.toFixed(1)}/5 · Scaling ${rp.avgScale.toFixed(1)}/5.` +
          (rp.avgScale - bp.avgScale >= 1 && blue.length >= 3
            ? ' They out-scale you — your win condition is an early/mid-game lead, draft and play accordingly.'
            : rp.avgEarly - bp.avgEarly >= 1 && blue.length >= 3
              ? ' They are stronger early — survive lanes, trade objectives, do not coin-flip level-1-to-6 fights.'
              : ' Curves are comparable; execution and first objective decide the tempo.') });
    }
    if (game.fearlessLocked.length) {
      out.push({ kind: 'fearless', title: 'Fearless pool shrinkage',
        body: `${game.fearlessLocked.length} champions are locked from earlier games in this series. ` +
          'Comfort pools thin out fast — plan game ' + (game.gameNumber + 1) + ' answers now, not after this draft.' });
    }
    return out;
  }

  /* ---------- Export ---------- */

  function exportPlan(series, opponentName, tendency) {
    const game = series.current;
    const fmt = (names) => names.length ? names.join(', ') : '—';
    const lines = [
      `# DraftLens draft plan — Game ${game.gameNumber} vs ${opponentName}`,
      '',
      `> ${DATA.DATASET_LABEL}. Sample size for this opponent: n=${tendency ? tendency.sampleSize : 0}.`,
      '',
      '## Board',
      `- Blue picks: ${fmt(picksOf(game, 'blue'))}`,
      `- Red picks: ${fmt(picksOf(game, 'red'))}`,
      `- Blue bans: ${fmt(bansOf(game, 'blue'))}`,
      `- Red bans: ${fmt(bansOf(game, 'red'))}`,
      `- Fearless-locked from earlier games: ${fmt(game.fearlessLocked)}`,
      '',
      '## Action log',
      ...game.actions.map((a, i) => `${i + 1}. ${a.phase} — ${a.side} ${a.type}: ${a.champion}`),
      '',
      '## Insights',
      ...insights(game, tendency, opponentName).map(x => `- **${x.title}:** ${x.body}`),
    ];
    if (series.history.length) {
      lines.push('', '## Earlier games in this series');
      for (const h of series.history) {
        lines.push(`- Game ${h.gameNumber}: Blue [${fmt(picksOf(h, 'blue'))}] vs Red [${fmt(picksOf(h, 'red'))}]`);
      }
    }
    lines.push('', '_Generated by DraftLens. Scores are transparent heuristics (synergy / counter / coverage / sample tendency), not win-rate predictions._');
    return lines.join('\n');
  }

  return { DRAFT_ORDER, createSeries, createGame, currentStep, usedChampions,
           picksOf, bansOf, unavailableReason, applyAction, undo, finishGame,
           opponentMatches, tendencyReport, compProfile, synergyScore,
           counterScore, coverageScore, recommend, insights, exportPlan };
});
