# Filtros do Curso e seriação provisória para estágio
## Goal
Listar UC teóricas sem ligação assíncrona, filtrar UC por avaliação e calcular uma ordenação auditável das quatro pautas disponíveis.
## Current state
27 UC no registo, filtro de avaliação apenas em Estudo, quatro pautas finais locais. Programa e regulamento originais em Downloads.
## Constraints
Stack estática, pt-PT, sem publicação remota. Não inferir notas em falta nem elegibilidade administrativa. Não inventar desempates. A data simulada da Agenda não determina a validade das pautas.
## Plan
1. Conferir programa pp. 10, 21–22, 28–29 e 39 e regulamento pp. 6–7.
2. Acrescentar filtros no Curso combináveis com estado e pesquisa e listagem das ligações assíncronas em falta.
3. Extrair pautas por número de aluno, preservar estados e gerar relatório/CSV e página estática com metodologia e fontes.
4. Atualizar cache, validar estática, cálculo e interações.
## Validation
Validador existente, conferência de linhas e notas dos PDFs, testes de cálculo e navegador com filtros combinados, recarregamento, ecrã estreito e página de ranking.
## Progress
- [x] Conferir fontes e critérios.
- [x] Implementar filtros e listagem.
- [x] Gerar ranking e metodologia.
- [x] Validar.
## Decisions
O programa p. 21 confirma 17 UC com exame teórico e 10 com exame prático, coincidindo com a classificação existente. Filtros referem-se à avaliação da UC, não ao formato de cada sessão. As quatro pautas são da componente tecnológica, com 21h por UC; a média normalizada é a média simples das UC aprovadas. Apenas os alunos com quatro classificações aprovadas têm posição comparável; os restantes são apresentados separadamente com médias parciais, sem posição. Equivalências com nota explícita contam como UC concluída. Sem nota não significa zero. Empates mantêm a mesma posição.
## Result
Curso com filtros Todas/Teóricas/Práticas combináveis com estado e pesquisa; lista dinâmica de 12 UC teóricas sem ligação assíncrona. Ranking ligado pelo Curso, com 28 alunos com quatro UC aprovadas e 21 sem posição comparável. CSV inclui as 49 identidades das pautas e todas as notas/situações, sem converter faltas em zeros. Primeiro lugar: Sofia Tecelão Pinto, 19,500; segundo: Isaac José do Couto Lopes, 19,250; terceiro: Fabiano Ribamar de Brito Rocha, 18,875. Médias, mínimos e máximos extraídos reproduzem os das quatro pautas. Originais do programa e regulamento copiados para data/documentos; SW v35 inclui página, CSS, CSV e documentos.

Validação: 46 HTML, 1033 referências locais e 95 ficheiros offline, zero erros/avisos; 51 testes do registo/validador; três testes Python de transcrição/cálculo; 31 verificações no navegador, incluindo filtros combinados, vazios, 28/21 alunos, empates, fontes/downloads, 320/390/1280 px e funcionamento offline. O servidor do teste foi corrigido para servir index.html também no endereço da diretoria, necessário para instalar a shell no cache; nenhuma alteração à política de rede do SW. git diff --check passou. Nenhuma publicação remota efetuada.
