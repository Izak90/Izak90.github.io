# Marketing: execução do plano aprovado

## Goal
Executar [_bmad-output/plan-marketing-estudo-completo.md](../_bmad-output/plan-marketing-estudo-completo.md), fonte única do âmbito e critérios.

## Current state
Oito temas, 80 conceitos breves e um banco Fácil; gerador rebaralha o banco existente.

## Constraints
Preservar URLs, âncoras, IDs, progresso e o Fácil validado; usar apenas as cinco fontes fornecidas.

## Plan
1. Conferir fontes, desenvolver guia e exportar figuras.
2. Acrescentar bancos Médio/Difícil e reutilizar motores existentes.
3. Atualizar registo/offline, documentação e testes; verificar browser/PWA.

## Validation
Testes específicos e gerais, validador, regeneração isolada/completa, browser/PWA e preservação do banco Fácil.

## Progress
- [x] Plano e quatro ficheiros de contexto lidos.
- [x] Fontes extraídas e figuras relevantes inspecionadas.
- [x] Implementação integrada e verificada.

## Decisions
Autoria delimitada de fixtures delegada; integração e verificação completa mantidas pelo implementador. Ferramentas PDF instaladas apenas em pasta temporária.

## Result
Concluído em 10/12/2026, com as duas descobertas da revisão rápida corrigidas e verificação final aprovada. Estado e triagem no plano aprovado ligado acima.

## Evidência de verificação — 09/12/2026
- 8 testes específicos de Marketing e 97 testes gerais aprovados; regeneração isolada/completa em pasta temporária conserva o Fácil e produz o mesmo guia.
- Validador: 17 bancos, 45 HTML, 1015 referências locais, 90 recursos offline; zero erros e zero avisos.
- Verificação independente do agente principal: 115 verificações de treino/exames; 101 de progresso, incluindo fechar/reabrir o browser; 10 do guia; 53 de dificuldades/layout/offline.
- Browser: 320/390/768/1280 px em claro/escuro, três dificuldades, sessões 10/20/tema/erros, seis exames, omissões, nota de 9,5, repetição e timeout.
- PWA: atualização real v33→v34, cache HTTP limpa, três treinos/seis exames/seis figuras offline; cache alheia e dados anteriores de Marketing conservados.
- SHA-256 do Fácil conservado: 02E16A9106A18AC64B1C87FC601C61EDC228CDE8197784B33B26EF8EBBD156D2.
- Conferência das cinco fontes e revisão dos 80 conceitos/160 perguntas novas; distratores revistos para remover alternativas irrelevantes, comentários que denunciavam o erro e pistas artificiais de extensão. A extensão não é um critério para escolher a resposta.
- Nenhum servidor, watcher ou teste permanece ativo no implementador. Não foi criado commit nem feita publicação. Estado e revisão final ficam a cargo do agente principal.

## Verificação após revisão — 10/12/2026
Oito testes de Marketing e 97 gerais, validador e 115/101/53 verificações de browser novamente aprovados. As correções editoriais mantêm IDs, chaves, partições dos exames e o Fácil; sem descobertas adiadas. Commit local final a cargo do agente principal; sem publicação ou ensaio num dispositivo físico.
