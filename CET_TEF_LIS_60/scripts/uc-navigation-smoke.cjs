/* Servir o repositório em localhost:8765; Playwright opcional. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..');
const files=fs.readdirSync(path.join(root,'centro_estudo')).filter(file=>file.endsWith('.html')&&fs.readFileSync(path.join(root,'centro_estudo',file),'utf8').includes('../index.html#curso'));
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  const context=await browser.newContext({viewport:{width:320,height:844}}),page=await context.newPage();
  const origin='http://localhost:8765/CET_TEF_LIS_60/';
  for(const file of files){
   await page.goto(origin+'centro_estudo/'+file,{waitUntil:'domcontentloaded'});
   const link=page.locator('nav a[href="../index.html#estagio"]');
   assert.equal(await link.count(),1,file);
   assert.equal(await link.isVisible(),true,file);
   const nav=link.locator('xpath=ancestor::nav');
   assert.deepEqual(await nav.locator('a').evaluateAll(nodes=>nodes.map(a=>a.hash)),['#agenda','#estudo','#estagio','#curso'],file);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+file);
   await link.click();
   await page.waitForURL(origin+'index.html#estagio');
   await page.locator('#tab-content-estagio').waitFor({state:'visible'});
  }
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
  await page.waitForFunction(async()=>{const cache=await caches.open('cet-tef-v43');return Boolean(await cache.match('./centro_estudo/pevs_resumo.html'));});
  await context.setOffline(true);
  for(const file of files){
   await page.goto(origin+'centro_estudo/'+file,{waitUntil:'domcontentloaded'});
   assert.equal(await page.locator('nav a[href="../index.html#estagio"]').isVisible(),true,'offline '+file);
  }
  await page.locator('nav a[href="../index.html#estagio"]').click();
  await page.locator('#tab-content-estagio').waitFor({state:'visible'});
  console.log(`PASS: ${files.length} UC pages, four navigation links in order, Estágio destination, 320px layout and offline access.`);
  await context.close();
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
