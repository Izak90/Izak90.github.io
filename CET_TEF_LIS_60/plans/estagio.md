# Aba Estágio
## Goal
Disponibilizar regras do estágio e todas as entidades fornecidas, com pesquisa e filtros combináveis.
## Current state
Aplicação estática com Agenda, Estudo e Curso; documentos fornecidos na pasta Downloads.
## Constraints
pt-PT, fontes da Fitness Academy, sem framework; preservar navegação e suporte offline.
## Plan
1. Extrair a tabela por posição das colunas e conservar código/página de origem e PDFs.
2. Adicionar aba, regulamento colapsado, pesquisa e seleção múltipla de distritos/localidades, vagas e favoritos.
3. Atualizar precache, verificar dados, navegação, filtros e funcionamento offline.
## Validation
Validador estático e verificações de extração; ensaio em navegador móvel e desktop.
## Progress
- [x] Inspeção da aplicação e leitura das fontes.
- [x] Implementação e validação.
## Decisions
400 horas em até 6 meses; vagas indicativas, sem inferir serviços ou horários não publicados. Favoritos locais ajudam a escolher quatro preferências sem constituir candidatura.
## Result
Revisão de apresentação: escala alinhada com Curso/Estudo, campos e ações compactos, pesquisa nas opções geográficas, etiquetas removíveis, ordenação e cartões com detalhes recolhidos. SW v39 atualiza o conjunto de recursos existente.

1467 entidades, com contagem conferida por dois métodos de extração e códigos únicos. Resumo com páginas de origem; PDFs originais incluídos. SW v38 inclui os cinco novos recursos offline.

Validador estático: zero erros e avisos. Teste de navegador: navegação direta e entre abas, informação colapsada, seleção múltipla, pesquisa sem acentos, vagas, favoritos persistentes, paginação, estado vazio, larguras de 320/390/1280 px e recarregamento offline com acesso aos dois PDFs.

Uniformizadas as variantes Açores S.Miguel/São Miguel, Santarem/Santarém e R. A. da Madeira/Madeira. Três distritos corrigidos pela localidade, conservando districtSource e aviso visível: 1001410 (Santa Maria da Feira → Aveiro), 177063 (Sesimbra → Setúbal; localidade Quinta do Conde), 1003160 (Station Base Unipessoal Lda → Setúbal; localidade Sines). Dois registos não indicam localidade; dois apresentam «Aguarda Abertura» em vez de número de vagas. Sem fusão de entidades com nomes iguais e códigos distintos. Nomes e contactos incompletos na fonte mantêm referência ao PDF.
