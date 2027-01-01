/* DraftLens bundled data.
 *
 * HONESTY NOTE: SAMPLE_MATCHES is an illustrative SAMPLE dataset generated
 * deterministically (seeded PRNG, see buildSampleMatches) to mimic the shape
 * of professional draft records. It is NOT scraped real pro-match data.
 * The UI labels it as a sample everywhere and always shows the sample size.
 * Swap this file for a real export (same shape) to use it with real scouting.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DraftLensData = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // role: primary. flex: other viable roles. tags drive synergy/counter rules.
  // early/scale: 1..5 power curve. dmg: AD | AP | MIX. range: melee|ranged
  const C = (name, role, flex, tags, early, scale, dmg, range) =>
    ({ name, role, flex, tags, early, scale, dmg, range });

  const CHAMPIONS = [
    // TOP
    C('Aatrox','TOP',[],['drain','teamfight','frontline'],3,4,'AD','melee'),
    C('Renekton','TOP',['MID'],['lane-bully','dive','frontline'],5,2,'AD','melee'),
    C("K'Sante",'TOP',[],['frontline','peel','teamfight'],3,4,'MIX','melee'),
    C('Jax','TOP',['JGL'],['splitpush','scaling','dive'],2,5,'MIX','melee'),
    C('Camille','TOP',[],['splitpush','pick','dive'],3,4,'AD','melee'),
    C('Rumble','TOP',['MID'],['teamfight','poke','lane-bully'],5,3,'AP','melee'),
    C('Gnar','TOP',[],['teamfight','frontline','poke'],3,3,'AD','ranged'),
    C('Aurora','TOP',['MID'],['pick','teamfight','mobility'],3,4,'AP','ranged'),
    C('Ambessa','TOP',['JGL'],['dive','mobility','teamfight'],4,3,'AD','melee'),
    C('Sion','TOP',[],['frontline','engage','scaling'],2,4,'MIX','melee'),
    C('Fiora','TOP',[],['splitpush','scaling','duelist'],3,5,'AD','melee'),
    C('Jayce','TOP',['MID'],['poke','lane-bully','siege'],5,3,'AD','ranged'),
    // JGL
    C('Sejuani','JGL',[],['engage','frontline','peel'],3,3,'AP','melee'),
    C('Vi','JGL',[],['pick','dive','engage'],4,3,'AD','melee'),
    C('Xin Zhao','JGL',[],['dive','early-skirmish','frontline'],5,2,'AD','melee'),
    C('Lee Sin','JGL',[],['pick','mobility','early-skirmish'],5,2,'AD','melee'),
    C('Kindred','JGL',[],['scaling','marksman','mobility'],2,5,'AD','ranged'),
    C('Lillia','JGL',[],['teamfight','scaling','poke'],2,5,'AP','melee'),
    C('Skarner','JGL',['TOP'],['engage','frontline','pick'],3,3,'MIX','melee'),
    C('Pantheon','JGL',['TOP','MID'],['dive','early-skirmish','pick'],5,2,'AD','melee'),
    C('Nocturne','JGL',[],['dive','pick','global'],4,3,'AD','melee'),
    C('Taliyah','JGL',['MID'],['pick','global','poke'],3,4,'AP','ranged'),
    C('Wukong','JGL',['TOP'],['teamfight','engage','dive'],3,4,'AD','melee'),
    C('Trundle','JGL',['TOP'],['frontline','splitpush','peel'],4,3,'AD','melee'),
    // MID
    C('Ahri','MID',[],['pick','mobility','teamfight'],3,4,'AP','ranged'),
    C('Azir','MID',[],['scaling','siege','teamfight'],2,5,'AP','ranged'),
    C('Orianna','MID',[],['teamfight','scaling','peel'],2,5,'AP','ranged'),
    C('Sylas','MID',['TOP'],['dive','drain','teamfight'],3,4,'AP','melee'),
    C('Akali','MID',['TOP'],['dive','mobility','assassin'],3,4,'AP','melee'),
    C('Yone','MID',['TOP'],['teamfight','dive','scaling'],2,5,'AD','melee'),
    C('Corki','MID',['ADC'],['poke','scaling','siege'],2,5,'MIX','ranged'),
    C('Taliyah','MID',['JGL'],['pick','global','poke'],3,4,'AP','ranged'),
    C('Galio','MID',['SUP'],['engage','peel','global','frontline'],3,3,'AP','melee'),
    C('Ryze','MID',['TOP'],['scaling','global','teamfight'],2,5,'AP','ranged'),
    C('LeBlanc','MID',[],['assassin','pick','mobility'],5,3,'AP','ranged'),
    C('Tristana','MID',['ADC'],['scaling','marksman','mobility'],3,5,'AD','ranged'),
    // ADC
    C('Ashe','ADC',['SUP'],['pick','utility','lane-bully'],4,3,'AD','ranged'),
    C('Varus','ADC',['MID'],['poke','pick','lane-bully'],5,3,'MIX','ranged'),
    C('Kai\'Sa','ADC',[],['scaling','dive','mobility'],2,5,'MIX','ranged'),
    C('Ezreal','ADC',['MID'],['poke','mobility','siege'],3,4,'MIX','ranged'),
    C('Jinx','ADC',[],['scaling','marksman','teamfight'],2,5,'AD','ranged'),
    C('Lucian','ADC',['MID'],['lane-bully','early-skirmish','mobility'],5,2,'AD','ranged'),
    C('Caitlyn','ADC',[],['siege','lane-bully','marksman'],5,4,'AD','ranged'),
    C('Zeri','ADC',[],['scaling','mobility','teamfight'],2,5,'AD','ranged'),
    C('Xayah','ADC',[],['marksman','peel','teamfight'],3,5,'AD','ranged'),
    C('Miss Fortune','ADC',[],['teamfight','lane-bully','marksman'],5,3,'AD','ranged'),
    C('Kalista','ADC',[],['lane-bully','utility','mobility'],5,2,'AD','ranged'),
    C('Aphelios','ADC',[],['scaling','marksman','teamfight'],2,5,'AD','ranged'),
    // SUP
    C('Nautilus','SUP',[],['engage','pick','frontline'],4,2,'AP','melee'),
    C('Rakan','SUP',[],['engage','mobility','peel'],3,3,'AP','melee'),
    C('Lulu','SUP',[],['peel','enchanter','utility'],3,4,'AP','ranged'),
    C('Renata Glasc','SUP',[],['peel','enchanter','teamfight'],3,4,'AP','ranged'),
    C('Leona','SUP',[],['engage','frontline','pick'],5,2,'AP','melee'),
    C('Karma','SUP',['MID'],['poke','enchanter','lane-bully'],5,3,'AP','ranged'),
    C('Rell','SUP',['JGL'],['engage','frontline','teamfight'],3,3,'AP','melee'),
    C('Braum','SUP',[],['peel','frontline','utility'],3,3,'AP','melee'),
    C('Neeko','SUP',['MID'],['pick','teamfight','engage'],4,3,'AP','ranged'),
    C('Milio','SUP',[],['peel','enchanter','utility'],2,4,'AP','ranged'),
    C('Alistar','SUP',[],['engage','peel','frontline'],4,2,'AP','melee'),
    C('Senna','SUP',['ADC'],['scaling','marksman','utility'],2,5,'AD','ranged'),
  ];
  // Dedupe by name (flex champions listed once, roles merged).
  const byName = new Map();
  for (const ch of CHAMPIONS) {
    if (!byName.has(ch.name)) byName.set(ch.name, ch);
    else {
      const prev = byName.get(ch.name);
      prev.flex = [...new Set([...prev.flex, ch.role, ...ch.flex])].filter(r => r !== prev.role);
    }
  }
  const CHAMPION_LIST = [...byName.values()];
  const CHAMPION_MAP = Object.fromEntries(CHAMPION_LIST.map(c => [c.name, c]));

  // Explicit pro-style pair knowledge (synergy) and lane counters.
  // Values are score points, not win rates.
  const SYNERGY_PAIRS = [
    ['Sejuani','Renekton',6],['Sejuani','Aatrox',4],['Rakan','Kai\'Sa',6],
    ['Rakan','Xayah',7],['Lucian','Braum',6],['Lucian','Nami',0],
    ['Ashe','Braum',5],['Kalista','Renata Glasc',6],['Jinx','Lulu',6],
    ['Jinx','Milio',6],['Zeri','Lulu',6],['Aphelios','Lulu',5],
    ['Orianna','Wukong',6],['Orianna','Rakan',5],['Yone','Sejuani',5],
    ['Ahri','Vi',7],['Ahri','Pantheon',5],['Caitlyn','Karma',5],
    ['Varus','Karma',5],['Ezreal','Karma',5],['Miss Fortune','Rell',6],
    ['Miss Fortune','Leona',5],['Nocturne','Galio',6],['Nocturne','Orianna',5],
    ['Taliyah','Pantheon',6],['Galio','Camille',6],['Sion','Sivir',0],
    ['Xayah','Rakan',7],['Kai\'Sa','Nautilus',5],['Ashe','Renata Glasc',4],
  ].filter(([, , v]) => v > 0);

  // [champion, opponent it counters, points, note]
  const COUNTERS = [
    ['Renekton','Jax',5,'early lane pressure'],['Jax','Camille',4,'duelist scaling'],
    ['Fiora','Sion',5,'percent-HP duelling'],['Jayce','Gnar',4,'range poke'],
    ['Rumble','Jax',4,'early AP pressure'],['LeBlanc','Azir',4,'burst into immobile mage'],
    ['Ahri','Sylas',3,'charm stops dash-in'],['Galio','Akali',5,'taunt + magic shield'],
    ['Lulu','Kalista',4,'polymorph stops hop resets'],['Braum','Lucian',3,'shield blocks burst'],
    ['Nautilus','Ezreal',-3,'mobility dodges hook'],['Ezreal','Nautilus',4,'arcane shift vs hook'],
    ['Xayah','Kai\'Sa',4,'feathers punish dive'],['Caitlyn','Kai\'Sa',4,'range advantage'],
    ['Trundle','Sejuani',5,'steals tank stats'],['Kindred','Sejuani',3,'kites slow frontline'],
    ['Poppy','Akali',0,''],['Renata Glasc','Kalista',3,'hostile takeover vs resets'],
    ['Ashe','Kalista',4,'slows stop hopping'],['Sylas','Galio',3,'steals taunt ultimate'],
  ].filter(([, , v]) => v !== 0);

  const OPPONENTS = [
    { id:'sample-alpha', name:'Sample Opponent A — Early Skirmish', style:'Early skirmish, dive-heavy',
      weights:{ 'Renekton':9,'Xin Zhao':9,'Pantheon':8,'Lucian':8,'Leona':8,'Ahri':7,'Vi':7,'Kalista':6,'Nautilus':6,'Ambessa':6,'Varus':5,'Ashe':5,'Taliyah':5,'Rumble':5,'Camille':4,'Nocturne':4 } },
    { id:'sample-bravo', name:'Sample Opponent B — Scaling Teamfight', style:'Scaling, front-to-back teamfight',
      weights:{ 'Azir':9,'Jinx':9,'Sejuani':8,'Lulu':8,'Aatrox':7,"K'Sante":7,'Orianna':7,'Aphelios':6,'Milio':6,'Sion':6,'Zeri':6,'Rakan':5,'Kai\'Sa':5,'Ryze':5,'Lillia':5,'Braum':4 } },
    { id:'sample-charlie', name:'Sample Opponent C — Poke & Siege', style:'Poke, siege, disengage',
      weights:{ 'Jayce':9,'Ezreal':9,'Karma':8,'Corki':8,'Varus':8,'Taliyah':7,'Gnar':6,'Caitlyn':6,'Aurora':6,'Lillia':5,'Ashe':5,'Senna':5,'Rumble':4,'Neeko':4 } },
    { id:'sample-delta', name:'Sample Opponent D — Pick & Global', style:'Picks, globals, side-lane pressure',
      weights:{ 'Camille':9,'Galio':9,'Nocturne':8,'Ahri':8,'Jax':7,'Taliyah':7,'Ashe':7,'Pantheon':6,'Fiora':6,'Ryze':6,'Vi':6,'Nautilus':5,'Kai\'Sa':5,'Tristana':5 } },
  ];

  // Deterministic PRNG (mulberry32) so the sample is identical on every load.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function weightedPick(rand, weights, taken) {
    const entries = Object.entries(weights).filter(([n]) => !taken.has(n) && CHAMPION_MAP[n]);
    if (!entries.length) return null;
    const total = entries.reduce((s, [, w]) => s + w, 0);
    let roll = rand() * total;
    for (const [name, w] of entries) { roll -= w; if (roll <= 0) return name; }
    return entries[entries.length - 1][0];
  }

  function fillerPick(rand, taken, role) {
    const pool = CHAMPION_LIST.filter(c => !taken.has(c.name) &&
      (c.role === role || c.flex.includes(role)));
    if (!pool.length) return null;
    return pool[Math.floor(rand() * pool.length)].name;
  }

  const ROLES = ['TOP','JGL','MID','ADC','SUP'];

  /* Build 48 sample matches (12 per opponent). Each record mirrors a real
   * scouting export shape: opponent picks by role + pick order, bans against
   * them, bans by them, result. Generated, labelled, replaceable. */
  function buildSampleMatches() {
    const rand = rng(20270113);
    const matches = [];
    let id = 1;
    for (const opp of OPPONENTS) {
      for (let g = 0; g < 12; g++) {
        const taken = new Set();
        const picks = []; // {champion, role, order} order 1..5 = their pick sequence
        const rolesLeft = [...ROLES];
        // Their first pick leans to their highest-weight champions.
        for (let order = 1; order <= 5; order++) {
          let name = weightedPick(rand, opp.weights, taken);
          let role = name ? CHAMPION_MAP[name].role : null;
          if (!name || !rolesLeft.includes(role)) {
            role = rolesLeft[Math.floor(rand() * rolesLeft.length)];
            name = fillerPick(rand, taken, role);
          }
          if (!name) continue;
          taken.add(name);
          picks.push({ champion: name, role, order });
          rolesLeft.splice(rolesLeft.indexOf(role), 1);
        }
        const bansAgainst = []; // champions other teams banned vs them
        for (let b = 0; b < 5; b++) {
          const n = weightedPick(rand, opp.weights, taken);
          if (n) { bansAgainst.push(n); taken.add(n); }
        }
        const bansBy = [];
        for (let b = 0; b < 5; b++) {
          const pool = CHAMPION_LIST.filter(c => !taken.has(c.name));
          const n = pool[Math.floor(rand() * pool.length)].name;
          bansBy.push(n); taken.add(n);
        }
        matches.push({
          id: 'SAMPLE-' + String(id++).padStart(3, '0'),
          opponentId: opp.id,
          patch: 'Sample patch',
          side: rand() < 0.5 ? 'Blue' : 'Red',
          result: rand() < 0.52 ? 'W' : 'L',
          picks, bansAgainst, bansBy,
        });
      }
    }
    return matches;
  }

  const SAMPLE_MATCHES = buildSampleMatches();

  return { CHAMPIONS: CHAMPION_LIST, CHAMPION_MAP, SYNERGY_PAIRS, COUNTERS,
           OPPONENTS, SAMPLE_MATCHES, ROLES,
           DATASET_LABEL: 'Sample dataset (illustrative, bundled for demo — not real pro-match data)' };
});
