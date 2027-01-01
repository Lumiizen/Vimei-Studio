import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {update} from '../plugins/vimei-studio/skills/vimei-cut/scripts/update.mjs';

const day = 86400000;
const stable = v => ({tag_name:'v'+v, draft:false, prerelease:false, body:'Better subtitles'});
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(),'vimei-updates-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const options = {dir, installed:'0.4.1', now:10*day, calls:0,
    lookup:async()=>{options.calls++;return stable('0.10.0');}};
  const run = (action='auto',target)=>update(action,target,options);
  return {options,run,file:join(dir,'updates.json')};
}

test('automatic checks are silent for a day and compare version numbers numerically',async t=>{
  const {options,run,file}=fixture(t);
  assert.deepEqual(await run(),{status:'available',installed:'0.4.1',version:'0.10.0',notes:'Better subtitles'});
  assert.ok(!readFileSync(file,'utf8').includes('subtitles'));
  options.now+=day-1;
  assert.equal((await run()).status,'silent');
  assert.equal(options.calls,1);
  options.now++;
  assert.equal((await run()).status,'available');
  assert.equal(options.calls,2);
});

test('later starts at the decision and does not require a network request',async t=>{
  const {options,run}=fixture(t);
  await run();
  options.now+=500;
  assert.equal((await run('later','0.10.0')).status,'later');
  options.now+=day-1;
  assert.equal((await run()).status,'silent');
  assert.equal(options.calls,1);
  options.now++;
  assert.equal((await run()).status,'available');
});

test('skip applies to one offered release and manual overrides reminders',async t=>{
  const {options,run}=fixture(t);
  await run();
  assert.equal((await run('skip','0.11.0')).status,'stale-choice');
  assert.equal((await run('skip','0.10.0')).status,'skip');
  options.now+=day;
  assert.equal((await run()).status,'silent');
  assert.equal((await run('manual')).status,'available');
  options.lookup=()=>stable('0.11.0');
  options.now+=day;
  assert.equal((await run()).version,'0.11.0');
});

test('no prompts for missing, malformed, unstable, current or older versions',async t=>{
  const {run,options}=fixture(t);
  for(const [release,status] of [
    [null,'no-release'],[stable('0.4.0'),'no-update'],[stable('0.4.1'),'no-update'],
    [stable('1.0.0-beta'),'unavailable'],[stable('1.0.0; invalid'),'unavailable'],
    [{...stable('1.0.0'),draft:true},'unavailable'],[{...stable('1.0.0'),prerelease:true},'unavailable']
  ]){
    options.lookup=()=>release;
    assert.equal((await run('manual')).status,status);
  }
});

test('offline failures back off and a manual check can recover',async t=>{
  const {run,options,file}=fixture(t);
  writeFileSync(file,'{');
  options.lookup=()=>{throw new Error('offline');};
  await assert.rejects(run(),/offline/);
  assert.equal((await run()).status,'silent');
  options.lookup=()=>stable('1.0.0');
  assert.equal((await run('manual')).status,'available');
});

test('two simultaneous starts share one lookup',async t=>{
  const {run,options}=fixture(t);
  const a=run(), b=run();
  assert.equal((await b).status,'silent');
  assert.equal((await a).status,'available');
  assert.equal(options.calls,1);
});
