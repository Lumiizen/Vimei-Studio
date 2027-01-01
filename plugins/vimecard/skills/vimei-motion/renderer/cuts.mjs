import {spawnSync} from 'node:child_process';
import {realpathSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {check,fps,frame} from './plan.mjs';

// Seconds. Only remove the middle of a sustained gap, leaving both word edges intact.
const rules = {natural:[1.1,.34],balanced:[.68,.20],fast:[.43,.13]};
export function suggest(duration,quiet,pace) {
  check(Object.hasOwn(rules,pace),'Use natural, balanced or fast.');
  const [threshold,pad] = rules[pace];
  let start=0;
  const keep=[];
  for (const [a,b] of quiet) {
    if (b-a<threshold || a-start<.36 || duration-b<.36) continue;
    const left=frame(a+pad),right=frame(b-pad);
    if (left>=right) continue;
    keep.push([start,left/fps]);
    start=right/fps;
  }
  keep.push([start,duration]);
  return keep;
}
function command(tool,args) {
  const r=spawnSync(tool,args,{encoding:'utf8',maxBuffer:8*1024*1024});
  if (r.error?.code==='ENOENT') {
    throw Error('缺少 '+tool+'，暂时无法自动检测停顿。安装包含 ffmpeg 和 ffprobe 的 FFmpeg 后重新启动 Codex，或按已核实的时间码剪辑。'+
      '\nAutomatic pause detection needs '+tool+'. Install FFmpeg with ffmpeg and ffprobe on PATH, then restart Codex, or use verified timestamps. The demo still works.');
  }
  check(r.status===0,r.error?.message || r.stderr?.slice(-350) || tool+' failed.');
  return r;
}
export function analyze(source,pace='balanced',dest='cuts.json') {
  check(source && !path.isAbsolute(source),'Use --source with a project-relative file.');
  const file=realpathSync(source);
  check(file.startsWith(realpathSync('.')+path.sep),'Use a project-local source.');
  const info=JSON.parse(command('ffprobe',['-v','error','-show_entries','stream=codec_type,duration:format=duration','-of','json',file]).stdout);
  const video=info.streams.find(s=>s.codec_type==='video');
  const duration=Number(video?.duration ?? info.format.duration);
  check(video && duration>=1 && duration<=600,'Provide a clip of 1–600 seconds.');
  const hasAudio=info.streams.some(s=>s.codec_type==='audio');
  const quiet=[];
  if (hasAudio) {
    const text=command('ffmpeg',['-hide_banner','-nostats','-i',file,'-vn','-map','0:a:0',
      '-af','silencedetect=noise=-38dB:d=0.4','-f','null','-']).stderr;
    let a;
    for(const m of text.matchAll(/silence_(start|end):\s*(-?[\d.]+)/g)) {
      if (m[1]==='start') a=Math.max(0,Number(m[2]));
      else if (a!==undefined) { quiet.push([a,Math.min(duration,Number(m[2]))]); a=undefined; }
    }
  }
  const keep=suggest(duration,quiet,pace);
  const draft={source,pace,sourceDuration:duration,keep,duration:keep.reduce((n,[a,b])=>n+frame(b)-frame(a),0)/fps};
  writeFileSync(dest,JSON.stringify(draft,null,2),{flag:'wx'});
  console.log(hasAudio?'Review pauses and retakes before editing.':'No audio. Kept the whole clip.',dest,keep.length,'ranges');
}
