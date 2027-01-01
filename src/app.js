/* DraftLens UI — thin rendering layer over src/logic.js.
 * All draft rules, scores and analytics live in logic.js (unit-tested);
 * this file only renders state and forwards clicks. */
(function () {
  'use strict';
  const DATA = window.DraftLensData;
  const L = window.DraftLensLogic;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mono = (name) => name.replace(/[^A-Za-z ]/g, '').split(' ')
    .map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const pct = (r) => Math.round(r * 100) + '%';

  let series = L.createSeries();
  let opponentId = DATA.OPPONENTS[0].id;
  let roleFilter = 'ALL';
  let search = '';

  const opponent = () => DATA.OPPONENTS.find(o => o.id === opponentId);
  const tendency = () => L.tendencyReport(opponentId);

  /* ---------- static setup ---------- */
  $('opponentSelect').innerHTML = DATA.OPPONENTS
    .map(o => `<option value="${esc(o.id)}">${esc(o.name)}</option>`).join('');
  $('roleFilters').innerHTML = ['ALL', ...DATA.ROLES]
    .map(r => `<button type="button" data-role="${r}" class="${r === 'ALL' ? 'active' : ''}">${r}</button>`).join('');

  /* ---------- render pieces ---------- */
  function renderStepper() {
    const game = series.current;
    const step = L.currentStep(game);
    $('stepperNow').innerHTML = step
      ? `${esc(step.phase)} — <span class="side-${step.side}">${step.side} ${step.type}</span> · action ${step.index + 1}/20`
      : 'Draft complete — review, export, or finish the game';
    $('stepperTrack').innerHTML = L.DRAFT_ORDER.map((s, i) => {
      const done = i < game.actions.length;
      const cls = [s.type, done ? 'done-' + s.side : '', i === game.actions.length ? 'now' : ''].join(' ');
      return `<li class="${cls}" title="${s.phase}: ${s.side} ${s.type}"></li>`;
    }).join('');
    $('gameBadge').textContent = 'GAME ' + series.gameNumber;
  }

  function barRows(rows, n, cls) {
    if (!rows.length) return '<p class="empty-note">No sample records.</p>';
    const max = rows[0].count || 1;
    return rows.slice(0, 5).map(r => `
      <div class="bar-row">
        <span class="bar-name">${esc(r.champion)}</span>
        <span class="bar-val">${r.count}/${n} · ${pct(r.rate)}</span>
        <div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.round(r.count / max * 100)}%"></div></div>
      </div>`).join('');
  }

  function renderTendency() {
    const t = tendency();
    $('tendencyN').textContent = 'n=' + t.sampleSize + ' sample games';
    $('opponentStyle').textContent = opponent().style +
      ` · sample record ${t.wins}W–${t.sampleSize - t.wins}L (${pct(t.winRate)}).`;
    $('mostPicked').innerHTML = barRows(t.mostPicked, t.sampleSize, '');
    $('mostBanned').innerHTML = barRows(t.mostBannedAgainst, t.sampleSize, 'amber');
    $('firstPickRoles').innerHTML = t.earlyRoles.map(r => `
      <div class="bar-row">
        <span class="bar-name">${esc(r.role)}</span>
        <span class="bar-val">first pick ${pct(r.firstPickRate)}</span>
        <div class="bar-track"><div class="bar-fill blue" style="width:${Math.round(r.firstPickRate * 100)}%"></div></div>
      </div>`).join('');
    $('tendencyFoot').textContent =
      `${DATA.DATASET_LABEL}. Total bundled sample: ${DATA.SAMPLE_MATCHES.length} matches ` +
      `(${DATA.OPPONENTS.length} sample opponents × ${t.sampleSize}). Replace src/data.js with a real scouting export to use live data.`;
    $('sampleStripText').textContent =
      `Illustrative bundled sample — not real pro-match data. Showing n=${t.sampleSize} sample games for this opponent ` +
      `(${DATA.SAMPLE_MATCHES.length} total). Every rate shows its sample size.`;
  }

  function slotHtml(name, isNext, label) {
    if (!name) {
      return `<div class="slot empty ${isNext ? 'next' : ''}">
        <div class="mono">·</div><div><div class="slot-name">${isNext ? 'On the clock…' : 'Empty slot'}</div>
        <div class="slot-meta">${esc(label)}</div></div></div>`;
    }
    const c = DATA.CHAMPION_MAP[name];
    return `<div class="slot filled">
      <div class="mono">${esc(mono(name))}</div>
      <div><div class="slot-name">${esc(name)}</div>
      <div class="slot-meta">${esc(c.tags.slice(0, 3).join(' · '))} · early ${c.early}/5 · scale ${c.scale}/5 · ${esc(c.dmg)}</div></div>
      <div class="slot-role">${esc(c.role)}${c.flex.length ? '/' + esc(c.flex.join('/')) : ''}</div></div>`;
  }

  function renderBoard() {
    const game = series.current;
    const step = L.currentStep(game);
    for (const side of ['blue', 'red']) {
      const picks = L.picksOf(game, side);
      const pickIndex = step && step.side === side && step.type === 'pick' ? picks.length : -1;
      $(side + 'Picks').innerHTML = [0, 1, 2, 3, 4].map(i =>
        slotHtml(picks[i], i === pickIndex, side === 'blue' ? 'Your pick' : 'Opponent pick')).join('');
      const bans = L.bansOf(game, side);
      const banNext = step && step.side === side && step.type === 'ban';
      $(side + 'Bans').innerHTML =
        bans.map(b => `<span class="ban-chip">${esc(b)}</span>`).join('') +
        (banNext ? '<span class="ban-chip next">banning…</span>' : '') +
        (!bans.length && !banNext ? '<span class="ban-chip empty-chip">no bans yet</span>' : '');
      const profile = L.compProfile(picks);
      $(side + 'Curve').textContent = picks.length
        ? `early ${profile.avgEarly.toFixed(1)} · scale ${profile.avgScale.toFixed(1)} · ${profile.ad}AD/${profile.ap}AP/${profile.mix}mix`
        : '';
    }
    // Fearless tray + history
    $('fearlessCount').textContent = game.fearlessLocked.length + ' locked';
    $('fearlessChips').innerHTML = game.fearlessLocked.length
      ? game.fearlessLocked.map(n => `<span class="lock-chip">${esc(n)}</span>`).join('')
      : '<span class="empty-note">Nothing locked yet — finish a game to start the Fearless pool shrinkage.</span>';
    $('finishGameBtn').disabled = !!step;
    $('undoBtn').disabled = !game.actions.length;
    $('seriesHistory').innerHTML = series.history.map(h =>
      `<p class="history-line"><strong>Game ${h.gameNumber}:</strong> Blue [${esc(L.picksOf(h, 'blue').join(', '))}]` +
      ` vs Red [${esc(L.picksOf(h, 'red').join(', '))}] — all 10 now fearless-locked.</p>`).join('');
  }

  function renderCompCheck() {
    const picks = L.picksOf(series.current, 'blue');
    const p = L.compProfile(picks);
    const rows = p.needs.map(n => {
      const state = n.coveredBy.length
        ? `<span class="need-state need-ok">${esc(n.coveredBy.join(', '))}</span>`
        : picks.length >= 3
          ? '<span class="need-state need-miss">missing</span>'
          : '<span class="need-state need-wait">open</span>';
      return `<div class="need-row"><span>${esc(n.label)}</span>${state}</div>`;
    }).join('');
    const dmg = `<div class="need-row"><span>Damage profile</span>
      <span class="need-state">${p.ad} AD · ${p.ap} AP · ${p.mix} mixed</span></div>`;
    const warn = p.warnings.map(w => `<p class="comp-warn">⚠ ${esc(w)}</p>`).join('');
    $('compCheck').innerHTML = rows + dmg + warn +
      (picks.length ? '' : '<p class="fineprint">Pick champions to see coverage gaps fill in live.</p>');
  }

  const PART_LABELS = { synergy: 'Synergy', counter: 'Counter', coverage: 'Coverage',
    denial: 'Denial', presence: 'Presence', opponentPickRate: 'Opp. pick rate',
    firstPickThreat: 'First-pick threat', protectsAlly: 'Protects ally' };

  function renderReco() {
    const game = series.current;
    const step = L.currentStep(game);
    const t = tendency();
    if (!step) {
      $('recoTitle').textContent = 'Draft complete';
      $('recoSub').textContent = 'Export the plan, or finish the game to lock these 10 picks for the next Fearless game.';
      $('recoList').innerHTML = '';
      return;
    }
    $('recoTitle').textContent =
      `Recommended ${step.type}s — ${step.side === 'blue' ? 'your team' : 'opponent (modelled)'}`;
    $('recoSub').textContent = step.type === 'ban'
      ? `Ranked by how much ${opponent().name} actually wants the champion in the sample (n=${t.sampleSize}), not generic tier lists.`
      : 'Ranked by synergy with locked allies, counters into revealed enemies, role/coverage gaps, and denial value.';
    $('recoList').innerHTML = L.recommend(game, t, 6).map((r, i) => `
      <li><button type="button" class="reco" data-champion="${esc(r.champion)}">
        <span class="reco-top"><span class="reco-rank">#${i + 1}</span>
          <span class="reco-name">${esc(r.champion)}</span>
          <span class="reco-role">${esc(r.role)}</span>
          <span class="reco-score">${r.total}</span></span>
        <span class="reco-parts">${Object.entries(r.parts)
          .map(([k, v]) => `<span class="part">${esc(PART_LABELS[k] || k)} <b>${v > 0 ? '+' : ''}${v}</b></span>`).join('')}</span>
        <ul class="reco-reasons">${r.reasons.slice(0, 4).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </button></li>`).join('');
  }

  function renderInsights() {
    const list = L.insights(series.current, tendency(), opponent().name);
    $('insights').innerHTML = list.length
      ? list.map(i => `<article class="insight ${esc(i.kind)}"><h3>${esc(i.title)}</h3><p>${esc(i.body)}</p></article>`).join('')
      : '<p class="empty-note">Insights appear as the board fills.</p>';
  }

  function renderPool() {
    const game = series.current;
    const t = tendency();
    const step = L.currentStep(game);
    $('poolHint').textContent = step
      ? `Click to ${step.type} for ${step.side} · % = opponent sample presence (n=${t.sampleSize})`
      : 'Draft complete';
    const q = search.trim().toLowerCase();
    const visible = DATA.CHAMPIONS.filter(c =>
      (roleFilter === 'ALL' || c.role === roleFilter || c.flex.includes(roleFilter)) &&
      (!q || c.name.toLowerCase().includes(q)));
    $('poolGrid').innerHTML = visible.map(c => {
      const reason = L.unavailableReason(game, c.name);
      const locked = game.fearlessLocked.includes(c.name);
      const presence = t.presenceRateOf(c.name);
      return `<button type="button" class="champ ${locked ? 'locked' : ''}" data-champion="${esc(c.name)}"
          ${reason ? `disabled title="${esc(c.name)}: ${esc(reason)}"` : ''}>
        ${presence > 0 ? `<span class="champ-presence">${pct(presence)}</span>` : ''}
        <span class="champ-name">${esc(c.name)}</span>
        <span class="champ-meta">${esc(c.role)}${c.flex.length ? '/' + esc(c.flex.join('/')) : ''} · ${esc(c.tags.slice(0, 2).join(' · '))}</span>
        ${locked ? '<span class="lock-note">Fearless-locked</span>' : reason ? `<span class="lock-note">${esc(reason)}</span>` : ''}
      </button>`;
    }).join('') || '<p class="empty-note">No champions match that filter.</p>';
  }

  function render() {
    renderStepper(); renderTendency(); renderBoard();
    renderCompCheck(); renderReco(); renderInsights(); renderPool();
  }

  /* ---------- actions ---------- */
  function play(champion) {
    try { series = { ...series, current: L.applyAction(series.current, champion) }; }
    catch (e) { /* disabled buttons already prevent this; keep UI silent */ return; }
    render();
  }
  $('poolGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-champion]');
    if (btn && !btn.disabled) play(btn.dataset.champion);
  });
  $('recoList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-champion]');
    if (btn) play(btn.dataset.champion);
  });
  $('undoBtn').addEventListener('click', () => {
    series = { ...series, current: L.undo(series.current) }; render();
  });
  $('finishGameBtn').addEventListener('click', () => {
    try { series = L.finishGame(series); } catch (e) { return; }
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  $('resetSeriesBtn').addEventListener('click', () => { series = L.createSeries(); render(); });
  $('opponentSelect').addEventListener('change', (e) => { opponentId = e.target.value; render(); });
  $('poolSearch').addEventListener('input', (e) => { search = e.target.value; renderPool(); });
  $('roleFilters').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-role]');
    if (!btn) return;
    roleFilter = btn.dataset.role;
    [...$('roleFilters').children].forEach(b => b.classList.toggle('active', b === btn));
    renderPool();
  });

  /* ---------- export ---------- */
  const dialog = $('exportDialog');
  $('exportBtn').addEventListener('click', () => {
    $('exportText').value = L.exportPlan(series, opponent().name, tendency());
    if (typeof dialog.showModal === 'function') dialog.showModal();
  });
  $('exportClose').addEventListener('click', () => dialog.close());
  $('exportCopy').addEventListener('click', async () => {
    $('exportText').select();
    try { await navigator.clipboard.writeText($('exportText').value); $('exportCopy').textContent = 'Copied ✓'; }
    catch (e) { document.execCommand('copy'); }
    setTimeout(() => { $('exportCopy').textContent = 'Copy to clipboard'; }, 1600);
  });
  $('exportDownload').addEventListener('click', () => {
    const blob = new Blob([$('exportText').value], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `draftlens-game-${series.gameNumber}-plan.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  render();
})();
