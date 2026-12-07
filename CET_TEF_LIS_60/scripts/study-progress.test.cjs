'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../assets/study-progress.js'), 'utf8');
function setup(storage = new Map(), blocked = false) {
  const context = {module: {exports: {}}, localStorage: {
    getItem(key) { if (blocked) throw Error('denied'); return storage.get(key) || null; },
    setItem(key, value) { if (blocked) throw Error('quota'); storage.set(key, value); }
  }};
  vm.runInNewContext(source, context);
  return context.module.exports;
}
test('a failed write keeps previous persisted marks and notifies the view', () => {
  const storage = new Map();
  const p = setup(storage);
  p.catalog('fe', 'summary', null, ['s1', 's2']);
  p.mark('fe', 'summary', null, 's1');
  let notifications = 0;
  p.subscribe(() => notifications++);
  storage.set = () => { throw Error('quota'); };
  assert.equal(p.mark('fe', 'summary', null, 's2'), false);
  assert.equal(p.stats('fe', 'summary').count, 1);
  assert.match(p.message(), /não foi guardada/);
  assert.equal(notifications, 1);
  assert.equal(p.mark('fe', 'summary', null, 's1', false), false);
  assert.equal(p.stats('fe', 'summary').count, 1);
});
test('loaded catalogues survive failed registration, external clear and corruption without reloading', () => {
  const storage = new Map();
  const set = storage.set.bind(storage);
  const p = setup(storage);
  storage.set = () => { throw Error('quota'); };
  assert.equal(p.catalog('cf', 'training', 'easy', ['q1', 'q2']), false);
  assert.equal(p.stats('cf', 'training', 'easy').total, 2);
  storage.set = set;
  assert.equal(p.mark('cf', 'training', 'easy', 'q1'), true);
  assert.equal(p.stats('cf', 'training', 'easy').count, 1);
  const key = p.PREFIX + 'cf';
  const saved = JSON.parse(storage.get(key));
  saved.training.easy.catalog = [];
  set(key, JSON.stringify(saved));
  assert.equal(p.mark('cf', 'training', 'easy', 'q2'), true);
  assert.equal(p.stats('cf', 'training', 'easy').count, 2, 'rebuilding preserves recorded done IDs');
  for (const replacement of [null, '{']) {
    if (replacement === null) storage.delete(key); else set(key, replacement);
    assert.equal(p.stats('cf', 'training', 'easy').total, 2);
    assert.equal(p.mark('cf', 'training', 'easy', 'q1'), true);
    assert.equal(setup(storage).stats('cf', 'training', 'easy').count, 1);
  }
  const before = storage.get(key);
  assert.equal(p.mark('cf', 'training', 'easy', 'unknown'), false);
  assert.equal(storage.get(key), before);
  assert.match(p.message(), /não pertence/);
  assert.equal(setup(storage).mark('unloaded', 'summary', null, 's1'), false);
});
test('explicit actions persist, deduplicate and remain isolated by UC and level', () => {
  const storage = new Map();
  const p = setup(storage);
  p.catalog('pevs', 'summary', null, ['energia','saude']);
  p.mark('pevs', 'summary', null, 'energia');
  assert.equal(setup(storage).stats('pevs', 'summary').count, 1);
  p.mark('pevs', 'summary', null, 'energia', false);
  assert.equal(p.stats('pevs', 'summary').count, 0);
  for (const level of ['easy', 'hard']) p.catalog('pevs', 'training', level, [1,2]);
  p.mark('pevs', 'training', 'easy', 1);
  p.mark('pevs', 'training', 'easy', 1);
  assert.equal(setup(storage).stats('pevs', 'training', 'easy').count, 1);
  assert.equal(p.stats('pevs', 'training', 'hard').count, 0);
  assert.equal(p.stats('cf', 'training', 'easy').count, 0);
  assert.equal(p.stats('pevs', 'training', 'easy', [2]).count, 0);
  p.catalog('pevs', 'training', 'easy', [2,3]);
  assert.equal(p.stats('pevs', 'training', 'easy').count, 0);
  assert.equal(p.stats('pevs', 'training', 'easy').total, 2);
});
test('invalid data and unavailable storage recover visibly without reporting a saved action', () => {
  for (const raw of ['{', '{}', '{"version":1,"summary":{"catalog":[],"done":[]},"training":{"easy":{}}}']) {
    const storage = new Map([['cet_study_progress_v1:cf',raw]]);
    const p = setup(storage);
    assert.equal(p.stats('cf', 'summary').total, 0);
    assert.match(p.message(), /ler/);
    assert.equal(p.catalog('cf', 'summary', null, ['s1']), true);
    assert.match(p.message(), /ler/, 'automatic catalogue recovery must leave a visible warning');
    assert.equal(p.mark('cf', 'summary', null, 's1'), true);
    assert.equal(p.stats('cf', 'summary').count, 1);
  }
  const p = setup(new Map(), true);
  assert.equal(p.catalog('cf', 'summary', null, ['s1']), false);
  assert.match(p.message(), /não foi guardada/);
  assert.equal(p.stats('cf', 'summary').count, 0);
});
test('identity derives from native URLs and all native pages load one helper before the engines', () => {
  const p = setup();
  assert.equal(p.identity('./centro_estudo/psiex_resumo.html#s1'), 'psiex');
  assert.equal(p.identity('./centro_estudo/psiex_treino.html'), 'psiex');
  const dir = path.join(__dirname, '../centro_estudo');
  const pages = fs.readdirSync(dir).filter(name => /_(resumo|treino)\.html$/.test(name));
  assert.equal(pages.length, 16);
  for (const name of pages) {
    const html = fs.readFileSync(path.join(dir, name), 'utf8');
    assert.equal((html.match(/src="\.\.\/assets\/study-progress.js"/g) || []).length, 1, name);
    assert.ok(html.indexOf('study-progress.js') < html.indexOf('assets/study.js'), name);
  }
  for (const name of ['build-etica.cjs','build-marketing.cjs','build-comunicacao.cjs']) {
    const generator = fs.readFileSync(path.join(__dirname, name), 'utf8');
    assert.match(generator, /read\([^\n]*psiex_|read\([^\n]*comunicacao/);
  }
});
