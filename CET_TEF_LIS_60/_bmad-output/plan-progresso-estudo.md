---
title: 'Progresso persistente dos resumos e do treino'
type: feature
ticket: ''
created: '2026-12-06'
status: built
baseline_revision: 'dc3185faac4dd6b8768345e98387b49a50171d79'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - AGENTS.md
  - docs/ARCHITECTURE.md
  - docs/DESIGN_SYSTEM.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

O utilizador quer sair da aplicação e voltar a reconhecer o que estudou e o que falta. Confirmou todas as UCs com resumo ou treino, marcação manual por tema/capítulo completo no resumo e registo automático por pergunta confirmada no treino, mesmo quando erra. Sucesso: marcar um tema, confirmar perguntas, fechar/reabrir e encontrar as mesmas marcas e contagens no conteúdo e na secção Estudo.

## Boundaries & Constraints

**Always:** pt-PT, componentes partilhados e persistência local neste navegador. Separar resumo, treino e dificuldades; não confundir pergunta praticada com resposta correta ou domínio da matéria. Permitir desmarcar temas. Conservar matérias, âncoras, perguntas, classificações, filas de erros e resultados existentes. UI acessível, responsiva, clara nos dois temas e disponível offline.

**Never:** exigir conta ou serviços externos; prometer sincronização entre dispositivos; marcar pela simples abertura/scroll; inferir todo o histórico anterior a partir do último resultado; misturar com conclusão das UCs pelo calendário; alterar exames ou a falha de destaque do resumo já diferida.

## I/O & Edge-Case Matrix

| Situação | Comportamento esperado |
| --- | --- |
| Marcar/desmarcar um tema e reabrir | Estado e contagem persistem; outros temas não mudam |
| Selecionar resposta sem confirmar | Pergunta ainda não conta como praticada |
| Confirmar resposta certa ou errada | Registar uma única pergunta; manter feedback e fila de erros |
| Repetir uma pergunta ou sessão incompleta | Não duplicar; conservar cada confirmação antes da saída |
| Alternar UC/dificuldade | Contagens e IDs independentes |
| Voltar ao Estudo ou outra aba | Mostrar progresso atual, incluindo retorno pelo histórico/bfcache |
| Conteúdo nunca aberto ou UC só com resumo | Mostrar por iniciar; não inventar totais nem treino indisponível |
| Armazenamento inválido/indisponível | Recuperação segura e aviso visível de falha; não fingir gravação |
| Offline depois de instalação | Mesmas marcas e controlos funcionam com recursos locais |

</frozen-after-approval>

## Code Map

- `assets/study.js`: inicializa navegação das nove páginas; temas em `.study-section` ligados a `.study-nav[data-section]`. IDs descritivos em PEVS, `s1…` nas restantes.
- `assets/training.js`: sete páginas; `confirmAnswer()` tem proteção contra dupla confirmação; `renderTopics()`, `refreshStats()` e regresso ao setup são pontos de atualização. IDs de perguntas estáveis e dificuldade ativa disponíveis.
- `index.html`: `initUCRegistry()` e `renderStudyCenter()` usam URLs do registo; atualizar cartões e retorno com pageshow/focus/storage. Filtros atuais de conclusão são do calendário, não de estudo.
- `data/ucs.json`: nove resumos e sete treinos. Slugs e prefixos diferem (Psicologia/psiex, FE, AG); identidade deve resultar das URLs existentes, sem presumir igualdade com slug.
- `centro_estudo/*_resumo.html` e `*_treino.html`: carregar helper partilhado antes dos motores. Templates dos geradores usam páginas já existentes; verificar regeneração.
- `assets/study.css`, `training.css` e `app.css`: estilos partilhados; evitar duplicação nas páginas.
- `sw.js`: v32; incluir novo helper e incrementar cache. `scripts/p0-smoke.cjs` e testes de conteúdo/validador são regressões existentes.

## Tasks & Acceptance

**Execution:**
- [x] `assets/study-progress.js` — armazenamento versionado por UC, resumo e dificuldade; leitura validada, atualização e notificação; testes próprios.
- [x] `assets/study.js`, `study.css` e páginas de resumo — controlos manuais por tema, contagem, indicação de temas feitos e ligação para continuar no primeiro pendente.
- [x] `assets/training.js`, `training.css` e páginas de treino — registar após confirmar; mostrar feitas/total por nível e tema sem alterar avaliação.
- [x] `index.html` e estilos partilhados — apresentar separadamente progresso de resumo e treino nos cartões; atualizar no regresso e entre abas.
- [x] `sw.js`, `docs/ARCHITECTURE.md`, `scripts/study-progress.test.cjs` e teste browser — cache, limites de persistência e evidência dos cenários.

**Acceptance Criteria:**
- Quando um tema é marcado ou desmarcado, o controlo é utilizável por teclado e anuncia o estado; contagem e navegação refletem-no sem ocultar a matéria.
- Quando uma pergunta é confirmada, a contagem aumenta apenas se ainda não tinha sido praticada nesse nível; sair antes de concluir a sessão não perde essa confirmação.
- Quando se volta à secção Estudo, cada UC apresenta resumo e treino feitos/por fazer separadamente; UC nunca visitada aparece por iniciar.
- Quando existe apenas resumo, o cartão não apresenta um treino fictício.
- Quando as mesmas páginas são geradas novamente, mantêm os scripts necessários e os identificadores persistidos.

## Implementation Notes

- 2026-12-07: helper partilhado, controlos manuais e progresso automático implementados nas nove páginas de resumo e sete de treino. Secção Estudo apresenta contagens separadas; IDs existentes e todos os bancos preservados. PWA v33 inclui o helper.
- Verificação final: 93 testes Node aprovados; validador 15 bancos, 45 HTML, 897 referências e 82 ficheiros offline, sem erros ou avisos. Regenerações de Comunicação, Ética e Marketing conservam o helper e os IDs.
- `node scripts/study-progress-browser.cjs`: 90 verificações aprovadas, sem erros JavaScript. Exercitados todos os cenários da matriz: nove resumos, teclado, marcação/desmarcação, primeira pendência, regresso pelo histórico, outras abas, identidades abreviadas, três dificuldades, confirmação certa/errada e repetida, erros/resultados antigos, falha de escrita, recuperação de corrupção, reinício real de navegador com perfil persistente, 320/390 px e dois temas, atualização v32→v33, cache alheia e offline com cache HTTP limpo. Relatório temporário: %TEMP%/academy-study-progress-PUEMGC/report.json. Servidores e browsers encerrados.
- O ensaio móvel revelou que o botão de instalação podia empurrar a pesquisa para fora do cabeçalho a 320 px. Correção direta: marca flexível com truncagem e controlos sem encolher. Novos controlos de marcação têm altura mínima de 44 px. Sem alterações à matéria nem ao problema de destaque anteriormente diferido.
- Após as correções da revisão: 94 testes Node e 101 verificações browser aprovados, incluindo recuperação de catálogo após falha inicial de escrita, remoção/corrupção noutra aba sem recarregar e conservação da pesquisa após focus/pageshow/storage. Relatório final: %TEMP%/academy-study-progress-Jsew3O/report.json. Validador novamente sem erros/avisos; todos os processos de verificação encerrados.

## Plan Change Log

## Review Triage Log

| Achado | Veredicto / rota | Evidência e resolução |
| --- | --- | --- |
| mark descartava ações sem catálogo persistido e reportava sucesso | medium / patch | Confirmado no retorno antecipado dentro de update: a escrita prosseguia. Catálogo carregado agora fica em memória, restaura a entrada nas ações e rejeita IDs desconhecidos; teste cobre falha inicial, recuperação, clear e corrupção. Casos equivalentes passaram também no browser. |
| Atualizar progresso descartava o filtro de pesquisa do treino | medium / patch | renderTopics substituía os botões sem aplicar o texto atual. Passa a reaplicar applySearch após renderizar; pesquisa preservada em focus/pageshow/storage nos testes browser. |

Ambos os achados corrigidos e verificados. Nada novo diferido.

## Design Notes

Reutilizar os IDs existentes. Um helper comum pode identificar a UC pelo nome da página, retirando `_resumo.html` ou `_treino.html`; o índice calcula a mesma identidade a partir das suas ligações, evitando mapas paralelos de slugs. Guardar o catálogo de IDs quando o conteúdo é visitado/carregado permite contagens no índice sem pedir todos os resumos e bancos à rede. Contagens usam apenas IDs do catálogo atual. Resumo e treino ficam separados: PEDEx tem dez secções no resumo e onze temas nos bancos, pelo que não se deve mapear por posição.

Mostrar «Guardado neste navegador». O progresso novo começa com as marcações/confirmações desta funcionalidade; os resultados antigos continuam disponíveis mas não provam quais perguntas foram praticadas. Manter a ação existente de limpar erros/resultados com o significado atual.

## Verification

- `node --test scripts/study-progress.test.cjs`: persistência, isolamento, duplicação, catálogos, dados inválidos e falhas de gravação.
- `node scripts/validate.cjs` e `node --test scripts/*.test.cjs`: caminhos, scripts, registo e regressões aprovados.
- Browser: todos os cenários da matriz; pelo menos Comunicação, PEVS (IDs descritivos), Psicologia (prefixo diferente) e FE/AG (só resumo); confirmar presença dos controlos nas nove UCs.
- Verificar teclado, 320/390 px, claro/escuro, navegação sem sobreposições e conteúdo intacto.
- PWA: atualização desde v32, novo helper em cache e progresso persistente offline com cache HTTP limpo.
