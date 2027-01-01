// Notification only. Never execute release notes or change the installed plugin here.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const endpoint = 'https://api.github.com/repositories/1520204080/releases/latest';
const day = 24 * 60 * 60 * 1000;
const version = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const manifest = JSON.parse(fs.readFileSync(new URL('../../../plugin.json', import.meta.url)));
const current = manifest.version;

function valid(v) {
  return typeof v === 'string' && version.test(v) && v.split('.').every(n => Number.isSafeInteger(Number(n)));
}

function newer(a, b) {
  const left = a.split('.').map(Number), right = b.split('.').map(Number);
  const index = left.findIndex((n, i) => n !== right[i]);
  return index >= 0 && left[index] > right[index];
}

async function latest() {
  const response = await fetch(endpoint, {
    headers: {'Accept': 'application/vnd.github+json', 'User-Agent': 'Vimei-Studio'},
    signal: AbortSignal.timeout(2500), redirect: 'error'
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Release lookup failed');
  return response.json();
}

function read(file) {
  try {
    const state = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (state && typeof state === 'object' && !Array.isArray(state)) return state;
  } catch { /* Missing or malformed preferences can be rebuilt. */ }
  return {};
}

export async function update(action, target, {
  dir = path.join(process.env.CODEX_HOME || path.join(os.homedir(), '.codex'), 'vimei-studio'),
  now = Date.now(), lookup = latest, installed = current
} = {}) {
  const quiet = {status:'silent'};
  if (!['auto','manual','later','skip'].includes(action) || !valid(installed)) throw new Error('Invalid request');
  fs.mkdirSync(dir, {recursive:true, mode:0o700});
  const file = path.join(dir, 'updates.json');
  const lock = file + '.lock';
  try {
    fs.mkdirSync(lock);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    if (Date.now() - fs.statSync(lock).mtimeMs < 60000)
      return action === 'auto' ? quiet : {status:'busy'};
    fs.rmdirSync(lock);
    fs.mkdirSync(lock);
  }
  try {
    const state = read(file);
    const save = () => {
      const temp = file + '.' + process.pid;
      fs.writeFileSync(temp, JSON.stringify(state), {mode:0o600,flag:'wx'});
      fs.renameSync(temp, file);
    };
    if (action === 'later' || action === 'skip') {
      if (!valid(target) || target !== state.offered || !newer(target,installed))
        return {status:'stale-choice'};
      if (action === 'skip') state.skipped = target;
      else {
        state.later = now;
        if (state.skipped === target) delete state.skipped;
      }
      delete state.offered;
      save();
      return {status:action,version:target};
    }
    const recent = t => Number.isFinite(t) && now >= t && now - t < day;
    if (action === 'auto' && (recent(state.checked) || recent(state.later))) return quiet;
    state.checked = now; // Back off on timeouts and rate limits as well.
    save();
    const release = await lookup();
    if (release === null) return {status:'no-release',installed};
    const tag = release.tag_name;
    const next = typeof tag === 'string' && tag.startsWith('v') && tag.slice(1);
    if (release.draft !== false || release.prerelease !== false || !valid(next))
      return {status:'unavailable',installed};
    if (!newer(next,installed)) return {status:'no-update',installed};
    if (action === 'auto' && state.skipped === next) return quiet;
    state.offered = next;
    save();
    const notes = typeof release.body === 'string' ? release.body.slice(0,1200) : '';
    return {status:'available', installed, version:next, notes};
  } finally {
    fs.rmdirSync(lock);
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , action = 'auto', target] = process.argv;
  const result = await update(action, target).catch(() => ({status:'unavailable',installed:current}));
  if (action !== 'auto' || result.status === 'available') console.log(JSON.stringify(result));
}
