# Página de ranking na raiz da aplicação
## Goal
Mover a página para ranking.html na raiz de CET_TEF_LIS_60 e os restantes ficheiros para ranking/, incluindo-os no Git conforme pedido.
## Current state
Página e dados em ranking-local/, ignorados pelo Git.
## Constraints
Preservar notas e cálculo. Atualizar caminhos e instruções de utilização.
## Plan
1. Renomear a pasta e mover index.html para ranking.html.
2. Corrigir caminhos do motor e dados e retirar exclusão do Git.
3. Validar HTML/JS, leitura de dados e inclusão no Git.
## Validation
Validador estático, cálculo com dados existentes e verificação dos caminhos.
## Progress
- [x] Implementar e validar.
## Decisions
Raiz significa a raiz da aplicação CET_TEF_LIS_60. O pedido autoriza incluir notas.js no Git. Página independente da importação manual na aba Estágio; sem alterações a esse fluxo.
## Result
ranking.html na raiz da aplicação, motor/notas/instruções em ranking/. Exclusão retirada do .gitignore e ficheiros visíveis como não rastreados, prontos para inclusão no próximo commit. Caminhos e cálculo confirmados: cinco UC, 50 alunos, 27 completos. JavaScript válido, validador estático sem erros/avisos e git diff --check aprovado. Sem publicação remota.
