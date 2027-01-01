import {validateDirection,validateScene} from './direction.mjs';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export function check(ok, message) {
  if (!ok) throw Error(message);
}
export const fps = 30;
export const frame = seconds => Math.round(seconds * fps);
const str = (value, max = 60) => typeof value === 'string' && !!value.trim() && value.length <= max;
export const sha = data => createHash('sha256').update(data).digest('hex');

export function intervals(p) {
  if (p.keep===undefined) return null;
  check(p.source && Number.isFinite(p.sourceDuration) && p.sourceDuration>0 &&
    Array.isArray(p.keep) && p.keep.length, 'Cuts require a source, sourceDuration and nonempty keep.');
  let offset=0;
  const segments=p.keep.map(range=>{
    check(Array.isArray(range) && range.length===2 && range.every(Number.isFinite) &&
      range[0]>=0 && range[1]<=p.sourceDuration, 'Cut outside the source.');
    const start=frame(range[0]), length=frame(range[1])-start;
    check(length>=3,'Cut is too short.');
    const segment={start,length,offset};
    offset+=length;
    return segment;
  });
  check(offset===frame(p.duration),'Set duration to the combined length of the kept ranges ('+offset/fps+'s).');
  return segments;
}

export function validate(p) {
  check(['bold','capsule','motion','editorial'].includes(p.style??'motion'),'Use bold, capsule, motion or editorial.');
  check(['natural','balanced','fast'].includes(p.pace??'balanced'),'Unknown pace.');
  intervals(p);
  check(p && Number.isFinite(p.duration) && p.duration >= 1 && p.duration <= 600, 'Set duration in seconds (1–600).');
  check(/^#[0-9a-f]{6}$/i.test(p.color), 'color must be #RRGGBB');
  check(Array.isArray(p.scenes) && p.scenes[0]?.at === 0, 'Start the first scene at 0.');
  p.scenes.forEach((s, i) => {
    const next = p.scenes[i+1]?.at ?? p.duration;
    check(Number.isFinite(s.at) && frame(next)-frame(s.at) >= 24, 'Scene '+i+' must last at least 0.8s in increasing order.');
    validateScene(p,s,i,next);
    if (s.layout==='clean') return;
    check(['headline','steps','compare','quote'].includes(s.layout), 'Unknown layout at scene '+i);
    check(str(s.title, 52), 'Shorten title at scene '+i);
    for (const field of ['kicker','accent']) if (s[field] !== undefined)
      check(str(s[field], 35), 'Invalid '+field+' at scene '+i);
    if (s.layout === 'steps' || s.layout === 'compare') {
      const n = s.layout === 'steps' ? 3 : 2;
      check(Array.isArray(s.items) && s.items.length === n && s.items.every(x=>str(x,22)), 'Need '+n+' short labels at scene '+i);
      if (s.icons !== undefined) check(s.layout==='steps' && Array.isArray(s.icons) && s.icons.length===3 && s.icons.every(x=>['flower','bean','citrus','number'].includes(x)), 'Choose three supported icons.');
      if (s.values !== undefined) check(s.layout === 'compare' && Array.isArray(s.values) &&
        s.values.length === 2 && s.values.every(v=>Number.isFinite(v) && v>=0), 'Use two non-negative comparison values.');
    }
  });
  check(Array.isArray(p.captions), 'captions must be an array.');
  let end = 0;
  for (const c of p.captions) {
    check(Number.isFinite(c.from) && Number.isFinite(c.to) && c.from >= end && frame(c.to) > frame(c.from)
      && frame(c.to) <= frame(p.duration) && str(c.text,70), 'Caption timing or text is invalid. Avoid overlaps.');
    if (c.translation !== undefined) check(str(c.translation,85), 'Shorten translation.');
    if (c.highlight !== undefined) check(str(c.highlight) && c.text.includes(c.highlight), 'Highlight must occur in the caption.');
    end = c.to;
  }
  if (p.direction!==undefined) validateDirection(p);
  return p;
}

// Serve only the selected local files to the render tab. No project directory mount.
export function project() {
  const root = fs.realpathSync('.');
  const files = [];
  const hash = createHash('sha256');
  const local = name => {
    check(str(name,1024) && !path.isAbsolute(name), 'Use project-relative media paths.');
    const abs = fs.realpathSync(path.resolve(root,name));
    check(abs.startsWith(root+path.sep) && fs.statSync(abs).isFile(), 'Use files within the current project.');
    return abs;
  };
  const json = name => JSON.parse(fs.readFileSync(local(name),'utf8'));
  const add = (name, id) => {
    const src = local(name);
    const {size,mtimeMs} = fs.statSync(src);
    hash.update(JSON.stringify([name,id,size,mtimeMs]));
    files.push({src,id});
    return id;
  };
  const raw = json('motion.json');
  const p = {color:'#159B82',captions:[],style:'motion',pace:'balanced',...raw};
  validate(p);
  p.segments=intervals(p);
  for (const key of ['source','audio']) {
    if (p[key] === undefined) continue;
    const ext = path.extname(p[key]).toLowerCase();
    check((key==='source'?['.mp4','.webm','.mov']:['.wav','.mp3','.m4a']).includes(ext), 'Unsupported '+key+' file extension');
    p[key]=add(p[key],key+ext);
  }
  if (p.foreground) {
    check(p.source && str(p.foreground,256),'Foreground requires a source and a project folder.');
    const manifest=json(p.foreground+'/frames.json');
    check(manifest.source===raw.source && manifest.size===fs.statSync(local(raw.source)).size &&
      manifest.mtime===Math.floor(fs.statSync(local(raw.source)).mtimeMs) &&
      manifest.frames>=frame(p.sourceDuration??p.duration),'Foreground is stale. Rebuild the cutout.');
    for(let i=0;i<manifest.frames;i++){
      const name=String(i).padStart(5,'0')+'.png';
      add(p.foreground+'/'+name,'matte/'+name);
    }
    p.foreground=true;
  }
  hash.update(JSON.stringify(p));
  return {p,files,key:hash.digest('hex')};
}
