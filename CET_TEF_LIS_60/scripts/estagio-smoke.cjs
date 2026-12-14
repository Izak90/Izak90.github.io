/* Optional: PLAYWRIGHT_MODULE=<path> node scripts/estagio-smoke.cjs.
   Serve the repository at http://localhost:8765 before running. */
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async () => {
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {});
    try {
        const context = await browser.newContext({viewport:{width:390,height:844}});
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        const url = 'http://localhost:8765/CET_TEF_LIS_60/index.html#estagio';
        await page.goto(url);
        await page.waitForFunction(() => document.getElementById('estagio-count').textContent.includes('1467 de 1467'));
        assert.equal(await page.locator('#tab-content-estagio').isVisible(),true);
        assert.equal(await page.locator('#estagio-regras').getAttribute('open'),null);
        assert.equal(await page.locator('.estagio-card').count(),40);
        assert.ok(await page.evaluate(()=>document.querySelector('.estagio-card').getBoundingClientRect().top < document.querySelector('nav.fixed').getBoundingClientRect().top),'primeira entidade visível no ecrã inicial');
        await page.locator('#estagio-filters > summary').click();
        await page.locator('#estagio-more').click();
        assert.equal(await page.locator('.estagio-card').count(),80);
        await page.locator('#estagio-distritos').evaluate(e => e.parentElement.open=true);
        await page.locator('input[name=distritos][value=Lisboa]').check();
        await page.locator('input[name=distritos][value="Setúbal"]').check();
        assert.match(await page.locator('#estagio-count').innerText(),/^439 de 1467/);
        await page.locator('#estagio-localidades').evaluate(e => e.parentElement.open=true);
        await page.locator('input[name=localidades][value=Lisboa]').check();
        await page.locator('input[name=localidades][value=Almada]').check();
        const count = await page.locator('.estagio-card').count(); assert.ok(count>0);
        await page.locator('#estagio-vagas').selectOption('5');
        assert.ok(await page.locator('.estagio-card').count()>0);
        await page.locator('[data-favorite]').first().click();
        await page.locator('#estagio-favoritos').check();
        assert.equal(await page.locator('.estagio-card').count(),1);
        await page.reload();
        await page.waitForFunction(() => document.getElementById('estagio-count').textContent.includes('1 favoritas'));
        await page.locator('#estagio-filters > summary').click();
        await page.locator('#estagio-favoritos').check();
        assert.equal(await page.locator('.estagio-card').count(),1);
        await page.locator('#estagio-clear').click();
        await page.locator('#estagio-distritos').evaluate(e => e.parentElement.open=true);
        await page.locator('[data-option-search=distritos]').fill('lisb');
        assert.equal(await page.locator('#estagio-distritos label:visible').count(),1);
        await page.locator('input[name=distritos][value=Lisboa]').check();
        assert.equal(await page.locator('[data-remove-type=distritos]').count(),1);
        await page.locator('[data-remove-type=distritos]').click();
        assert.match(await page.locator('#estagio-count').innerText(),/^1467 de/);
        await page.locator('#estagio-clear').click();
        assert.ok(await page.locator('#estagio-distritos label:visible').count()>1, 'limpar repõe opções pesquisadas');
        await page.locator('#estagio-sort').selectOption('vacancies');
        const badges = await page.locator('.estagio-badge').allTextContents();
        const numbers = badges.map(text => parseInt(text,10));
        assert.ok(numbers.every((n,i) => !i || n<=numbers[i-1]),'ordenação por vagas');
        await page.locator('#estagio-sort').selectOption('name');
        const names = await page.locator('.estagio-card h3').allTextContents();
        assert.deepEqual(names,[...names].sort((a,b)=>a.localeCompare(b,'pt')));
        assert.equal(await page.locator('.estagio-card details[open]').count(),0);
        await page.locator('.estagio-card details summary').first().click();
        assert.equal(await page.locator('.estagio-card details[open]').count(),1);
        for (const dark of [false,true]) {
            await page.evaluate(d => document.documentElement.classList.toggle('dark',d),dark);
            for (const width of [320,390,1280]) {
                await page.setViewportSize({width,height:844});
                assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),`overflow ${width}, dark=${dark}`);
            }
        }
        await page.locator('#estagio-clear').click();
        await page.locator('#estagio-search').fill('zzzxxyynonexistent');
        assert.match(await page.locator('#estagio-count').innerText(),/^0 de/);
        await page.locator('#estagio-clear').click();
        await page.locator('#estagio-search').fill('Atlantida');
        assert.ok(await page.locator('.estagio-card').count()>0, 'pesquisa sem acentos');
        for (const width of [320,390,1280]) {
            await page.setViewportSize({width,height:844});
            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),`overflow ${width}`);
        }
        await page.locator('#nav-tab-agenda').click();
        assert.equal(await page.locator('#tab-content-estagio').isVisible(),false);
        await page.locator('#nav-tab-estagio').click();
        assert.equal(await page.locator('#tab-content-estagio').isVisible(),true);
        await page.evaluate(async () => { await navigator.serviceWorker.ready; });
        await page.waitForFunction(async () => { const c=await caches.open('cet-tef-v42'); return Boolean(await c.match('./data/estagio/entidades.json')); });
        await context.setOffline(true);
        await page.reload();
        await page.waitForFunction(() => document.getElementById('estagio-count').textContent.includes('1467 de 1467'));
        assert.equal(await page.evaluate(async () => (await fetch('./data/estagio/regulamento.pdf')).ok), true);
        assert.equal(await page.evaluate(async () => (await fetch('./data/estagio/entidades.pdf')).ok), true);
        assert.deepEqual(errors,[]);
        console.log('PASS: navigation, 1467 entities, multiple districts/localities, vacancies, favorites, pagination, accent search, empty state, 320/390/1280px, offline data and PDFs.');
        await context.close();
    } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
