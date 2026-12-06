# Comunicação no Fitness em três níveis

## Goal
Implementar `_bmad-output/plan-comunicacao-tres-niveis.md`, única fonte de intenção: 240 perguntas, treino em três níveis e seis exames.

## Current state
Fácil tinha 80 perguntas e dois exames; motores CF já suportavam três níveis. Fontes locais: quatro aulas e Lista fornecidas em Comunicacao.zip.

## Constraints
pt-PT, fontes exclusivas, 16 temas por exame, 40/40 disjuntos, conservar Fácil e progresso, Workbook distinto, sem publicação ou novas dependências na aplicação.

## Plan
1. Ler os quatro documentos de contexto e as cinco fontes extraídas.
2. Escrever 80 casos de aplicação Médio e 80 de julgamento Difícil, cinco por tema.
3. Estender gerador/matriz e reutilizar páginas CF; conservar JSON Fácil existente.
4. Atualizar registo, quantidades do guia, documentação e precache v32.
5. Conferir chaves/distratores e executar testes, validador e browser/PWA.

## Validation
`node --test scripts/comunicacao-content.test.cjs`, `node scripts/validate.cjs`, `node --test scripts/*.test.cjs`; browser/PWA independente pelo agente principal, com atualização real v31→v32, HTTP cache limpo e cache alheia conservada.

## Progress
- [x] Contexto e fontes lidos; âmbito confirmado.
- [x] Integração dos três níveis e seis exames.
- [x] Fácil preservado: SHA256 C884748A9C35BC76710F355C2DFDF3AC12390FEACAEBDB773266BFAF8FB405D5.
- [x] Matriz de 108 marcadores por dificuldade, sem confundir associação temática e avaliação individual.
- [x] Primeira validação: 89 testes aprovados, 15 bancos/45 HTML/81 ficheiros offline, zero erros/avisos.
- [x] Revisão final dos distratores Difícil e nova geração.
- [x] Browser/PWA e encerramento de processos.

## Decisions
Usar fixtures corretas-primeiro e baralhamento criptográfico já existente, recalculando índices. A matriz mantém `question_ids` Fácil para compatibilidade e acrescenta `question_ids_by_difficulty`. O banco Fácil pré-existente não é reescrito. As páginas usam os seletores CF e a descrição Workbook anterior de Comunicação, sem comparações não sustentadas. Nenhum motor partilhado foi alterado.

## Result
Implementação concluída localmente. Última geração: 89 testes aprovados; 15 bancos, 45 HTML, 878 referências e 81 ficheiros offline, sem erros/avisos. Browser na versão final: 115 verificações dos fluxos nativos e 45 verificações adicionais de filas, progresso prévio, quatro larguras/dois temas, atualização real v31→v32, cache alheia e offline com cache HTTP limpo. Sem erros JavaScript; servidores e browsers de verificação encerrados.

Um teste adicional de destaque dos temas do resumo falha igualmente no HTML anterior do commit 599bad5b0f65a84efa0a09fc7a3e077cf0b3b2fb. Registado em `_bmad-output/deferred-work.md`, fora dos fluxos de perguntas. Sem publicação nem ensaio em equipamento físico.
