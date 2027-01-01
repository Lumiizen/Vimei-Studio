import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, mkdtempSync, writeFileSync, rmSync, existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validate,intervals} from '../plugins/vimei-studio/skills/vimei-motion/renderer/plan.mjs';
import {coverage,storyboard} from '../plugins/vimei-studio/skills/vimei-motion/renderer/direction.mjs';

const base=new URL('../plugins/vimei-studio/skills/',import.meta.url);
const example=()=>JSON.parse(readFileSync(new URL('vimei-director/example.json',base),'utf8'));
const old=()=>JSON.parse(readFileSync(new URL('vimei-motion/example.json',base),'utf8'));
test('old plans still validate, while new storyboards require a direction',()=>{
  validate(old());
  assert.throws(()=>storyboard(old()),/direction record/);
  const p=example();
  validate(p);
  const board=storyboard(p);
  assert.match(board,/bold \/ headline/);
  assert.match(board,/motion \/ compare/);
  assert.match(board,/capsule \/ quote/);
});
test('default creative and deep mode require references or a stated research limit',()=>{
  const p=example();
  delete p.direction.mode;
  assert.throws(()=>validate(p),/research/);
  p.direction.researchNote='Offline. User requested local review only.';
  validate(p);
  assert.ok(storyboard(p).includes('Offline.'));
  delete p.direction.researchNote;
  p.direction.mode='director';
  p.direction.references=[{source:'reference.mov'}];
  assert.throws(()=>validate(p),/lesson/);
  p.direction.references[0].lesson='Leave a pause after the question.';
  validate(p);
  assert.ok(storyboard(p).includes('reference.mov'));
  p.direction.mode='other';
  assert.throws(()=>validate(p),/quick/);
});
test('an observation uses raw seconds, not the duration of the edit',()=>{
  const p=example();
  p.source='clip.mp4'; p.sourceDuration=30; p.keep=[[20,24],[1,3]];
  p.direction.moments=[{at:23,note:'The speaker smiles.'}];
  validate(p);
  p.segments=intervals(p);
  assert.deepEqual(coverage(51,126,p.segments),[[651,720],[30,36]]);
  assert.match(storyboard(p),/21.70–24.00 \+ 1.00–1.20/);
  p.direction.moments[0].at=30;
  assert.throws(()=>validate(p),/source seconds/);
});
test('require an intent, keep clean frames clear and avoid editorial double subtitles',()=>{
  const p=example();
  p.scenes[0]={at:0,layout:'clean',zoom:[1,1.04]};
  assert.throws(()=>validate(p),/purpose/);
  p.scenes[0].intent='Hold for a gesture.';
  validate(p);
  p.scenes[0].title='accidental title';
  assert.throws(()=>validate(p),/no graphics/);
  p.scenes[0]={at:0,layout:'headline',style:'editorial',title:'Think',accent:'again',accentAt:.7,translation:'再想一次',intent:'Pause before emphasis.'};
  validate(p);
  p.captions=[{from:.3,to:1.7,text:'duplicate'}];
  assert.throws(()=>validate(p),/caption area/);
  p.captions[0].from=1.7;p.captions[0].to=2.6;
  validate(p);
  p.scenes[0].accentAt=1.65;
  assert.throws(()=>validate(p),/accentAt/);
  delete p.scenes[0].accentAt;
  p.scenes[0].zoom=[1,1.5];
  assert.throws(()=>validate(p),/zoom/);
});
test('storyboard CLI works without a render cache, npm, or media uploads',()=>{
  const cwd=mkdtempSync(path.join(os.tmpdir(),'vimei-board-'));
  try {
    writeFileSync(path.join(cwd,'motion.json'),JSON.stringify(example()));
    const cache=path.join(cwd,'cache');
    const run=spawnSync(process.execPath,[fileURLToPath(new URL('vimei-motion/renderer/run.mjs',base)),'storyboard'],
      {cwd,encoding:'utf8',env:{...process.env,VIMEI_CACHE:cache,PATH:cwd}});
    assert.equal(run.status,0,run.stderr);
    assert.ok(run.stdout.includes('4.20–6.00'));
    assert.equal(existsSync(cache),false);
    assert.equal(existsSync(path.join(cwd,'.vimei-previews')),false);
  } finally { rmSync(cwd,{recursive:true,force:true}); }
});
