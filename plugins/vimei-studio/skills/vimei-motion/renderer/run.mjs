import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {parseArgs} from 'node:util';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {storyboard} from './direction.mjs';
import {analyze} from './cuts.mjs';
import {check,project,sha,frame} from './plan.mjs';

const src = path.dirname(fileURLToPath(import.meta.url));
const files = ['entry.jsx','direction.mjs','cuts.mjs','render.mjs','plan.mjs','run.mjs','package.json','package-lock.json'];
const rev = sha(Buffer.concat(files.map(f=>fs.readFileSync(path.join(src,f)))));
function runtime() {
  const base = path.resolve(process.env.VIMEI_CACHE || process.env.VIMECARD_CACHE || path.join(os.homedir(),'.cache','vimei-studio'));
  const dest = path.join(base,'motion-'+rev.slice(0,16)+'-'+process.platform+'-'+process.arch);
  if (fs.existsSync(path.join(dest,'.installed'))) return dest;
  fs.mkdirSync(base,{recursive:true,mode:0o700});
  const temp = fs.mkdtempSync(path.join(base,'install-'));
  try {
    for (const f of files) fs.copyFileSync(path.join(src,f),path.join(temp,f));
    const proc = spawnSync('npm',['ci','--ignore-scripts','--no-audit','--no-fund'],{
      cwd:temp,stdio:'inherit',shell:process.platform==='win32'
    });
    check(proc.status === 0,'npm ci failed. Check Node 22+, npm and network access.');
    fs.writeFileSync(path.join(temp,'.installed'),rev);
    try { fs.renameSync(temp,dest); } catch(error) {
      if (!fs.existsSync(path.join(dest,'.installed'))) throw error;
    }
  } finally { fs.rmSync(temp,{recursive:true,force:true}); }
  return dest;
}
async function main() {
  const {values:v,positionals:[action,...extra]} = parseArgs({allowPositionals:true,options:{
    seconds:{type:'string'},start:{type:'string'},out:{type:'string'},approved:{type:'string'},
    source:{type:'string'},pace:{type:'string'}}});
  check(!extra.length && ['cuts','check','storyboard','preview','render'].includes(action),'Use cuts, check, storyboard, preview or render.');
  check(Number(process.versions.node.split('.')[0])>=22,'Node 22 or later required.');
  if (action==='cuts') return analyze(v.source,v.pace,v.out);
  const {p,files:media,key} = project();
  const digest = sha(key+rev);
  const preview = action==='preview';
  const seconds = Number(v.seconds??6);
  const start = frame(Number(v.start??0));
  check(Number.isInteger(seconds)&&seconds>=5&&seconds<=10,'Choose 5–10 preview seconds.');
  check((preview || (v.start===undefined && v.seconds===undefined)) && Number.isInteger(start) &&
    start>=0 && start<frame(p.duration),'Choose a preview start inside the edit. Export covers the full timeline.');
  const frames = Math.min(frame(p.duration)-start, preview?frame(seconds):Infinity);
  if (action==='storyboard') return console.log(storyboard(p));
  if (action==='check') return console.log('Valid plan',p.style,p.scenes.length,'scenes',frames,'frames');
  const history = !fs.existsSync('.vimei-previews') && fs.existsSync('.vimecard-previews')
    ? '.vimecard-previews' : '.vimei-previews';
  let version=1;
  while (fs.existsSync(path.join(history,version+'.json'))||fs.existsSync('preview-'+version+'.mp4')) version++;
  if (!preview) {
    check(v.approved,'Preview and obtain approval before exporting.');
    const requested=/^v([1-9][0-9]*)-[a-f0-9]{16}$/.exec(v.approved);
    const receipt=requested && path.join(history,requested[1]+'.json');
    check(receipt && fs.existsSync(receipt),'Preview changed or approval ID unknown.');
    const prior=JSON.parse(fs.readFileSync(receipt,'utf8'));
    check(prior.key===digest && prior.id===v.approved && fs.existsSync(prior.file) &&
      sha(fs.readFileSync(prior.file)).slice(0,16)===prior.id.split('-')[1],'Edit or preview changed. Preview again.');
  }
  const out = path.resolve(v.out || (preview?'preview-'+version+'.mp4':'Vimei-Studio-V1.mp4'));
  check(out.endsWith('.mp4') && !fs.existsSync(out),'Choose a new MP4 output filename.');
  const rt = runtime();
  // Remotion locates its headless browser relative to the current directory.
  // Keep one download across projects, outside both media and installed plugins.
  const projectDir=process.cwd();
  try {
    process.chdir(path.dirname(rt));
    const render = await import(pathToFileURL(path.join(rt,'render.mjs')));
    await render.produce({rt,p,media,frames,start,out});
  } finally { process.chdir(projectDir); }
  if (preview) {
    const id = 'v'+version+'-'+sha(fs.readFileSync(out)).slice(0,16);
    fs.mkdirSync(history,{recursive:true});
    const plan=JSON.parse(fs.readFileSync('motion.json','utf8'));
    check(sha(project().key+rev)===digest,'Project changed while rendering. Preview again.');
    fs.writeFileSync(path.join(history,version+'.json'),JSON.stringify({id,key:digest,file:path.relative('.',out),start,frames,plan},null,2),{flag:'wx'});
    if (p.direction) fs.writeFileSync(path.join(history,version+'-storyboard.txt'),storyboard(p)+'\n',{flag:'wx'});
    console.log('Preview ID',id);
  }
  console.log(out,frames,'frames');
}
main().catch(err=>{console.error(err.message);process.exitCode=1;});
