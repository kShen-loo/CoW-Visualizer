// Fetches every Conquerors of Wraeclast league and folds changes into data/<id>.json.
// Each castle keeps its holders ("tenures": captured time, faction, account) and its
// commanders/strength samples, added only when they change. Run: node collect.js
const fs = require('fs');
const path = require('path');

const LEAGUES = [
  ['sc', 'Conquerors of Wraeclast'],
  ['hc', 'HC Conquerors of Wraeclast'],
  ['ssf', 'SSF Conquerors of Wraeclast'],
  ['hcssf', 'HC SSF Conquerors of Wraeclast'],
];
const DIR = path.join(__dirname, 'data');
const min = iso => Math.floor(Date.parse(iso) / 60000);

function merge(file, json, league) {
  const d = file || { league, updated: null, first: null, last: null, factions: [], accounts: [], castles: {}, tenures: {}, samples: {} };
  if (d.updated === json.meta.last_update) return null; // nothing new since last run
  const t = min(json.meta.last_update);
  const idx = (list, v) => { let i = list.indexOf(v); if (i < 0) i = list.push(v) - 1; return i; };
  for (const c of json.data) {
    const k = String(c.index);
    d.castles[k] = [c.block_x, c.block_y, c.adjacent_castle_indices];
    if (c.captured) {
      const tn = (d.tenures[k] ??= []), at = min(c.captured), rec = [at, idx(d.factions, c.faction), idx(d.accounts, c.account)];
      if (!tn.some(r => r[0] === at)) { tn.push(rec); tn.sort((a, b) => a[0] - b[0]); }
    }
    const sm = (d.samples[k] ??= []), last = sm[sm.length - 1], str = Math.round(c.relative_strength * 1000);
    if (!last || last[1] !== c.commanders || last[2] !== str) sm.push([t, c.commanders, str]);
  }
  d.first ??= t;
  d.last = t;
  d.updated = json.meta.last_update;
  return d;
}

async function main() {
  fs.mkdirSync(DIR, { recursive: true });
  let failed = 0;
  for (const [id, league] of LEAGUES) {
    const out = path.join(DIR, id + '.json');
    try {
      const res = await fetch('https://web.poecdn.com/api/endgame-castles/' + encodeURIComponent(league), { headers: { 'User-Agent': 'cow-war-replay/1.0' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = await res.json();
      if (!Array.isArray(json.data) || !json.meta?.last_update) throw new Error('unexpected shape');
      const old = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : null;
      const d = merge(old, json, league);
      if (!d) { console.log(id, 'unchanged'); continue; }
      fs.writeFileSync(out + '.tmp', JSON.stringify(d));
      fs.renameSync(out + '.tmp', out); // never leave a half-written file over good data
      console.log(id, 'castles', json.data.length, 'updated', d.updated);
    } catch (e) {
      failed++;
      console.error(id, 'skipped:', e.message);
    }
  }
  if (failed === LEAGUES.length) process.exit(1);
}

if (require.main === module) main();
module.exports = { merge };
