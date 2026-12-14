/* Servir o repositório em localhost:8765; Playwright opcional, sem build. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fixture = JSON.parse(fs.readFileSync(path.join(__dirname,'../data/estagio/ranking-modelo.json'),'utf8'));
(async()=>{
    const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
    try {
        const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
        const page=await context.newPage(), errors=[], requests=[];
        page.on('pageerror',e=>errors.push(e.message));
        await page.goto('http://localhost:8765/CET_TEF_LIS_60/index.html#estagio',{waitUntil:'networkidle'});
        await page.waitForFunction(()=>document.querySelectorAll('.estagio-card').length===40);
        assert.equal(await page.locator('#ranking-local').getAttribute('open'),null);
        assert.equal(await page.locator('#ranking-results').isVisible(),false);
        await page.locator('#estagio-tools-title').click();
        await page.locator('#ranking-local > summary').click();
        const storageBefore=await page.evaluate(()=>JSON.stringify({...localStorage}));
        page.on('request',req=>requests.push(req.url()));
        const importFile=async(text,name='notas.json')=>page.locator('#ranking-file').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(text)});
        await importFile(JSON.stringify(fixture));
        await page.locator('#ranking-results').waitFor({state:'visible'});
        assert.equal(await page.locator('#ranking-complete tbody tr').count(),2);
        assert.equal(await page.locator('#ranking-partial tbody tr').count(),1);
        assert.deepEqual(await page.locator('#ranking-complete tbody tr td:first-child').allTextContents(),['1','1']);
        await page.locator('#ranking-me').selectOption('1');
        assert.match(await page.locator('#ranking-my-position').innerText(),/1.º lugar provisório/);
        assert.equal(await page.locator('.ranking-my-row').count(),1);
        await page.locator('#ranking-search').fill('exemplo a');
        assert.equal(await page.locator('#ranking-complete tbody tr').count(),1);
        await page.locator('#estagio-filters').evaluate(e=>e.open=true);
        await page.locator('#estagio-clear').click();
        assert.equal(await page.locator('#ranking-search').inputValue(),'exemplo a','filtros das entidades não alteram o ranking');
        await page.locator('#ranking-weighting').selectOption('hours');
        const downloadPromise=page.waitForEvent('download'); await page.locator('#ranking-export').click();
        const download=await downloadPromise;
        const csv=fs.readFileSync(await download.path(),'utf8');
        assert.ok(csv.includes('Aluno de exemplo B')&&csv.includes('Aluno de exemplo C'),'exporta todos, mesmo com pesquisa');
        assert.equal(await page.evaluate(()=>JSON.stringify({...localStorage})),storageBefore);
        assert.deepEqual(requests,[],'importação, pesquisa e exportação não fazem pedidos');
        for (const dark of [false,true]) {
            await page.evaluate(d=>document.documentElement.classList.toggle('dark',d),dark);
            for (const width of [320,390,1280]) {
                await page.setViewportSize({width,height:844});
                assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
            }
        }
        await page.setViewportSize({width:390,height:844});
        await page.locator('#ranking-search').fill('');
        await page.locator('#ranking-local').scrollIntoViewIfNeeded();
        await page.screenshot({path:path.join(os.tmpdir(),'ranking-mobile.png')});
        await page.locator('#ranking-clear').click();
        assert.equal(await page.locator('#ranking-results').isVisible(),false);
        assert.equal(await page.locator('#ranking-complete').textContent(),'');
        assert.equal(await page.locator('#ranking-me').inputValue(),'');
        await importFile('globalThis.NOTAS_ESTAGIO = '+JSON.stringify(fixture)+';','notas.js');
        await page.locator('#ranking-results').waitFor({state:'visible'});
        await importFile('globalThis.NOTAS_ESTAGIO = '+JSON.stringify(fixture)+'; window.importExecuted=true;','notas.js');
        await page.locator('#ranking-error').waitFor({state:'visible'});
        assert.equal(await page.evaluate(()=>window.importExecuted),undefined);
        assert.equal(await page.locator('#ranking-results').isVisible(),false);
        const malicious=structuredClone(fixture);malicious.students[0].name='<img src=x onerror="window.importExecuted=true">';
        await importFile(JSON.stringify(malicious));
        await page.locator('#ranking-results').waitFor({state:'visible'});
        assert.equal(await page.locator('#ranking-results img').count(),0);
        await page.reload();
        assert.equal(await page.locator('#ranking-results').isVisible(),false,'recarregar apaga notas');
        await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
        await page.waitForFunction(async()=>{const cache=await caches.open('cet-tef-v42');return Boolean(await cache.match('./assets/ranking-import.js'));});
        await context.setOffline(true);await page.reload();
        await page.locator('#estagio-tools-title').click();
        await page.locator('#ranking-local > summary').click();
        await importFile(JSON.stringify(fixture));
        await page.locator('#ranking-results').waitFor({state:'visible'});
        assert.equal(await page.locator('#ranking-complete tbody tr').count(),2);
        assert.equal(await page.evaluate(async()=> (await fetch('./data/estagio/ranking-modelo.json')).ok),true);
        assert.deepEqual(errors,[]);
        console.log('PASS: import JSON/legacy, calculation, search, CSV, session clear/reload, invalid code rejection, HTML escaping, no network/storage of notes, light/dark responsive layout, offline import.');
        await context.close();
    } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
