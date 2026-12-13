const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const mount = '/CET_TEF_LIS_60';
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const requested = decodeURIComponent(url.pathname.slice(mount.length));
  const name = !requested || requested === '/' ? '/index.html' : requested;
  const file = path.resolve(root, '.' + name);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404); res.end(); return;
  }
  res.setHeader('Content-Type', ({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.pdf':'application/pdf','.csv':'text/csv; charset=utf-8'})[path.extname(file)] || 'application/octet-stream');
  res.end(fs.readFileSync(file));
});
(async () => {
  let browser, checks = 0;
  const check = (v, label) => { assert.ok(v, label); checks++; };
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}${mount}`;
  try {
    browser = await chromium.launch({ headless: true, executablePath: process.env.BROWSER_PATH || undefined,
      args: ['--host-resolver-rules=MAP www.grupo-academy.pt ~NOTFOUND'] });
    const context = await browser.newContext({ viewport: {width:390,height:844} });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(base + '/index.html#curso', {waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => ucRegistryReady);
    check(await page.locator('#uc-items-list > li').count() === 27, 'all course UCs');
    await page.locator('#course-assessment-theoretical').click();
    check(await page.locator('#uc-items-list > li').count() === 17, '17 theoretical UCs');
    check(await page.locator('#course-assessment-theoretical').getAttribute('aria-pressed') === 'true', 'accessible selection');
    await page.locator('#course-assessment-practical').click();
    check(await page.locator('#uc-items-list > li').count() === 10, '10 practical UCs');
    await page.evaluate(() => { searchQuery = 'Coaching'; renderUcStatus(); });
    check(!(await page.locator('#uc-items-list').innerText()).includes('Coaching'), 'assessment and search combine');
    await page.locator('#course-assessment-theoretical').click();
    check(await page.locator('#uc-items-list > li').count() === 1, 'theoretical search');
    await page.evaluate(() => { searchQuery = ''; simulatedDateISO = '2026-10-08'; toggleUcList('completed'); });
    check(await page.locator('#uc-items-list > li').count() === 1, 'status and assessment combine');
    await page.locator('#course-assessment-practical').click();
    check((await page.locator('#uc-items-list').innerText()).includes('Nenhuma UC'), 'empty combined filter');
    check(await page.locator('#missing-async-count').innerText() === '12', '12 missing asynchronous links');
    check(await page.locator('#missing-async-list > li').count() === 12, 'missing list');
    await page.evaluate(() => { hideUcList(); setCourseAssessmentFilter('all'); });
    for (const width of [320,390,1280]) {
      await page.setViewportSize({width,height:844});
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'course width ' + width);
    }
    await page.locator('a[href="./ranking-estagio.html"]').click();
    await page.waitForSelector('table');
    check(await page.locator('table').nth(0).locator('tbody tr').count() === 28, '28 comparable students');
    check(await page.locator('table').nth(1).locator('tbody tr').count() === 21, '21 incomplete students');
    check((await page.locator('table').first().locator('tbody tr').first().innerText()).includes('19,500'), 'top average');
    check((await page.locator('table').first().locator('tbody tr').nth(3).locator('td').first().innerText()) === '4', 'tie first student');
    check((await page.locator('table').first().locator('tbody tr').nth(4).locator('td').first().innerText()) === '4', 'tie second student');
    for (const width of [320,390,1280]) {
      await page.setViewportSize({width,height:844});
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'ranking width ' + width);
    }
    for (const link of await page.locator('main a[href^="./data/"]').evaluateAll(links => links.map(a => a.href))) {
      const response = await context.request.get(link);
      check(response.ok(), 'ranking source/download available');
    }
    console.log(`${checks} verificações de interface aprovadas; a verificar offline`);
    await page.goto(base + '/index.html#curso', {waitUntil:'domcontentloaded'});
    await page.evaluate(() => navigator.serviceWorker.register('./sw.js'));
    const waitForAsync = async predicate => {
      const deadline = Date.now() + 30000;
      while (!await page.evaluate(predicate)) {
        assert.ok(Date.now() < deadline, 'Prazo de instalação/cache offline');
        await page.waitForTimeout(100);
      }
    };
    await waitForAsync(async () => {
      const cache = await caches.open('cet-tef-v35');
      return Boolean(await cache.match('./ranking-estagio.html')) && Boolean(await cache.match('./data/ranking-estagio.csv')) && Boolean(await cache.match('./data/documentos/programa-formacao-2026-2027.pdf'));
    });
    await waitForAsync(async () => (await navigator.serviceWorker.getRegistration())?.active?.state === 'activated');
    await context.setOffline(true);
    await page.goto(base + '/ranking-estagio.html', {waitUntil:'domcontentloaded'});
    check(await page.locator('table').count() === 2, 'offline ranking');
    await page.goto(base + '/index.html#curso', {waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => ucRegistryReady);
    await page.locator('#course-assessment-practical').click();
    check(await page.locator('#uc-items-list > li').count() === 10, 'offline course filter');
    check(errors.length === 0, 'no JavaScript errors: ' + errors.join('; '));
    console.log(`${checks} verificações de Curso/ranking aprovadas`);
    await context.close();
  } finally { await browser?.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
