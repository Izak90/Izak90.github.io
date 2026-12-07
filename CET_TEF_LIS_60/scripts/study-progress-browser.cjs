'use strict';
// Optional browser regression: PLAYWRIGHT_MODULE and BROWSER_PATH follow p0-smoke.cjs.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const http=require('node:http'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),mount='/CET_TEF_LIS_60';
const registry=JSON.parse(fs.readFileSync(path.join(root,'data/ucs.json'),'utf8')).ucs;
const currentSW=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const previousSW=execFileSync('git',['show','dc3185faac4dd6b8768345e98387b49a50171d79:CET_TEF_LIS_60/sw.js'],{cwd:root});
const cacheName=currentSW.match(/const CACHE_NAME = '([^']+)'/)[1];
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'academy-study-progress-'));
const report={checks:[],errors:[]};let oldSW=true,context,base;
const check=(name,value)=>{assert.ok(value,name);report.checks.push(name);};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const relative=decodeURIComponent(url.pathname).replace(new RegExp('^'+mount),'');
  let file=path.resolve(root,'.'+relative);
  if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  if(!fs.existsSync(file)){res.writeHead(404);res.end();return;}
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.pdf':'application/pdf'})[path.extname(file)]||'application/octet-stream');
  res.end(file===path.join(root,'sw.js')&&oldSW?previousSW:fs.readFileSync(file));
});
async function until(page,predicate,arg){
  const deadline=Date.now()+60000;
  while(Date.now()<deadline){if(await page.evaluate(predicate,arg))return;await page.waitForTimeout(100);}
  throw Error('Timed out: '+predicate.toString());
}
async function launch(){
  context=await chromium.launchPersistentContext(profile,{headless:true,executablePath:process.env.BROWSER_PATH||undefined,viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  context.on('page',page=>page.on('pageerror',error=>report.errors.push(error.message)));
  const page=await context.newPage();return page;
}
const identity=url=>path.basename(url).replace(/_(resumo|treino)\.html$/,'');
async function open(page,file,selector){await page.goto(base+'/'+file.replace(/^\.\//,''),{waitUntil:'load'});if(selector)await page.locator(selector).first().waitFor();}
async function stats(page,uc,kind,difficulty){return page.evaluate(({uc,kind,difficulty})=>StudyProgress.stats(uc,kind,difficulty),{uc,kind,difficulty});}
async function summary(page,slug){const uc=registry.find(u=>u.slug===slug);await open(page,uc.summary,'.study-progress-toggle');return identity(uc.summary);}
async function index(page){await open(page,'index.html#estudo','#study-uc-list article');await until(page,()=>ucRegistryReady);}
function card(page,title){return page.locator('#study-uc-list article').filter({has:page.locator('h3').filter({hasText:title})});}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  base=`http://127.0.0.1:${server.address().port}${mount}`;
  let page=await launch();
  await index(page);
  await until(page,async()=>!!navigator.serviceWorker.controller&&(await caches.keys()).includes('cet-tef-v32'));
  check('unvisited summary and training show por iniciar',(await card(page,'Comunicação no Fitness').innerText()).includes('Resumo: por iniciar')&&(await card(page,'Comunicação no Fitness').innerText()).includes('Treino: por iniciar'));
  check('summary-only card has no invented training',!(await card(page,'Fisiologia do Exercício').innerText()).includes('Treino:'));
  await page.evaluate(()=>{localStorage.setItem('cf_easy_active_recall_errors','["CF001"]');localStorage.setItem('cf_easy_active_recall_last','{"rate":60}');});
  for(const uc of registry.filter(u=>u.summary)){
    await open(page,uc.summary,'.study-progress-toggle');
    const buttons=page.locator('.study-progress-toggle');
    check(uc.slug+': one control per theme',await buttons.count()===await page.locator('.study-section[id]').count());
    check(uc.slug+': opening does not mark themes',(await stats(page,identity(uc.summary),'summary')).count===0);
    const labels=await buttons.evaluateAll(items=>items.map(item=>item.getAttribute('aria-label')||item.textContent));
    check(uc.slug+': unique accessible controls',new Set(labels).size===labels.length);
  }
  await index(page);
  await card(page,'Comunicação no Fitness').locator('a').filter({hasText:'Estudar'}).click();
  await page.locator('.study-progress-toggle').first().waitFor();
  const uc='comunicacao-no-fitness',buttons=page.locator('.study-progress-toggle');
  await buttons.first().focus();await page.keyboard.press('Space');
  check('keyboard marks topic',await buttons.first().getAttribute('aria-pressed')==='true');
  check('other topics unchanged',await buttons.nth(1).getAttribute('aria-pressed')==='false');
  check('summary count visible',(await page.locator('[data-summary-count]').innerText()).includes('1/16'));
  check('next pending theme linked',await page.locator('[data-study-continue]').getAttribute('href')==='#s2');
  await page.locator('[data-study-continue]').click();check('continue opens next theme',new URL(page.url()).hash==='#s2');
  await page.goBack({waitUntil:'load'});
  await page.locator('#study-uc-list article').first().waitFor();
  check('same-tab back refreshes card',(await card(page,'Comunicação no Fitness').innerText()).includes('Resumo: 1/16'));
  const second=await context.newPage();await summary(second,uc);
  await second.locator('.study-progress-toggle').nth(1).click();
  await until(page,()=>document.getElementById('study-uc-list').innerText.includes('Resumo: 2/16'));
  check('other tab refreshes index',true);
  await second.locator('.study-progress-toggle').nth(1).click();await second.close();
  for(const slug of ['pevs','psicologia-do-exercicio','fisiologia-do-exercicio','aulas-de-grupo']){
    const item=registry.find(u=>u.slug===slug);assert.ok(item,slug);
    const id=await summary(page,slug);await page.locator('.study-progress-toggle').first().click();
    await page.reload({waitUntil:'load'});await page.locator('.study-progress-toggle').first().waitFor();
    check(slug+': persistent correct identity',(await stats(page,id,'summary')).count===1);
  }
  await open(page,registry.find(u=>u.slug===uc).training,'#setup:not(.hidden)');
  await page.evaluate(()=>{const input=document.getElementById('search-input');input.value='storytelling';applySearch();});
  const filteredTopics=await page.locator('.topic-chip:not(.hidden)').count();
  check('training search filters topics',filteredTopics>0&&filteredTopics<16);
  for(const event of ['focus','pageshow','storage']){
    await page.evaluate(event=>window.dispatchEvent(new Event(event)),event);
    check('training search survives '+event,await page.locator('.topic-chip:not(.hidden)').count()===filteredTopics);
  }
  await page.evaluate(()=>{document.getElementById('search-input').value='';applySearch();});
  for(const [difficulty,suffix] of [['easy',''],['medium','_medio'],['hard','_dificil']]){
    const bank=JSON.parse(fs.readFileSync(path.join(root,'centro_estudo',`${uc}_banco_80_perguntas${suffix}.json`),'utf8'));
    const button={easy:'#difficultyEasyBtn',medium:'#difficultyMediumBtn',hard:'#difficultyHardBtn'}[difficulty];
    await page.locator(button).click();await page.evaluate(()=>startTopic(0));
    const text=await page.locator('#questionText').innerText();const question=bank.questions.find(q=>q.question===text);assert.ok(question);
    await page.evaluate(i=>selectOption(i),(question.answer+1)%4);
    check(difficulty+': selection does not count',(await stats(page,uc,'training',difficulty)).count===0);
    await page.locator('#confirmBtn').click();
    check(difficulty+': wrong confirmed counts',(await stats(page,uc,'training',difficulty)).count===1);
    await page.evaluate(()=>confirmAnswer());
    check(difficulty+': duplicate confirm deduplicates',(await stats(page,uc,'training',difficulty)).count===1);
    check(difficulty+': error queue maintained',await page.evaluate(({uc,difficulty,id})=>JSON.parse(localStorage.getItem(`${uc}_${difficulty}_active_recall_errors`)).includes(id),{uc,difficulty,id:question.id}));
    await page.evaluate(()=>backToSetup());await page.evaluate(()=>startErrors());
    await page.evaluate(i=>selectOption(i),question.answer);await page.locator('#confirmBtn').click();
    check(difficulty+': corrected repeat stays counted',(await stats(page,uc,'training',difficulty)).count===1);
    check(difficulty+': correction removes error',await page.evaluate(({uc,difficulty,id})=>!JSON.parse(localStorage.getItem(`${uc}_${difficulty}_active_recall_errors`)).includes(id),{uc,difficulty,id:question.id}));
    await page.evaluate(()=>backToSetup());check(difficulty+': topic has practiced count',(await page.locator('.topic-chip').first().innerText()).includes('1/5 praticadas'));
  }
  check('training does not overwrite summary',(await stats(page,uc,'summary')).count===1);
  check('other UC error/result data preserved',await page.evaluate(()=>localStorage.getItem('cf_easy_active_recall_errors')==='["CF001"]'&&localStorage.getItem('cf_easy_active_recall_last')==='{"rate":60}'));
  await page.locator('#difficultyHardBtn').click();page.once('dialog',dialog=>dialog.accept());await page.evaluate(()=>resetProgress());
  check('clearing errors does not erase practice',(await stats(page,uc,'training','hard')).count===1);
  await index(page);check('dashboard separates training levels',(await card(page,'Comunicação no Fitness').innerText()).includes('Fácil 1/80')&&(await card(page,'Comunicação no Fitness').innerText()).includes('Difícil 1/80'));
  await summary(page,uc);
  await page.evaluate(()=>{window.savedSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key.startsWith(StudyProgress.PREFIX))throw new DOMException('quota','QuotaExceededError');return window.savedSetItem.call(this,key,value);};});
  await page.locator('.study-progress-toggle').nth(1).click();
  check('failed mark not shown as saved',await page.locator('.study-progress-toggle').nth(1).getAttribute('aria-pressed')==='false');
  check('write failure visible',(await page.locator('.study-progress-note').first().innerText()).includes('não foi guardada'));
  await page.evaluate(()=>Storage.prototype.setItem=window.savedSetItem);
  await page.locator('.study-progress-toggle').nth(1).click();await page.locator('.study-progress-toggle').nth(1).click();
  const saved=await page.evaluate(uc=>localStorage.getItem(StudyProgress.PREFIX+uc),uc);
  await page.evaluate(uc=>localStorage.setItem(StudyProgress.PREFIX+uc,'{invalid'),uc);
  await page.reload({waitUntil:'load'});await page.locator('.study-progress-toggle').first().waitFor();
  check('corrupt progress recovers safely',(await stats(page,uc,'summary')).count===0);
  check('corrupt progress has visible notice',/inválid|ler o progresso|recuper|danific/i.test(await page.locator('.study-progress-note').first().innerText()));
  await page.evaluate(({uc,saved})=>localStorage.setItem(StudyProgress.PREFIX+uc,saved),{uc,saved});
  const pevsSaved=await page.evaluate(()=>localStorage.getItem(StudyProgress.PREFIX+'pevs'));
  await page.evaluate(()=>localStorage.removeItem(StudyProgress.PREFIX+'pevs'));
  const recovery=await context.newPage();
  await recovery.addInitScript(()=>{
    window.allowProgressWrites=false;
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key.startsWith('cet_study_progress_v1:')&&!window.allowProgressWrites)throw new DOMException('quota','QuotaExceededError');
      return original.call(this,key,value);
    };
  });
  await summary(recovery,'pevs');
  check('initial registration failure remains visible',(await recovery.locator('.study-progress-note').first().innerText()).includes('não foi guardada'));
  check('loaded catalogue survives initial failure',(await stats(recovery,'pevs','summary')).total===8);
  await recovery.evaluate(()=>window.allowProgressWrites=true);
  await recovery.locator('.study-progress-toggle').first().click();
  check('mark after storage recovery needs no reload',(await stats(recovery,'pevs','summary')).count===1);
  for(const replacement of [null,'{invalid']){
    await recovery.evaluate(value=>{
      const key=StudyProgress.PREFIX+'pevs';
      if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);
      window.dispatchEvent(new StorageEvent('storage',{key}));
    },replacement);
    check('loaded catalogue survives external '+replacement,(await stats(recovery,'pevs','summary')).total===8);
    await recovery.locator('.study-progress-toggle').first().click();
    check('external storage recovery without reload '+replacement,(await stats(recovery,'pevs','summary')).count===1);
  }
  await recovery.close();
  await page.evaluate(saved=>localStorage.setItem(StudyProgress.PREFIX+'pevs',saved),pevsSaved);
  await context.close();page=await launch();await summary(page,uc);
  check('browser restart preserves summary',(await stats(page,uc,'summary')).count===1);
  check('browser restart preserves partial training',(await stats(page,uc,'training','hard')).count===1);
  for(const target of ['summary','training','index']){
    if(target==='summary')await summary(page,uc);else if(target==='training')await open(page,registry.find(u=>u.slug===uc).training,'#setup:not(.hidden)');else await index(page);
    for(const width of [320,390]){await page.setViewportSize({width,height:844});for(const dark of [false,true]){await page.evaluate(value=>document.documentElement.classList.toggle('dark',value),dark);await page.waitForTimeout(100);check(`${target}/${width}/${dark?'dark':'light'} no overflow`,await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}}
  }
  await page.evaluate(()=>caches.open('unrelated-study-progress'));oldSW=false;
  await page.evaluate(async()=>{const registration=await navigator.serviceWorker.getRegistration();await registration.update();});
  await until(page,async key=>{const keys=await caches.keys();return keys.includes(key)&&!keys.includes('cet-tef-v32');},cacheName);
  check('service worker updated and unrelated cache preserved',await page.evaluate(async()=>(await caches.keys()).includes('unrelated-study-progress')));
  check('progress helper precached',await page.evaluate(async key=>!!await(await caches.open(key)).match('./assets/study-progress.js'),cacheName));
  const cdp=await context.newCDPSession(page);await cdp.send('Network.clearBrowserCache');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});await context.setOffline(true);
  await summary(page,uc);await page.locator('.study-progress-toggle').nth(2).click();check('summary marks offline',(await stats(page,uc,'summary')).count===2);
  await page.reload({waitUntil:'load'});await page.locator('.study-progress-toggle').first().waitFor();check('offline marks persist',(await stats(page,uc,'summary')).count===2);
  await open(page,registry.find(u=>u.slug===uc).training,'#setup:not(.hidden)');check('training progress offline',(await stats(page,uc,'training','medium')).count===1);
  await index(page);check('index progress offline',(await card(page,'Comunicação no Fitness').innerText()).includes('Resumo: 2/16'));
  check('no page errors',report.errors.length===0);
  fs.writeFileSync(path.join(profile,'report.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({checks:report.checks.length,errors:report.errors,report:path.join(profile,'report.json')}));
})().catch(async error=>{
  console.error(error.stack);
  const page=context?.pages().at(-1);
  if(page){
    await page.screenshot({path:path.join(profile,'failure.png')}).catch(()=>{});
    console.error('Overflow:',await page.evaluate(()=>[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,cls:e.className,right:e.getBoundingClientRect().right,width:e.getBoundingClientRect().width})).filter(e=>e.right>innerWidth+2&&e.width>0).slice(0,20)).catch(()=>[]));
  }
  fs.writeFileSync(path.join(profile,'failure.json'),JSON.stringify(report,null,2));console.error('Evidence:',path.join(profile,'failure.json'));process.exitCode=1;
}).finally(async()=>{await context?.close();server.close();});
