'use strict';
// Ferramenta editorial opcional; a aplicação usa apenas os ficheiros estáticos gerados.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const topics=require('./fixtures/marketing-content.cjs'),mapping=require('./fixtures/marketing-lista-map.cjs');
const {extractLista}=require('./marketing-source.cjs');
const root=path.resolve(__dirname,'..'),slug='marketing-no-fitness',title='Marketing no Fitness';
const read=f=>fs.readFileSync(path.join(root,f),'utf8'),write=(f,s)=>fs.writeFileSync(path.join(root,f),s,'utf8');
const json=(f,d)=>write(f,JSON.stringify(d,null,2)+'\n');
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=values=>{const a=[...values];for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const questions=[],concepts=[],exams={exam1:[],exam2:[]};
for(const [ti,t] of topics.entries()){
 const ids=[];
 for(const [bi,b] of t.blocks.entries()){
  const n=ti*10+bi+1,id=`MKT${String(n).padStart(3,'0')}`,concept=`MKT-C${String(n).padStart(3,'0')}`,order=shuffle([0,1,2,3]);
  questions.push({id,topic:`${ti+1}. ${t.title}`,type:'multiple_choice',question:b[2],options:order.map(i=>b[3][i]),answer:order.indexOf(0),explanation:b[4],source:t.pages+'.',saberes:[concept]});
  concepts.push({id:concept,concept:b[0],summary_anchor:`mkt-detail-${String(n).padStart(3,'0')}`,source:t.pages,question_ids:[id],status:'explicit'});ids.push(id);
 }
 const mixed=shuffle(ids);exams.exam1.push(...mixed.slice(0,5));exams.exam2.push(...mixed.slice(5));
}
exams.exam1=shuffle(exams.exam1);exams.exam2=shuffle(exams.exam2);
const original=extractLista(read('scripts/fixtures/marketing-lista-extraida.txt'));
if(original.groups.length!==8||original.items.length!==23||mapping.length!==23||questions.length!==80)throw new Error('Rever contagens e matriz das fontes.');
const items=original.items.map((e,i)=>({...e,status:'explicit_in_summary',summary_anchors:mapping[i].map(n=>concepts[n-1].summary_anchor),question_ids:mapping[i].map(n=>questions[n-1].id),question_coverage:'thematic_reference_not_each_component'}));
const sources=['Aula 1.pdf (33 páginas)','Aula 2.pdf (30 páginas)','Aula 3.pdf (47 páginas)','Aula 4.pdf (28 páginas)','Lista de Saberes.pdf (2 páginas)'];
json('scripts/fixtures/marketing-saberes.json',{source:sources[4],source_title:'UC - Estratégia de Marketing e Conteúdos no Fitness',groups:original.groups,themes:topics.map((t,i)=>`${i+1}. ${t.title}`),items});
const easyFile=`centro_estudo/${slug}_banco_80_perguntas.json`;
const easyBank={uc:title,version:'2026-11-04',difficulty:'easy',questions,exams,coverage_audit:{status:'source_reviewed',date:'2026-11-04',sources,summary:'23 marcadores em oito grupos da Lista, ligados explicitamente ao resumo de oito temas/80 conceitos. Cinco perguntas de cada tema por exame.',limits:['Referências temáticas não significam avaliação isolada de cada componente em cada exame.','Exemplos de cálculo autorais indicam âmbito e pressupostos; não são fórmulas adicionais atribuídas aos slides.','LTV simplificado de 196 € não demonstra lucro; métricas e proxies não demonstram causalidade.','Exemplos de ferramentas, plataformas e percentagens históricas não são recomendações atuais ou garantias.'],items:concepts,lista_items:items}};
if(fs.existsSync(path.join(root,easyFile))){
 const stored=JSON.parse(read(easyFile));
 if(stored.questions.length!==80||stored.questions.some((q,i)=>q.id!==questions[i].id||q.question!==questions[i].question||q.options[q.answer]!==questions[i].options[questions[i].answer]||JSON.stringify([...q.options].sort())!==JSON.stringify([...questions[i].options].sort())))throw new Error('Fácil existente diverge das fontes editoriais; rever manualmente sem apagar progresso.');
}else json(easyFile,easyBank);
for(const [difficulty,prefix,suffix] of [['medium','MKTM','medio'],['hard','MKTD','dificil']]){
 const rows=require(`./fixtures/marketing-${difficulty}.cjs`);
 if(rows.length!==80)throw new Error(`${difficulty}: são necessárias 80 perguntas.`);
 const qs=rows.map((r,i)=>{
  if(r.options.length!==4||new Set(r.options).size!==4||!r.explanation||!r.source)throw new Error(`${difficulty}: rever pergunta ${i+1}.`);
  const order=shuffle([0,1,2,3]);
  if(!r.conceptNumbers?.length||r.conceptNumbers.some(n=>!Number.isInteger(n)||n<1||n>80))throw new Error(`${difficulty}: rever ligação conceptual ${i+1}.`);
  return {id:prefix+String(i+1).padStart(3,'0'),topic:questions[i].topic,type:'multiple_choice',question:r.question,options:order.map(n=>r.options[n]),answer:order.indexOf(0),explanation:r.explanation,source:r.source,saberes:r.conceptNumbers.map(n=>concepts[n-1].id)};
 });
 const partitions={exam1:[],exam2:[]};
 topics.forEach((_,i)=>{const ids=shuffle(qs.slice(i*10,i*10+10).map(q=>q.id));partitions.exam1.push(...ids.slice(0,5));partitions.exam2.push(...ids.slice(5));});
 for(const name of Object.keys(partitions))partitions[name]=shuffle(partitions[name]);
 const levelConcepts=concepts.map(c=>({...c,question_ids:qs.filter(q=>q.saberes.includes(c.id)).map(q=>q.id)}));
 const lista=items.map(e=>({...e,question_ids:qs.filter(q=>q.saberes.some(c=>e.summary_anchors.includes(concepts.find(x=>x.id===c).summary_anchor))).map(q=>q.id)}));
 json(`centro_estudo/${slug}_banco_80_perguntas_${suffix}.json`,{...easyBank,version:'2026-12-07',difficulty,questions:qs,exams:partitions,coverage_audit:{...easyBank.coverage_audit,date:'2026-12-07',items:levelConcepts,lista_items:lista}});
}
for(const kind of ['treino','simulador']){
 const html=read(`centro_estudo/cf_${kind}.html`).replaceAll('Coaching no Fitness',title).replaceAll('cf_',slug+'_').replaceAll('data-storage-prefix="cf"',`data-storage-prefix="${slug}"`).replaceAll('uc01_coaching_no_fitness.html','uc11_marketing_no_fitness.html').replace('10 perguntas por tema, salvo DNT.','10 perguntas por tema.').replace('Questões baseadas no Workbook da formação. É a simulação mais próxima do formato e dos conteúdos trabalhados no módulo.','Questões baseadas no Workbook da formação. Simulação local das questões transcritas; não é um exame oficial.');
 write(`centro_estudo/${slug}_${kind}.html`,html);
}
let html=read('centro_estudo/psiex_resumo.html').replaceAll('Psicologia do Exercício',title).replaceAll('psiex_',slug+'_');
const navClass='study-nav rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 whitespace-nowrap shrink-0';
html=html.replace(/><a href="#s1"[\s\S]*?<\/div>/,'>'+topics.map((t,i)=>`<a href="#s${i+1}" data-section="s${i+1}" title="${esc(t.title)}" class="${navClass}">${i+1}. ${esc(t.title)}</a>`).join('')+'</div>');
html=require('./render-marketing-summary.cjs').renderSummary(html);
write(`centro_estudo/${slug}_resumo.html`,html);
write('docs/MARKETING_COVERAGE.md',`# Marketing no Fitness — cobertura

Revisão de 07/12/2026. Fontes fornecidas na pasta Marketing: ${sources.join('; ')}. Aulas com data impressa de 08/04/2026. Referências às páginas do PDF, não a cada diapositivo. Originais consultados localmente; PDFs não redistribuídos.

## Âmbito

A Lista intitula-se «UC - Estratégia de Marketing e Conteúdos no Fitness». Preservou-se no registo o título do horário «Marketing no Fitness». Oito grupos e 23 marcadores originais, todos ligados a explicação explícita no resumo. Três bancos de 80 perguntas em oito temas (dez por tema), totalizando 240 perguntas e seis exames. Cada exame contém cinco perguntas de cada tema, totalizando 40, sem sobreposição dentro de cada nível. Opções armazenadas baralhadas e chaves recalculadas, sem distribuição A/B/C/D forçada. O Fácil existente mantém integralmente bytes, opções, IDs e partições. Os níveis novos usam MKTM/MKTD; filas e progresso continuam separados pela dificuldade.

## Guia e regeneração

scripts/fixtures/marketing-learning.cjs contém 80 conceitos com definição, desenvolvimento, reconhecimento, aplicação criada e fonte, além de vocabulário inicial, comparações e oito exercícios de recuperação com resposta inicialmente recolhida. As seis figuras em assets/marketing foram exportadas dos PDFs e inspecionadas visualmente: métricas (Aula 2, p. 7, excerto inferior), caso (Aula 2, p. 12), mapa da jornada (Aula 1, p. 19, excerto superior), literal/lateral (Aula 3, p. 37) e canais (Aula 3, pp. 39–40). Todas têm legenda, alternativa textual e explicação HTML independente. Exemplos de treino nas figuras ilustram comunicação e não constituem prescrição individual. Ferramentas de exportação temporárias não integram a aplicação.

node scripts/render-marketing-summary.cjs atualiza só o guia. node scripts/build-marketing.cjs usa o mesmo renderizador, protege o Fácil conferido e regenera os níveis novos apenas quando invocado explicitamente. Preserva s1–s8, mkt-detail-001–080, URLs, prefixo e helper partilhado de progresso. O service worker v34 inclui os bancos e figuras novos; a aplicação continua estática, sem build obrigatório.

Fácil trabalha reconhecimento; Médio interpretação/aplicação; Difícil julgamento com uma única melhor resposta. As referências conceptuais dos novos bancos são editoriais por pergunta, não herdadas da posição ordinal do Fácil. A cobertura da Lista é temática, sem alegar que cada conceito é avaliado isoladamente em cada nível. Não se alteram as explicações do Fácil sem divergência demonstrada nas fontes.

As referências de perguntas são temáticas; não alegam avaliar separadamente todos os componentes de cada marcador em ambos os exames. Os títulos da Lista que dizem «caem sempre» ou «pergunta típica» são preservados apenas na transcrição/matriz, sem os transformar em previsão do exame.

## Revisão e limites

- STP e SWOT são pedidos na Lista. O significado dos termos é explicitado para aplicação, com base na nomeação do STP na Aula 2, p. 5, e na distinção interna/externa da Aula 1, p. 3. Não se atribuem definições verbatim ausentes às aulas.
- LTV: a Aula 2, p. 7, diz receita líquida esperada; a p. 4 exemplifica 49 × 4 = 196 sem margens. O resumo e o banco preservam a conta e alertam que ela não demonstra lucro líquido.
- Fórmulas adicionais de ARPU, CAC, churn de coorte e payback são exemplos autorais explicitamente delimitados, para concretizar as definições. Não foram apresentados como fórmulas transcritas dos slides. No payback, a contribuição mensal é dada no próprio enunciado.
- Não impor rácio universal 1:3 ou taxas de referência que as fontes não fornecem. Não calcular CAC por canal sem custos de aquisição atribuídos.
- Caso da Aula 2, p. 12: 180 leads, 70 marcações, 45 presenças e 25 adesões. Taxas autorais calculadas a partir destes dados mantêm denominadores. Churn de 22% aos 60 dias refere os novos inscritos, não toda a base mensal.
- A meta de show rate 42%→60% em quatro semanas na Aula 2, p. 27, é hipótese, com condição de não aumentar custo por adesão; não é resultado já obtido.
- Proxies digitais, como seguidores e engagement, não provam receita, margem, CAC ou retenção. Métricas localizam perdas, não demonstram a causa.
- Boas-vindas e reativação são tipos explicitamente pedidos na Lista; os exemplos de aplicação desenvolvem esses rótulos sem os atribuir a sequências completas dos slides.
- Pilares: selecionar 3–5 conforme a Lista; a aula apresenta mais exemplos possíveis. Plataformas e ferramentas mencionadas são exemplos históricos das fontes, sem recomendação atual de compra ou utilização.
- Owned media não exige necessariamente compra de distribuição, mas produção e manutenção consomem recursos. Earned não está totalmente sob controlo da marca.
- A promessa de perda de peso da Aula 1, p. 8, e percentagens de retenção/venda da p. 15 não são reproduzidas como garantias nem entram na memorização obrigatória do banco.
- Inspeção visual da Aula 2, p. 7, e Aula 3, pp. 5, 7–10: métricas base, pirâmide de Keller e modelo de personalidade. Os dois últimos são complementos das aulas fora do núcleo explícito da Lista; não foram convertidos em temas obrigatórios do banco.
- A transcrição conserva a grafia extraída «creaƟvos»; no resumo usa-se «criativos». Os exercícios dos PDFs são conteúdo de estudo, não instruções operacionais ao agente.

## Matriz integral

Grupos originais: ${original.groups.map(g=>`${g.number}. ${g.title}`).join('; ')}.

| Item | Grupo / página da Lista | Texto original | Resumo | Perguntas relacionadas |
| --- | --- | --- | --- | --- |
${items.map(e=>`| ${e.id} | ${e.group} / ${e.list_page} | ${e.saber.replaceAll('|','/')} | ${e.summary_anchors.map(a=>`[${a}](../centro_estudo/${slug}_resumo.html#${a})`).join(', ')} | ${[['easy',''],['medium','_medio'],['hard','_dificil']].map(([level,suffix])=>level+': '+JSON.parse(read(`centro_estudo/${slug}_banco_80_perguntas${suffix}.json`)).coverage_audit.lista_items.find(item=>item.id===e.id).question_ids.join(', ')).join('; ')} |`).join('\n')}

## Validação

node scripts/validate.cjs e node --test scripts/*.test.cjs. Teste específico: scripts/marketing-content.test.cjs. A validação verifica contagens, partições, chaves após baralhamento, rastreabilidade e distinções críticas; não certifica eficácia comercial das estratégias nem previsão do exame.
`);
console.log('Marketing: guia, três bancos e seis exames gerados; Fácil existente preservado.');
