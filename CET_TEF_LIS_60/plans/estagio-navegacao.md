# Estágio na navegação das UC
## Goal
Manter Agenda, Estudo, Estágio e Curso nas barras de navegação das páginas de UC.
## Current state
23 páginas nativas têm apenas três ligações; a aba existe apenas na barra principal.
## Constraints
Preservar estilo, ordem, caminhos e seleção de Estudo; sem alterar motores ou conteúdo das UC.
## Plan
1. Acrescentar ligação Estágio antes de Curso nas barras existentes.
2. Conferir os geradores e atualizar a versão da cache offline.
3. Validar todas as páginas, navegação e acesso offline.
## Validation
Validador estático e navegador nas 23 páginas, com resolução do destino e verificação a 320px.
## Progress
- [x] Causa identificada.
- [x] Correção e validação.
## Decisions
Usar a mesma classe da ligação Curso e o ícone de mala da barra principal. Geradores reutilizam os templates HTML existentes.
## Result
23 páginas nativas corrigidas (resumos, treinos e simuladores). As quatro ligações mantêm a ordem Agenda, Estudo, Estágio, Curso. Geradores de Comunicação, Ética e Marketing reutilizam as páginas CF/PSIEX já corrigidas. SW v43 atualiza as páginas em cache, sem alterar a estratégia network-first.

Validador estático sem erros/avisos. Teste scripts/uc-navigation-smoke.cjs passou nas 23 páginas: presença/ordem, clique para a aba Estágio, ausência de overflow a 320px e acesso offline às páginas e ao destino.
