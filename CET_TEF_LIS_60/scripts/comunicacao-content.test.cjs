'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {extractEntries}=require('./comunicacao-source.cjs');
const {validateBank}=require('./validate.cjs');
const {execFileSync}=require('node:child_process');
const {concepts}=require('./fixtures/comunicacao-learning.cjs');
const {renderSummary,figures}=require('./render-comunicacao-summary.cjs');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const json=f=>JSON.parse(read(f));
const file='centro_estudo/comunicacao-no-fitness_banco_80_perguntas.json';
const bank=json(file),source=json('scripts/fixtures/comunicacao-saberes.json');
const summary=read('centro_estudo/comunicacao-no-fitness_resumo.html');
const byId=new Map(bank.questions.map(q=>[q.id,q]));
const answer=id=>{const q=byId.get(id);return q.options[q.answer];};

test('Comunicação: 80 perguntas, quatro opções e exames 40/40 com os 16 temas',()=>{
 assert.equal(bank.difficulty,'easy');
 assert.equal(source.themes.length,16);
 assert.deepEqual(validateBank(bank,file,source.themes).errors,[]);
 assert.deepEqual(json('scripts/validation-topics.json')['comunicacao-no-fitness'],source.themes);
});

test('Comunicação: todos os 108 marcadores da Lista conservados e ligados a conteúdo explícito',()=>{
 const original=extractEntries(read('scripts/fixtures/comunicacao-lista-extraida.txt'));
 assert.equal(original.length,108);
 assert.deepEqual(source.items.map(({id,module,list_page,level,text})=>({id,module,list_page,level,text})),original);
 assert.deepEqual(bank.coverage_audit.lista_items,source.items);
 assert.equal(bank.coverage_audit.items.length,80);
 for(const item of source.items){
  assert.equal(item.status,'explicit_in_summary');
  assert.equal(item.question_coverage,'thematic_reference_not_each_component');
  assert.ok(item.summary_anchors.length,item.text);
  for(const anchor of item.summary_anchors)assert.ok(summary.includes(`id="${anchor}"`),`${item.id}: ${anchor}`);
  for(const id of item.question_ids)assert.ok(byId.has(id),`${item.id}: ${id}`);
 }
 for(const q of bank.questions){
  assert.match(q.source,/Aula [1-4], pp\./);
  assert.ok(q.saberes.every(id=>bank.coverage_audit.items.some(c=>c.id===id&&c.question_ids.includes(q.id))));
 }
 for(const cls of ['study-focus','study-recap','study-retrieval'])assert.equal((summary.match(new RegExp(`class="${cls}"`,'g'))||[]).length,16);
 assert.equal((summary.match(/<details>/g)||[]).length,16);
 assert.ok(!summary.includes('<details open'));
});

test('Comunicação: distinções e ressalvas críticas não são substituídas por garantias',()=>{
 assert.match(answer('COM019'),/divulgação popular/);
 assert.match(answer('COM015'),/variam com a pessoa e o contexto/);
 assert.match(answer('COM028'),/Locução: conteúdo dito; ilocução: inspirar; perlocução: confiança/);
 assert.match(answer('COM040'),/mas os turnos.*por isso/);
 assert.match(answer('COM041'),/emotiva.*fática/);
 assert.match(answer('COM045'),/referencial e metalinguística.*emotiva e fática.*conativa.*poética/);
 assert.match(answer('COM060'),/Origem, propósito, valores, impacto e visão/);
 assert.match(answer('COM075'),/primeiros 30 segundos/);
 assert.match(answer('COM078'),/2–3 segundos/);
 assert.match(answer('COM080'),/formulação da Lista.*sem estabelecer uma percentagem universal/);
 for(const text of ['consentimento explícito','22×','65%','5%','mais de 50%','primeiros 30 segundos','omite a fática'])assert.ok(summary.includes(text),text);
 // Categorias distintas: ato assertivo (COM031) e estilo assertivo (COM070).
 assert.equal(answer('COM031'),'Assertivo');
 assert.match(answer('COM070'),/Ouvir a preocupação/);
 assert.match(answer('COM033'),/Comprometo-me a rever/);
});

test('Comunicação: registo, motores partilhados, fila própria, Workbook e precache',()=>{
 const uc=json('data/ucs.json').ucs.find(u=>u.slug==='comunicacao-no-fitness');
 assert.equal(uc.sourceStatus.coverage,'source_reviewed');
 assert.equal(uc.difficulties.length,1);
 assert.equal(uc.difficulties[0].label,'Fácil');
 assert.equal(uc.difficulties[0].bank,'./'+file);
 assert.equal(uc.workbook,'./simuladores/uc05_comunicacao_no_fitness.html');
 const sw=read('sw.js');
 assert.ok(sw.includes("'./"+file+"'"));
 for(const [field,suffix] of [['summary','resumo'],['training','treino'],['simulator','simulador']]){
  const f=`centro_estudo/comunicacao-no-fitness_${suffix}.html`;
  assert.equal(uc[field],'./'+f);
  assert.ok(sw.includes("'./"+f+"'"));
  const html=read(f);
  assert.ok(!html.includes('Psicologia do Exercício'));
  if(suffix!=='resumo')assert.ok(html.includes('data-bank-file="./comunicacao-no-fitness_banco_80_perguntas.json"'));
 }
 assert.ok(read('centro_estudo/comunicacao-no-fitness_treino.html').includes('data-storage-prefix="comunicacao-no-fitness"'));
 const sim=read('centro_estudo/comunicacao-no-fitness_simulador.html');
 assert.ok(sim.includes('../simuladores/uc05_comunicacao_no_fitness.html'));
 assert.ok(sim.includes('Simulação UC — Workbook'));
});

test('Comunicação: guia independente com 80 percursos de aprendizagem e 16 respostas recolhidas',()=>{
 assert.equal(concepts.length,80);
 for(const [i,c] of concepts.entries()){
  assert.equal(c.id,`com-detail-${String(i+1).padStart(3,'0')}`);
  for(const key of ['definition','development','recognition','application'])assert.ok(c[key].trim(),`${c.id}: ${key}`);
  assert.match(c.source,/(Aula [1-4]|Lista), pp?\./);
  assert.ok(summary.includes(c.definition.replaceAll('&','&amp;')),c.id);
 }
 assert.equal((summary.match(/Como compreender\./g)||[]).length,80);
 assert.equal((summary.match(/Como reconhecer\./g)||[]).length,80);
 assert.equal((summary.match(/Aplicação · exemplo pedagógico criado/g)||[]).length,80);
 assert.ok(summary.includes('Caso fictício recorrente'));
 assert.ok(summary.includes('Arco completo comentado'));
 assert.ok(summary.includes('ABT comentado'));
 assert.ok(summary.includes('Narrativa profissional completa'));
 assert.ok(summary.includes('Todos os fatores da Lista'));
 for(const item of source.items)assert.ok(summary.includes(`<strong>${item.id} · Módulo`),item.id);
 for(const content of summary.matchAll(/<details>([\s\S]*?)<\/details>/g)){
  assert.match(content[1],/Ver resposta de referência/);
  assert.match(content[1],/study-source/);
 }
});

test('Comunicação: seis figuras locais explicadas, ligadas e disponíveis no precache',()=>{
 const sw=read('sw.js');
 assert.equal(Object.keys(figures).length,6);
 for(const [name,,alt,explanation] of Object.values(figures)){
  const file=`assets/comunicacao/${name}.webp`;
  const bytes=fs.readFileSync(path.join(root,file));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(bytes.length<100000,file);
  assert.ok(sw.includes(`'./${file}'`),file);
  assert.ok(summary.includes(`href="../${file}"`),file);
  assert.ok(summary.includes(`alt="${alt}"`),file);
  assert.ok(summary.includes(explanation),file);
 }
 assert.equal((summary.match(/<figure /g)||[]).length,6);
});

test('Comunicação: modo isolado determinista preserva bancos, exames e outras páginas',()=>{
 const preserved=[file,'centro_estudo/comunicacao-no-fitness_treino.html','centro_estudo/comunicacao-no-fitness_simulador.html','scripts/fixtures/comunicacao-saberes.json','docs/COMUNICACAO_COVERAGE.md','simuladores/uc05_comunicacao_no_fitness.html','sw.js'];
 const before=preserved.map(read);
 execFileSync(process.execPath,[path.join(__dirname,'render-comunicacao-summary.cjs')]);
 assert.deepEqual(preserved.map(read),before);
 assert.equal(read('centro_estudo/comunicacao-no-fitness_resumo.html'),summary);
 assert.equal(renderSummary(summary),summary);
 assert.ok(read('scripts/build-comunicacao.cjs').includes("require('./render-comunicacao-summary.cjs').renderSummary(summary)"));
});

test('Comunicação: exercício inspirador usa compromisso cumprível e mantém contexto de fonte',()=>{
 const workbook=read('simuladores/uc05_comunicacao_no_fitness.html');
 assert.ok(workbook.includes('Comprometo-me a acompanhar e rever contigo o plano.'));
 assert.ok(!workbook.includes('Prometo que vais surpreender-te em 3 meses.'));
 assert.ok(workbook.includes('Aula 3, pp. 6–9'));
 assert.ok(workbook.includes('inspirar não justifica garantir resultados'));
});

test('Comunicação: gerador completo reutiliza o guia sem alterar o banco do checkout',()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'academy-comunicacao-build-'));
 const bankBefore=read(file);
 try{
  const files=['scripts/build-comunicacao.cjs','scripts/render-comunicacao-summary.cjs','scripts/comunicacao-source.cjs','scripts/fixtures/comunicacao-content.cjs','scripts/fixtures/comunicacao-learning.cjs','scripts/fixtures/comunicacao-lista-map.cjs','scripts/fixtures/comunicacao-lista-extraida.txt','centro_estudo/psiex_resumo.html','centro_estudo/psiex_treino.html','centro_estudo/psiex_simulador.html'];
  for(const f of files){const dest=path.join(temp,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,f),dest);}
  fs.mkdirSync(path.join(temp,'docs'));
  execFileSync(process.execPath,[path.join(temp,'scripts/build-comunicacao.cjs')]);
  const generated=fs.readFileSync(path.join(temp,'centro_estudo/comunicacao-no-fitness_resumo.html'),'utf8');
  assert.equal(generated.match(/<main[\s\S]*?<\/main>/)[0],summary.match(/<main[\s\S]*?<\/main>/)[0]);
  assert.equal(read(file),bankBefore);
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
