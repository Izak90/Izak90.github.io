const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const api=require('../assets/uc-registry.js');const registry=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/ucs.json'),'utf8'));
test('registo contém 27 UCs, 9 resumos, 17 Workbook e 17 bancos',()=>{assert.deepEqual(api.validate(registry),[]);assert.equal(registry.ucs.length,27);assert.equal(registry.ucs.filter(u=>u.summary).length,9);assert.equal(registry.ucs.filter(u=>u.workbook).length,17);assert.equal(registry.ucs.flatMap(u=>u.difficulties).length,17);});
test('metadados anteriores preservados com estudo nativo de Psicologia',()=>{const old=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/p2-legacy-metadata.json'),'utf8'));// Atualizações já existentes no registo: formador e aula assíncrona de Psicologia.
Object.assign(old.moduleConfig['Psicologia do Exercício'],{trainer:'Rui Branco',asynchronousClass:'https://campus.fitnessacademy.pt/topic/aula-n-2-online-assincrona-6-2-4/'});for(const [map,suffix] of [['studyCenterUrls','resumo'],['studyCenterTrainingUrls','treino'],['studyCenterSimulatorUrls','simulador']])old[map]['Psicologia do Exercício']=`./centro_estudo/psiex_${suffix}.html`;
old.studyCenterUrls['Aulas de Grupo']='./centro_estudo/ag_resumo.html';
old.studyCenterUrls['Fisiologia do Exercício']='./centro_estudo/fe_resumo.html';
for(const [map,suffix] of [['studyCenterUrls','resumo'],['studyCenterTrainingUrls','treino'],['studyCenterSimulatorUrls','simulador']])old[map]['Comunicação no Fitness']=`./centro_estudo/comunicacao-no-fitness_${suffix}.html`;
for(const [map,suffix] of [['studyCenterUrls','resumo'],['studyCenterTrainingUrls','treino'],['studyCenterSimulatorUrls','simulador']])old[map]['Ética e Deontologia no Fitness']=`./centro_estudo/etica-e-deontologia-no-fitness_${suffix}.html`;
old.moduleConfig['Ética e Deontologia no Fitness'].trainer='José Júlio Vale Castro';
old.moduleConfig['Ética e Deontologia no Fitness'].resultsPdf='./data/pautas/PautaFinal_EDF_CET_LIS_60.pdf';
for(const [map,suffix] of [['studyCenterUrls','resumo'],['studyCenterTrainingUrls','treino'],['studyCenterSimulatorUrls','simulador']])old[map]['Marketing no Fitness']=`./centro_estudo/marketing-no-fitness_${suffix}.html`;
old.moduleConfig['Aulas de Grupo'].trainer='António Silva, Orlanda Máximo, David Brás, e Paulo Fischer';
old.moduleConfig['Coaching no Fitness'].trainer='Ricardo Costa e Hugo Zegre';
old.moduleConfig['Fisiologia do Exercício'].trainer='Gonçalo Vicente e João Martins';
Object.assign(old.moduleConfig['Comunicação no Fitness'],{trainer:'Catarina Olim',asynchronousClass:'https://campus.fitnessacademy.pt/topic/aula-n-2-online-assincrona-16-2-4/'});
old.moduleConfig['Coaching no Fitness'].resultsPdf='./data/pautas/PautaFinal_CF_CET_LIS_60.pdf';
old.moduleConfig['Promoção de Estilos de Vida Saudável'].resultsPdf='./data/pautas/PautaFinal_PEVS_CET_LIS_60.pdf';
old.moduleConfig['Psicologia do Exercício'].resultsPdf='./data/pautas/PautaFinal_PSIEX_CET_LIS_60.pdf';
old.moduleConfig['Pedagogia do Exercício'].resultsPdf='./data/pautas/PautaFinal_PedEx_CET_LIS_60.pdf';
const asyncSuffixes = {'etica-e-deontologia-no-fitness':'11-2-4','marketing-no-fitness':'10-2-4','aplicacoes-digitais':'14-2-4','treino-de-fitness-online':'12-2-4','ingles-no-fitness':'18-4','satisfacao-de-clientes-no-fitness':'15-2-4','empreendedorismo-no-fitness':'17-2-4','nutricao-e-suplementacao':'3-2-4','primeiros-socorros-no-exercicio':'4-2-4','biomecanica-do-exercicio':'2-2-4','gestao-de-clientes-no-fitness':'8-2-4','gestao-no-fitness':'13-2-4'};
for (const uc of registry.ucs) {
 Object.assign(old.moduleConfig[uc.title], {officialCode:uc.officialCode, officialTitle:uc.officialTitle});
 if (asyncSuffixes[uc.slug]) old.moduleConfig[uc.title].asynchronousClass=`https://campus.fitnessacademy.pt/topic/aula-n-2-online-assincrona-${asyncSuffixes[uc.slug]}/`;
}
assert.deepEqual(api.toMaps(registry),old);});

test('designações oficiais opcionais, códigos únicos e ligações das 17 UC teóricas',()=>{
 assert.equal(registry.ucs.filter(uc=>uc.officialCode&&uc.officialTitle).length,27);
 assert.equal(registry.ucs.filter(uc=>uc.workbook&&uc.asynchronousClass).length,17);
 const apps=registry.ucs.find(uc=>uc.slug==='aplicacoes-digitais');
 assert.equal(apps.officialCode,'UC00205');
 assert.equal(apps.officialTitle,'Utilizar aplicações digitais de produtividade');
 for(const [key,value] of [['officialCode','UC123'],['officialCode',registry.ucs[1].officialCode],['officialTitle','<script>'],['officialTitle','']]){
  const d=structuredClone(registry);d.ucs[0][key]=value;assert.ok(api.validate(d).some(e=>e.includes(key)));
 }
 const legacy=structuredClone(registry);for(const uc of legacy.ucs){delete uc.officialTitle;delete uc.officialCode;}
 assert.deepEqual(api.validate(legacy),[]);
});

test('pauta opcional aceita PDF local e rejeita URLs injetados, externos e caminhos fora da raiz',()=>{
 for(const value of ['https://example.com/pauta.pdf','javascript:alert(1)','./data/../pauta.pdf','./data/pauta.html','./data/pauta.pdf" onclick="x','./data/pauta.pdf?x=1']){
  const d=structuredClone(registry);d.ucs[0].resultsPdf=value;assert.ok(api.validate(d).some(e=>e.includes('resultsPdf')),value);
 }
 for(const value of [undefined,null,'./data/pautas/PautaFinal_CF_CET_LIS_60.pdf']){
  const d=structuredClone(registry);d.ucs[0].resultsPdf=value;assert.deepEqual(api.validate(d),[]);
 }
});
for(const [label,change] of [
 ['slug repetido',d=>d.ucs[1].slug=d.ucs[0].slug],['título repetido',d=>d.ucs[1].title=d.ucs[0].title],['ordem repetida',d=>d.ucs[1].order=d.ucs[0].order],['URL externo no resumo',d=>d.ucs[0].summary='https://example.com/file.html'],['JSON no resumo',d=>d.ucs[0].summary='./data/file.json'],['dificuldade repetida',d=>d.ucs[0].difficulties.push(d.ucs[0].difficulties[0])],['dificuldade desconhecida',d=>d.ucs[0].difficulties[0].id='very_hard'],['fontes desconhecidas',d=>d.ucs[0].sourceStatus.coverage='official'],['item inválido',d=>d.ucs[0]=null]
])test(label,()=>{const d=structuredClone(registry);change(d);assert.ok(api.validate(d).length);assert.throws(()=>api.toMaps(d));});
test('ordem determinada pelo campo order e não pela posição JSON',()=>{const d=structuredClone(registry);d.ucs.reverse();assert.deepEqual(api.toMaps(d),api.toMaps(registry));});
test('loader rejeita HTTP e JSON inválido; devolve registo válido',async t=>{const original=global.fetch;t.after(()=>global.fetch=original);global.fetch=async()=>({ok:false,status:503});await assert.rejects(api.load('test'),/503/);global.fetch=async()=>({ok:true,json:async()=>({})});await assert.rejects(api.load('test'),/Registo/);global.fetch=async()=>({ok:true,json:async()=>registry});assert.deepEqual(await api.load('test'),registry);});

test('validador deteta caminhos, schema, bancos omitidos e registo fora do precache',t=>{
 const os=require('node:os');const {validateRepository}=require('./validate.cjs');const source=path.resolve(__dirname,'..');const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'academy-p2-'));
 t.after(()=>{assert.ok(path.resolve(tmp).startsWith(path.resolve(os.tmpdir())+path.sep));fs.rmSync(tmp,{recursive:true,force:true});});
 for(const name of ['assets','data','centro_estudo','simuladores','index.html','manifest.json','sw.js','plano.html','plano_mj.html'])fs.cpSync(path.join(source,name),path.join(tmp,name),{recursive:true});
 fs.mkdirSync(path.join(tmp,'scripts'));fs.copyFileSync(path.join(__dirname,'validation-topics.json'),path.join(tmp,'scripts/validation-topics.json'));
 assert.deepEqual(validateRepository(tmp).errors,[]);
 fs.writeFileSync(path.join(tmp,'data/ucs.json'),'null');assert.ok(validateRepository(tmp).errors.some(e=>e.code==='registry-schema'));
 const write=d=>fs.writeFileSync(path.join(tmp,'data/ucs.json'),JSON.stringify(d));
 let d=structuredClone(registry);d.ucs[0].summary='./centro_estudo/missing.html';write(d);assert.ok(validateRepository(tmp).errors.some(e=>e.code==='local-path'));
 d=structuredClone(registry);d.ucs[0].resultsPdf='./data/pautas/missing.pdf';write(d);assert.ok(validateRepository(tmp).errors.some(e=>e.code==='local-path'));
 d=structuredClone(registry);d.ucs[1].slug=d.ucs[0].slug;write(d);assert.ok(validateRepository(tmp).errors.some(e=>e.code==='registry-schema'));
 d=structuredClone(registry);d.ucs[0].difficulties.pop();write(d);assert.ok(validateRepository(tmp).errors.some(e=>e.code==='registry-bank'));
 write(registry);fs.writeFileSync(path.join(tmp,'sw.js'),fs.readFileSync(path.join(tmp,'sw.js'),'utf8').replace("  './data/ucs.json',",'').replace("  './data/pautas/PautaFinal_CF_CET_LIS_60.pdf',",''));assert.ok(validateRepository(tmp).errors.some(e=>e.code==='precache-coverage'&&e.message.includes('data/ucs.json')));assert.ok(validateRepository(tmp).errors.some(e=>e.code==='precache-coverage'&&e.message.includes('PautaFinal_CF')));
});
