# Pauta de Ética e ranking local
## Goal
Ligar a pauta de Ética à UC e integrar os resultados no ranking local.
## Current state
PDF fornecido em data/pautas; ranking-local/notas.js contém quatro pautas e está ignorado pelo Git.
## Constraints
Preservar PDF e resultados anteriores; dados do ranking apenas no ficheiro local existente.
## Plan
1. Associar resultsPdf à UC e incluir PDF no cache v46.
2. Extrair linhas pelo número de aluno, preservar campos em branco e integrar a quinta pauta sem duplicar UC.
3. Validar dados, estatísticas da pauta e cálculo do ranking.
## Validation
Validador estático, testes do ranking e comparação das contagens/estatísticas com o PDF.
## Progress
- [x] Implementar e validar.
## Decisions
Ranking provisório com peso igual por UC. Ética na componente tecnológica; 21 horas assumidas seguindo as outras UC teóricas (o programa não está disponível neste checkout para confirmação). Calendário contém 18 horas síncronas incluindo exame. As horas não afetam o modo por defeito com peso igual por UC. Notas em branco não recebem aprovação inferida.
## Result
UC ligada à pauta, filtros e prazo existentes atualizados através de resultsPdf. Ranking local: 50 alunos, cinco UC, 27 com posição comparável e 23 parciais. Extração de 50 linhas, 32 notas numéricas, 31 positivas; média 16,92, mínimo 9 e máximo 20 conferidos com a pauta. Quatro pautas anteriores preservadas. Ficheiro local continua ignorado pelo Git, sem inclusão no cache. Validador estático sem erros/avisos.
