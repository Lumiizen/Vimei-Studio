import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import os from 'node:os';
import path from 'node:path';
import {suggest} from '../plugins/vimei-studio/skills/vimei-motion/renderer/cuts.mjs';
import {intervals,validate} from '../plugins/vimei-studio/skills/vimei-motion/renderer/plan.mjs';
const directory=new URL('../plugins/vimei-studio/skills/vimei-motion/',import.meta.url);
const cli=fileURLToPath(new URL('renderer/run.mjs',directory));
const sample=()=>JSON.parse(fs.readFileSync(new URL('example.json',directory)));
test('bilingual sample and a numeric comparison',()=>{
  const p=sample();
  validate(p);
  p.scenes[1]={at:2,layout:'compare',title:'First vs second',items:['A','B'],values:[0,100]};
  validate(p);
  p.scenes[1].values[1]=-1;
  assert.throws(()=>validate(p),/non-negative/);
});
test('scene ordering and minimum reading time',()=>{
  for (const at of [0,.1,-.1,7.95]) {
    const p=sample(); p.scenes[1].at=at;
    assert.throws(()=>validate(p),/at least/);
  }
});
test('out-of-bounds and overlapping captions, missing evidence',()=>{
  const p=sample();
  p.captions[0].to=2.5;assert.throws(()=>validate(p),/overlaps/);
  p.captions[0].to=2; p.captions[2].to=10;assert.throws(()=>validate(p),/overlaps/);
  p.captions[2].to=6; p.captions[1].highlight='unspoken';
  assert.throws(()=>validate(p),/Highlight/);
});
test('refuse unapproved render, unknown assets and stale preview',()=>{
  const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'vimei-test-'));
  const save=(name,p)=>fs.writeFileSync(path.join(cwd,name),JSON.stringify(p));
  const run=(...args)=>spawnSync(process.execPath,[cli,...args],{cwd,encoding:'utf8'});
  try{
    save('motion.json',sample());
    assert.equal(run('check').status,0);
    assert.match(run('render').stderr,/approval/);
    // Reject stale receipts even when resuming a project from the previous plugin.
    for(const history of ['.vimecard-previews','.vimei-previews']){
      fs.mkdirSync(path.join(cwd,history));
      save(history+'/1.json',{id:'v1-0123456789abcdef',key:'replaced'});
      assert.match(run('render','--approved','v1-0123456789abcdef').stderr,/Edit or preview changed/);
    }
    save('.vimecard-previews/2.json',{id:'v2-0123456789abcdef',key:'legacy'});
    assert.match(run('render','--approved','v2-0123456789abcdef').stderr,/approval ID unknown/);
    save('motion.json',{...sample(),source:cli});
    assert.notEqual(run('check').status,0);
    assert.ok(!fs.existsSync(path.join(cwd,'Vimei-Studio-V1.mp4')));
  }finally{fs.rmSync(cwd,{recursive:true,force:true});}
});
test('pace retains word edges, short rests, and silence at the ends',()=>{
  const quiet=[[0,1],[2,2.55],[4,4.9],[7,8.3],[9,10]];
  const lengths=['natural','balanced','fast'].map(p=>suggest(10,quiet,p).length);
  assert.deepEqual(lengths,[2,3,4]);
  const ranges=suggest(9,[[2,3.5]],'balanced');
  assert.deepEqual(ranges,[[0,2.2],[3.3,9]]);
  assert.deepEqual(suggest(5,[[0,5]],'fast'),[[0,5]]);
});
test('reorders takes, preserves frame count and rejects invalid cut plans',()=>{
  const p={source:'clip.mp4',duration:4,sourceDuration:9,keep:[[5,8],[0,1]]};
  assert.deepEqual(intervals(p),[{start:150,length:90,offset:0},{start:0,length:30,offset:90}]);
  assert.throws(()=>intervals({...p,keep:[[1,10]]}),/outside/);
  assert.throws(()=>intervals({...p,duration:5}),/combined length/);
  assert.throws(()=>intervals({...p,keep:[[0,0.02]]}),/too short/);
});
test('three selectable styles and explicit palette constraints',()=>{
  const p=sample();
  p.scenes=[p.scenes[0]];
  for(const style of ['bold','capsule','motion']) validate({...p,style});
  assert.throws(()=>validate({...p,color:'mint'}),/#RRGGBB/);
  assert.throws(()=>validate({...p,style:'retired'}),/bold/);
  assert.throws(()=>validate({...sample(),style:'bold'}),/headline/);
});

test('missing FFmpeg gives a next step and does not block the demo',()=>{
  const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'vimei-setup-'));
  try {
    fs.writeFileSync(path.join(cwd,'clip.mp4'),'fixture');
    fs.writeFileSync(path.join(cwd,'motion.json'),JSON.stringify(sample()));
    const run=(...args)=>spawnSync(process.execPath,[cli,...args],{
      cwd,encoding:'utf8',env:{...process.env,PATH:cwd}
    });
    const result=run('cuts','--source','clip.mp4');
    assert.notEqual(result.status,0);
    assert.match(result.stderr,/缺少 ffprobe/);
    assert.match(result.stderr,/Install FFmpeg/);
    assert.ok(!fs.existsSync(path.join(cwd,'cuts.json')));
    assert.equal(run('check').status,0);
  } finally {
    fs.rmSync(cwd,{recursive:true,force:true});
  }
});
