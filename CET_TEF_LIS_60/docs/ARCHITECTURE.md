# Architecture

## Stack
- HTML5
- vanilla JavaScript
- shared CSS
- Tailwind CSS via CDN
- Font Awesome via CDN
- Inter / Google Fonts
- JSON content
- localStorage
- service worker + manifest
- static hosting compatible
- no required framework/build step

## Expected tree
CET_TEF_LIS_60/
  assets/
    app.css
    study.css
    study.js
    training.css
    training.js
    simulator.css
    simulator.js
  centro_estudo/
    <uc>_resumo.html
    <uc>_treino.html
    <uc>_simulador.html
    <uc>_banco_80_perguntas*.json
  simuladores/
    index.html
    uc01_...html ... uc17_...html
  index.html
  manifest.json
  plano.html
  plano_mj.html
  sw.js

## Shared responsibilities

Navegação das UC (SW v43): as 23 páginas nativas em centro_estudo incluem Agenda, Estudo, Estágio e Curso, com Estudo ativo. A ligação Estágio aponta para ../index.html#estagio. Os geradores reutilizam estas páginas como templates. scripts/uc-navigation-smoke.cjs confere presença, ordem, destino, largura de 320px e funcionamento offline em todas as páginas.

UX de Estágio (SW v41): regulamento/ranking e filtros recolhidos, com pesquisa de entidades sempre visível. Favoritos usam `cet_estagio_favoritos_v1`; a seleção ordenada de até quatro preferências usa `cet_estagio_preferencias_v1`, apenas no navegador, com exportação CSV. Nenhuma destas listas constitui candidatura. O ranking permite escolher um aluno para destacar «A minha posição» apenas na sessão; limpar/pagehide remove também essa identidade. O cálculo académico não foi alterado. `scripts/estagio-ux-smoke.cjs` verifica a apresentação compacta, preservação da leitura, seleções e recuperação dos filtros.

Ranking na aba Estágio: `assets/ranking.js` contém o cálculo académico provisório e validação/importação; `assets/ranking-import.js` apresenta os resultados com o estilo de `assets/estagio.css`. A secção começa recolhida e vazia. A seleção explícita de um ficheiro lê JSON ou o invólucro legado `globalThis.NOTAS_ESTAGIO = <JSON>;` com JSON.parse, sem execução de código. As notas permanecem apenas em memória, sem rede, localStorage, IndexedDB ou caches; limpar, recarregar ou pagehide removem os resultados. A exportação CSV é uma transferência local solicitada pelo utilizador. A ferramenta não confirma elegibilidade ou colocação oficial.

SW v40 inclui os dois scripts e `data/estagio/ranking-modelo.json`, que contém apenas dados fictícios. Os ficheiros reais em `ranking-local/` continuam ignorados pelo Git e não são carregados pela aplicação. Testes: `node --test scripts/ranking.test.cjs` e `scripts/ranking-smoke.cjs` com Playwright opcional.
app.css: base variables, safe areas, focus/touch, shell.
study.css/js: summary cards, topic nav, theme, search, dynamic sticky offsets, active-topic logic.
training.css/js: active recall UI/engine, bank loading, difficulty, localStorage errors.
simulator.css/js: exam UI/engine, bank loading, timer, nav, score, correction.

Prefer UC-specific config through data-* attributes, not UC-name branching in shared JS.

Example:
<body
 data-bank-file="./pevs_banco_80_perguntas.json"
 data-bank-file-medium="./pevs_banco_80_perguntas_medio.json"
 data-bank-file-hard="./pevs_banco_80_perguntas_dificil.json"
 data-storage-prefix="pevs">

localStorage keys must be namespaced by UC and difficulty.

## Persistent study progress

`assets/study-progress.js` is loaded before the summary/training engines and by the study centre. Version 1 records use `cet_study_progress_v1:<native-page-prefix>`; identity comes from the existing summary/training URL, including `psiex`, `fe` and `ag`, rather than the registry slug or the legacy result storage prefix.

Each record separates summary topic IDs from training question IDs by difficulty. Catalogues are registered when content loads; counts intersect saved actions with the current catalogue. Unvisited content has unknown totals and appears as «por iniciar». Summary actions are manual and reversible; training records each confirmed question, including incorrect answers, once per level, before a session finishes. These counts do not measure mastery, calendar completion, exam results or the error queue, and old results do not backfill progress. Clearing errors/results keeps its existing meaning.

Storage is local to this browser, without account or device synchronisation. Invalid records recover to an empty state and display a warning; a failed write retains the stored state and displays a warning. A shared subscription refreshes views after actions, `storage`, `pageshow` and focus, including history/bfcache returns. Native page generators retain the helper through their existing page templates. SW v33 precaches the helper with the existing network-first policy so the same actions work offline after installation.

PWA: preserve network-first unless explicitly changed. Verify precache paths exist before shipping. SW v26 also precaches the explicitly listed CDN dependencies and caches requested Inter/Font Awesome fonts. Other external services are not intercepted. Cache cleanup is restricted to cet-tef caches.

Agenda: daily class notifications are opt-in and use the browser Notification API at/after 07:00 Europe/Lisbon while the app is open, or when it is opened later that day. They summarize that day's scheduled events (excluding `furo`) once per Lisbon date. This is best-effort only: without a push backend, the app cannot wake while closed, and browsers may throttle background pages. The service worker displays the notification and opens `#agenda` when it is clicked.

Exam timers use an absolute deadline and resynchronise on visibility/pageshow/focus and before interactions. Workbook simulators retain proportional duration and embedded data; their controls lock after submission.

Study shell heights are measured and observed with ResizeObserver. Topic observer margins and CSS scroll margins follow those measurements.

## Registry contract
- `data/ucs.json`: `{version: 1, ucs: [...]}`; see [registry guide](../data/README.md).
- `assets/uc-registry.js`: shared browser/Node validation, HTTP loading with a 10-second timeout, ordering and compatibility adapters.
- `index.html`: fetch registry, then refresh Estudo/Curso/session metadata; no duplicate authored UC maps. Retry preserves tab/search/filter state. Counts are unknown while data is unavailable.
- Existing native study pages keep data-* bank configuration; Workbook index stays static during this incremental migration.
- SW v20 adds `./data/ucs.json` and `./assets/uc-registry.js`. Cache membership is still manual; generation from registry is deferred. P1 checks registry schema, referenced local paths, bank filenames/registration and precache inclusion.

PEDEx usa as três dificuldades nos atributos data-* e no registo. SW v21 adiciona os bancos PEDEx Médio/Difícil ao precache; configuração da estratégia permanece network-first.

CF também usa três dificuldades nos mesmos motores/atributos. SW v22 inclui os dois novos bancos CF; existem nove bancos nativos e 51 ficheiros locais no precache.

Psicologia usa um único banco Fácil com o slug completo no nome do JSON e prefixo psiex nas páginas/localStorage. SW v23 acrescenta as três páginas e o banco; total atual: dez bancos nativos e 55 ficheiros locais. Filtros de estado e avaliação no index são independentes e combinam-se com pesquisa.

Aulas de Grupo disponibiliza apenas o resumo em `centro_estudo/ag_resumo.html`, ligado pelo registo e com os assets partilhados. Treino e Simulações permanecem indisponíveis. SW v24 acrescenta o resumo ao precache, totalizando 56 ficheiros locais; a estratégia network-first é preservada.

Fisiologia do Exercício disponibiliza apenas `centro_estudo/fe_resumo.html`, com 22 temas baseados nas sete aulas fornecidas. A ligação é definida em `summary` no registo. A matriz e as limitações das fontes estão em `docs/FE_COVERAGE.md`. SW v25 acrescenta o HTML ao precache, totalizando 57 ficheiros locais; sem alteração dos motores ou da política de rede.

Pautas finais: campo opcional `resultsPdf` no registo/adaptador, com caminho PDF local validado. A secção Curso apresenta «Pauta final (PDF)» junto da UC, na lista geral e filtrada. Os originais de CF e PEVS ficam em `data/pautas/`; SW v26 inclui ambos, totalizando 59 ficheiros locais.

Comunicação no Fitness: páginas `centro_estudo/comunicacao-no-fitness_{resumo,treino,simulador}.html`, banco único Fácil `comunicacao-no-fitness_banco_80_perguntas.json` e prefixo de armazenamento `comunicacao-no-fitness`. Reutiliza os motores partilhados e conserva o Workbook UC05. SW v27 adiciona as três páginas e o banco; o checkout atual inclui também a pauta de Psicologia, totalizando 64 entradas locais. Matriz: `docs/COMUNICACAO_COVERAGE.md`.

Ética e Deontologia no Fitness: páginas `centro_estudo/etica-e-deontologia-no-fitness_{resumo,treino,simulador}.html`, banco único Fácil `etica-e-deontologia-no-fitness_banco_80_perguntas.json` e armazenamento `etica-e-deontologia-no-fitness`. Motores partilhados e Workbook UC15 preservados. SW v28 adiciona os quatro recursos, totalizando 68 entradas locais. Matriz: `docs/ETICA_COVERAGE.md`; ferramenta editorial opcional: `scripts/build-etica.cjs`.

Marketing no Fitness: páginas `centro_estudo/marketing-no-fitness_{resumo,treino,simulador}.html`, banco Fácil `marketing-no-fitness_banco_80_perguntas.json` e prefixo de armazenamento `marketing-no-fitness`. Oito temas, dez perguntas por tema, cinco por tema em cada exame. Motores partilhados e Workbook UC11 preservados. SW v29 acrescenta os quatro recursos, totalizando 72 entradas locais. Matriz: `docs/MARKETING_COVERAGE.md`; ferramenta editorial opcional: `scripts/build-marketing.cjs`.
