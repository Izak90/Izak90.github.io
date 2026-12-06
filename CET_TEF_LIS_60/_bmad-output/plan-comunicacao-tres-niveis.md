---
title: 'Comunicação no Fitness: treino e simulação em três níveis'
type: feature
ticket: ''
created: '2026-12-06'
status: built
baseline_revision: '599bad5b0f65a84efa0a09fc7a3e077cf0b3b2fb'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - AGENTS.md
  - docs/CONTENT_RULES.md
  - docs/QUESTION_BANKS.md
  - docs/DESIGN_SYSTEM.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

Disponibilizar perguntas de Comunicação no Fitness em Fácil, Médio e Difícil, no treino e na simulação existentes. Seguir o contrato da aplicação: 80 perguntas por nível, 240 no total, com dois exames disjuntos de 40 por nível e os 16 temas em cada exame. Sucesso: escolher qualquer nível, responder, obter avaliação correta e rever erros exclusivamente desse nível.

## Boundaries & Constraints

**Always:** apenas os quatro PDFs de aulas e a Lista de Saberes de Comunicacao.zip como fontes; pt-PT; referência a páginas e explicação em cada pergunta; conteúdos alinhados com o resumo revisto; opções baralhadas e índices recalculados; progresso isolado por UC e dificuldade. Exame: 60 minutos, 0–20, aprovação a 9,5, sem desconto, aviso de omissões e submissão automática. Treino: confirmar antes do feedback. Manter as ressalvas das fontes e a cobertura explícita da Lista.

**Never:** acrescentar matéria externa; criar ambiguidade para aumentar dificuldade; publicar; alterar motores partilhados sem necessidade demonstrada; apagar progresso; modificar outras UCs. Preservar os IDs e dados Fácil existentes quando não houver erro de conteúdo; conservar Workbook como fluxo distinto.

## I/O & Edge-Case Matrix

| Situação | Resultado esperado | Verificação |
| --- | --- | --- |
| Selecionar nível no treino | Perguntas e indicação pertencem ao banco escolhido | Browser nos três níveis |
| Selecionar um dos seis exames | 40 perguntas, 60 min, nível correto e respostas ocultas | Browser e invariantes JSON |
| Confirmar resposta no treino | Feedback explicado só depois de confirmar | Browser |
| Errar em níveis diferentes | Filas independentes por dificuldade, sem perda das anteriores | Browser com dados prévios |
| Submeter com omissões ou prazo expirado | Aviso ou submissão automática; resultado calculado corretamente | Browser |
| Alternar nível e repetir | Banco e exame corretos em todas as repetições | Browser |
| Utilizar sem rede após atualização | Ambos os novos bancos e páginas disponíveis | Ensaio PWA com cache HTTP limpo |

</frozen-after-approval>

## Code Map

- `scripts/build-comunicacao.cjs`: atualmente gera um banco e usa páginas de Psicologia de nível único. Estender para três níveis, evitando baralhar desnecessariamente o Fácil existente.
- `scripts/fixtures/comunicacao-content.cjs`: 80 perguntas Fácil; `comunicacao-learning.cjs` e PDFs locais ajudam a conferir conceitos, sem substituir as fontes.
- `centro_estudo/cf_{treino,simulador}.html`: modelo existente de seletores e seis exames. `assets/training.js` e `simulator.js` já suportam os atributos dos três bancos e filas separadas.
- `data/ucs.json`: registo da UC tem apenas easy. `scripts/comunicacao-content.test.cjs` assume um nível e necessita de adaptação.
- `scripts/render-comunicacao-summary.cjs`: atualizar somente os textos de quantidade/níveis do guia, preservando as 80 explicações e as 108 ligações.
- `scripts/fixtures/comunicacao-saberes.json` e `comunicacao-lista-map.cjs`: matriz de 108 marcadores, incluindo entradas repetidas; associar perguntas por dificuldade sem prometer avaliação isolada de todos os componentes.
- `sw.js`: v31; acrescentar dois JSON e incrementar cache. `docs/COMUNICACAO_COVERAGE.md` e `scripts/README.md`: documentar bancos, fontes e verificações.
- PDFs/texto: `%TEMP%/academy-comunicacao-20261205-inspect/`; original `C:/Users/Lenovo/Downloads/Comunicacao.zip`.

## Tasks & Acceptance

**Execution:**
- [x] `scripts/fixtures/comunicacao-medium.cjs` e `comunicacao-hard.cjs` — escrever 80 perguntas próprias por nível, cinco por tema, e conferir chaves/distratores contra os PDFs.
- [x] `scripts/build-comunicacao.cjs` — gerar os dois novos JSON com IDs distintos e cobertura por nível; conservar Fácil quando válido; reutilizar as páginas de três níveis.
- [x] `centro_estudo/comunicacao-no-fitness_{treino,simulador}.html` e `data/ucs.json` — ligar três bancos, apresentar seletores e seis exames.
- [x] `scripts/render-comunicacao-summary.cjs`, resumo e documentação — indicar 240 perguntas/3 níveis e manter a matéria detalhada.
- [x] `sw.js` e `scripts/comunicacao-content.test.cjs` — precache, invariantes, cobertura e integração com gerador/isolamento; executar browser/PWA.

**Acceptance Criteria:**
- Quando cada banco é carregado, tem 80 perguntas únicas, quatro opções distintas e chave válida após baralhamento.
- Quando os exames são verificados, as partições 40/40 são disjuntas, incluem todas as perguntas e cobrem os 16 temas em ambos.
- Quando se compara dificuldade, Fácil pede reconhecimento, Médio interpretação/aplicação e Difícil julgamento de casos com uma única melhor resposta.
- Quando uma resposta errada é revista, a explicação identifica a distinção que torna a chave superior aos distratores, com fonte.
- Quando se consulta a Lista, as associações às perguntas dos três níveis são identificadas sem confundir cobertura temática com avaliação de cada componente.

## Implementation Notes

- 2026-12-06: três bancos integrados e gerador atualizado. Fácil preservado byte a byte, SHA256 C884748A9C35BC76710F355C2DFDF3AC12390FEACAEBDB773266BFAF8FB405D5. Resumo conserva as 80 explicações; apenas quantidades/níveis alterados. Matriz passa a associar perguntas por dificuldade.
- Revisão editorial: distratores do Médio e do Difícil afinados contra as cinco fontes; no Difícil foram revistos enunciados/alternativas e as chaves para evitar pistas sistemáticas de extensão. A extensão não certifica dificuldade: foram conferidas a chave e a distinção do distrator mais próximo.
- Verificação final: 89 testes automáticos aprovados; validador 15 bancos/45 HTML/878 referências/81 ficheiros offline, sem erros ou avisos. Browser: 115 verificações dos fluxos nativos e 45 adicionais, sem erros JavaScript. Sem servidores/watchers ativos. Relatórios temporários em %TEMP%/academy-comunicacao-20261205-verify/three-levels-core-report.json e three-levels-report.json.
- Auditoria da matriz: todos os sete cenários exercitados no browser; metadados/partições/fonte/chaves também nos testes Node. Seleção, feedback, revisão, repetição, nota, omissões e timeout cobertos nos 115 ensaios; isolamento/preservação de dados e offline nos 45 adicionais. Sem ensaio em equipamento físico.
- Teste adicional P0 de navegação do resumo reproduziu uma falha preexistente no HTML exato da revisão de base. Evidência em deferred-work.md; não altera a aprovação dos fluxos de treino/exame.

## Plan Change Log

## Review Triage Log

- 2026-12-06, quick: 0 high / 0 medium / 0 low / 0 false / 0 maybe-false. Revisão independente sem achados acionáveis. A falha de destaque do resumo encontrada no ensaio adicional foi reproduzida na revisão de base e registada separadamente como preexistente; nenhum problema das alterações ficou por corrigir.

## Design Notes

Reutilizar os seletores, cartões e motores que já funcionam em CF/PEDEx. Manter o banco Fácil existente quando conferido. Médio e Difícil devem ter enunciados diferentes, situações realistas e alternativas plausíveis; evitar que a chave se denuncie sistematicamente por ser a mais longa. IDs novos com prefixos COMM/COMD distinguem perguntas e preservam filas anteriores. Sem novas dependências na aplicação.

## Verification

- `node --test scripts/comunicacao-content.test.cjs`: três bancos, seis exames, chaves, matriz, gerador e resumo isolado aprovados.
- `node scripts/validate.cjs`: JSON/HTML/JS, registo e caminhos/precache sem erros.
- `node --test scripts/*.test.cjs`: regressões aprovadas.
- Browser: três níveis no treino, seis exames, 10/20 perguntas, feedback, filas independentes, omissões, nota, repetição e timeout; 320/390 px e temas claro/escuro.
- PWA: atualizar v31 para nova versão, conservar cache alheio e abrir treino/exames com os bancos novos offline, após limpar cache HTTP.
- Revisão editorial de cada chave e do distrator mais forte nas fontes; testes estruturais não certificam qualidade pedagógica.
