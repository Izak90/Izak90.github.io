/* Servir o repositório em localhost:8765; Playwright opcional. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://localhost:8765/CET_TEF_LIS_60/index.html#estagio');
  await page.waitForFunction(()=>document.querySelectorAll('.estagio-card').length===40);
  assert.equal(await page.locator('#estagio-filters').getAttribute('open'),null);
  for(const name of ['tools','preferences','source']) {
   assert.equal(await page.locator(`#estagio-${name}-title`).getAttribute('aria-expanded'),'false');
   assert.equal(await page.locator(`#estagio-${name}`).isVisible(),false);
  }
  for(const name of ['tools','preferences','source']) {
   await page.locator(`#estagio-${name}-title`).click();
   assert.equal(await page.locator('.estagio-info-group > [role=region]:visible').count(),1);
   assert.equal(await page.locator(`#estagio-${name}`).isVisible(),true);
  }
  await page.locator('#estagio-source-title').click();
  assert.equal(await page.locator('.estagio-info-group > [role=region]:visible').count(),0);
  assert.equal(await page.locator('#estagio-search').getAttribute('placeholder'),'Pesquisar nome, código ou local');
  const first=page.locator('.estagio-card').first();
  await first.locator('details > summary').click();
  const entity=await first.getAttribute('data-entity');
  await first.scrollIntoViewIfNeeded();
  const before=await first.boundingBox();
  await first.locator('[data-favorite]').click();
  const after=page.locator(`[data-entity="${entity}"]`);
  assert.equal(await after.locator('details').getAttribute('open'),'');
  assert.ok(Math.abs((await after.boundingBox()).y-before.y)<2,'favoritos preservam posição de leitura');
  assert.ok((await after.locator('[data-favorite]').boundingBox()).height>=44);
  for(let i=0;i<4;i++)await page.locator('.estagio-card').nth(i).locator('[data-preference]').click();
  const original=await page.locator('#estagio-preference-list strong').allTextContents();
  assert.equal(original.length,4);
  await page.locator('.estagio-card').nth(4).locator('[data-preference]').click();
  assert.match(await page.locator('#estagio-preference-notice').innerText(),/Já escolheste quatro/);
  assert.equal(await page.locator('#estagio-preference-list strong').count(),4);
  await page.locator('[data-move="1"][data-direction="-1"]').click();
  assert.ok((await page.locator('#estagio-preference-list strong').first().textContent()).includes(original[1].slice(5)));
  const download=page.waitForEvent('download');await page.locator('#estagio-preference-export').click();
  const csv=fs.readFileSync(await (await download).path(),'utf8');
  assert.equal(csv.split('\r\n').length,5);
  const ordered=await page.locator('#estagio-preference-list strong').allTextContents();
  await page.reload();await page.waitForFunction(()=>document.querySelectorAll('.estagio-card').length===40);
  assert.deepEqual(await page.locator('#estagio-preference-list strong').allTextContents(),ordered,'ordem persiste localmente');
  await page.locator('#estagio-preferences-title').click();
  await page.locator('#estagio-preference-list [data-preference]').first().click();
  assert.match(await page.locator('#estagio-preference-count').textContent(),/3\/4/);
  await page.locator('#estagio-filters > summary').click();
  await page.locator('#estagio-distritos').evaluate(e=>e.parentElement.open=true);
  const lisboa=page.locator('input[name=distritos][value=Lisboa]');
  assert.equal(await lisboa.locator('..').locator('.estagio-option-count').textContent(),'326');
  await lisboa.check();
  await page.locator('#estagio-localidades').evaluate(e=>e.parentElement.open=true);
  await page.locator('input[name=localidades][value=Lisboa]').check();
  await lisboa.uncheck();await page.locator('input[name=distritos][value=Porto]').check();
  assert.match(await page.locator('#estagio-filter-notice').innerText(),/Localidades removidas.*Lisboa/);
  await page.locator('#estagio-search').fill('Atlantida');
  await page.locator('[data-empty-reset=location]').click();
  assert.equal(await page.locator('#estagio-search').inputValue(),'Atlantida');
  assert.ok(await page.locator('.estagio-card').count()>0);
  await page.locator('#estagio-vagas').selectOption('5');
  await page.locator('[data-empty-reset=vacancies]').click();
  assert.equal(await page.locator('#estagio-search').inputValue(),'Atlantida');
  assert.ok(await page.locator('.estagio-card').count()>0);
  for(const dark of [false,true])for(const width of [320,390,1280]){
   await page.evaluate(d=>document.documentElement.classList.toggle('dark',d),dark);await page.setViewportSize({width,height:844});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  assert.deepEqual(errors,[]);
  await page.locator('#nav-tab-curso').click();
  await page.locator('#course-contacts-title').click();
  assert.equal(await page.locator('#course-contacts-panel').isVisible(),true);
  await page.locator('#course-documents-title').click();
  assert.equal(await page.locator('#course-contacts-panel').isVisible(),false);
  assert.equal(await page.locator('#course-documents-panel').isVisible(),true);
  console.log('PASS: compact layout, open-card/scroll preservation, 44px actions, four ordered preferences/limit/export/persistence/removal, geographic counts, locality warning, targeted empty-state recovery, responsive light/dark.');
  await context.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
