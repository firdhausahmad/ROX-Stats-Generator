import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { ROOT, listScripts, makeRelease, RELEASE } from '../scripts/build.mjs';

const index = await readFile(resolve(ROOT, 'index.html'), 'utf8');
const files = listScripts(index);
const segments = await Promise.all(files.map(f => readFile(resolve(ROOT, f), 'utf8')));
const release = await makeRelease();
const bundled = release.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];

// Small DOM shim specifically for deterministic model/render regression checks.
// This validates the script behavior but is not an actual visual browser test.
function boot(offline = false, cached = {}) {
  const elements = new Map(), cache = new Map(Object.entries(cached)), eventHandlers = {};
  const el = id => {
    if (!elements.has(id)) elements.set(id, {
      value: '', textContent: '', innerHTML: '', events: {},
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener(name, handler) { this.events[name] = handler; }
    });
    return elements.get(id);
  };
  const context = vm.createContext({
    console, setTimeout: () => 0, clearTimeout() {},
    document: {
      getElementById: el,
      querySelectorAll() { return []; },
      addEventListener(name, handler) { eventHandlers[name] = handler; }
    },
    localStorage: {
      getItem: key => cache.get(key) ?? null,
      setItem: (key, value) => cache.set(key, value)
    }
  });
  if (offline) vm.runInContext(bundled, context, { filename: RELEASE });
  else segments.forEach((source, i) => vm.runInContext(source, context, { filename: files[i] }));
  return { run: expression => vm.runInContext(expression, context), el, eventHandlers, cache };
}

for (const offline of [false, true]) {
  const mode = offline ? 'offline' : 'modular';
  test(mode + ': Base Level proportional stats and equipment', () => {
    const {run} = boot(offline);
    assert.equal(run('state.level'),60);
    assert.equal(run('tier("up")'),2);
    run('changeLevel(105)');
    assert.equal(run('stat(2)'),Math.round(2288273*105/160));
    assert.equal(run('upgradeLevels()[0]'),210);
    assert.equal(run('tier("up")'),5);
    assert.equal(run('sources("div",8)'),294*105/160);
    assert.equal(run('sources("comp",1)'),187.2*105/160);
    assert.equal(run('sources("pet",2)'),89.34*105/160);
    run('changeLevel(160)');
    assert.equal(run('stat(2)'),2288273);
    assert.equal(run('stat(7)'),1846.34);
    assert.equal(run('tier("up")'),10);
  });
  test(mode + ': Awakening IV-to-V 79-level gap and tier application', () => {
    const {run} = boot(offline);
    run('LATEST_UPGRADE.forEach((v,i)=>set("u"+i,v))');
    assert.equal(run('tier("up")'),4);
    assert.equal(run('plan("up",5).total'),79);
    run('state.targetTier=5;applyTier()');
    assert.equal(run('tier("up")'),5);
    assert.equal(run('plan("up",5).total'),0);
    run('changeLevel(160);state.estimated=false');
    assert.equal(run('tier("up")'),5);
    assert.equal(run('tier("ref")'),10);
  });
  test(mode + ': same build deltas for Divinity, card and enchantment edits', () => {
    const {run} = boot(offline);
    run('changeLevel(160);set("div8",300)');
    assert.equal(run('stat(7)'),1852.34);
    run('state.cards[5][0]=0');
    assert.equal(run('stat(10)'),434.5);
    run('setEnchantLevel(0,0,10)');
    assert.equal(run('enchantValue(0,0)'),132);
    assert.equal(run('stat(7)'),1786.34);
    run('changeLevel(105)');
    assert.equal(run('Object.keys(state.over).length'),0);
  });
  test(mode + ': all 9 tabs and event handlers render', () => {
    const {run,el,eventHandlers} = boot(offline);
    for (const tab of ['summary','stats','equip','div','awake','comp','pet','compare','history']) {
      eventHandlers.click({target:{closest:()=>({dataset:{tab}})}});
      assert.match(el('content').innerHTML,/<section/);
      assert.equal(run('state.tab'),tab);
    }
    el('levelInput').events.change({target:{value:105}});
    assert.equal(run('state.level'),105);
    assert.match(el('ratioLabel').textContent,/65.625%/);
    assert.ok(run('buildSummary()').includes('AWAKENING'));
  });
  test(mode + ': save / restore and compatibility with V8 JSON', () => {
    const {run,el,eventHandlers,cache} = boot(offline);
    run('changeLevel(105);state.name="Test build"');
    el('saveBtn').events.click();
    assert.equal(run('history.length'),1);
    assert.equal(run('history[0].build.version'),8);
    run('changeLevel(22)');
    eventHandlers.click({target:{closest:()=>({dataset:{action:'restore',index:'0'}})}});
    assert.equal(run('state.level'),105);
    assert.equal(run('state.name'),'Test build');
    const reopened = boot(offline,Object.fromEntries(cache));
    assert.equal(reopened.run('state.level'),105);
    assert.equal(reopened.run('history.length'),1);
    assert.throws(()=>run('sanitize({version:999})'),/V8 ROX build/);
  });
}
test('offline build contains no external style or script references',()=>{
  assert.equal(files.length,19);
  assert.doesNotMatch(release,/<script\b[^>]*\bsrc\s*=|<link\b[^>]*\brel=["']stylesheet["']/i);
  assert.match(release,/<style>/);
  assert.match(release,/<script>/);
});
test('modular and offline values match at all Level 1–160 targets',()=>{
  const a=boot(false),b=boot(true);
  for(let l=1;l<=160;l++){
    const expression='state.level='+l+'; JSON.stringify({stats:GROUPS.stats.map((_,i)=>stat(i)),div:GROUPS.div.map((_,i)=>sources("div",i)),pet:GROUPS.pet.map((_,i)=>sources("pet",i)),comp:GROUPS.comp.map((_,i)=>sources("comp",i)),up:upgradeLevels(),r:refLevels(),e:enchantTotals(),tier:["up","ref","en"].map(tier)})';
    assert.equal(a.run(expression),b.run(expression),'Base Level '+l);
  }
});
for (const offline of [false,true]) {
  test((offline?'offline':'modular')+': character sheet grouping, navigation and editing',()=>{
    const {run,el,eventHandlers}=boot(offline);
    const click=(action,value)=>eventHandlers.click({target:{closest:()=>({dataset:{action,value}})}});
    run('go("stats");changeLevel(160)');
    const content=()=>el('content').innerHTML;
    assert.match(content(),/Base Stats/);
    assert.match(content(),/Physical attributes/);
    assert.match(content(),/2,288,273/);
    assert.match(content(),/Equipment/);
    assert.doesNotMatch(content(),/data-key="stats2"/);
    click('sheet-edit');
    assert.match(content(),/data-key="stats2"/);
    eventHandlers.change({target:{dataset:{key:'stats2'},value:'2000000'}});
    assert.equal(run('stat(2)'),2000000);
    assert.match(content(),/2,000,000/);
    click('sheet-tab','details');
    assert.match(content(),/Advanced Stats/);
    assert.match(content(),/Elemental Enhancement/);
    assert.match(content(),/Size Counter/);
    assert.match(content(),/data-key="stats10"/);
    eventHandlers.change({target:{dataset:{key:'stats10'},value:'500'}});
    assert.equal(run('stat(10)'),500);
    click('sheet-edit');
    assert.doesNotMatch(content(),/data-key="stats10"/);
    assert.match(content(),/500.00%/);
    click('sheet-tab','all');
    assert.equal((content().match(/data-key="stats\d+"/g)||[]).length,14);
    assert.equal(run('JSON.stringify(Object.values(SHEET_GROUPS).flat().flatMap(g=>g[1]).sort((a,b)=>a-b))'),JSON.stringify(Array.from({length:14},(_,i)=>i)));
    click('sheet-tab','base');
    click('goto','equip');
    assert.equal(run('state.tab'),'equip');
  });
}
