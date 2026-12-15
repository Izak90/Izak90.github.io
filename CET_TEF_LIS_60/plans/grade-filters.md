# Filtro de notas por UC
## Goal
Filtrar o Curso por UC com ou sem notas publicadas.
## Current state
Pautas disponíveis identificadas por resultsPdf; filtros por avaliação e progresso existentes.
## Constraints
Preservar filtros, pesquisa e stack. Sem notas inclui UC ainda não avaliadas.
## Plan
1. Acrescentar Todas as notas, Com notas e Sem notas.
2. Combinar filtro com pesquisa, avaliação e progresso nas duas vistas do Curso.
3. Atualizar cache e validar.
## Validation
Validador estático e verificação funcional do filtro.
## Progress
- [x] Implementação.
- [x] Validação.
## Decisions
Com notas corresponde a pauta disponível na app, conforme o indicador existente.
## Result
Filtros todas/com/sem notas verificados por execução das funções em Node. Integração nas duas vistas do Curso confirmada. Validador estático sem erros/avisos e git diff --check aprovado. Cache v45.
