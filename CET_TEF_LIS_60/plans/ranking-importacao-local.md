# Ranking com importação local
## Goal
Integrar o cálculo existente na aba Estágio com importação explícita e apresentação consistente.
## Current state
Ferramenta e notas existentes numa pasta ignorada pelo Git; sem ligação pública.
## Constraints
Sem publicação de notas, pedidos de rede com dados, execução de ficheiros importados ou armazenamento persistente. Stack estática e pt-PT.
## Plan
1. Reutilizar o motor de cálculo sem dados e aceitar JSON ou o invólucro legado de notas.js, analisado com JSON.parse.
2. Criar secção recolhida, modelo fictício, importação, pesquisa, ponderação, exportação e limpeza de sessão.
3. Atualizar SW e verificar cálculo, privacidade, erros, apresentação móvel e offline.
## Validation
Testes do cálculo/importador e navegador com dados fictícios; validação estática e confirmação de exclusão dos ficheiros reais.
## Progress
- [x] Inspeção da ferramenta e das instruções locais.
- [x] Implementação.
- [x] Validação.
## Decisions
Ranking provisório, sem confirmação de elegibilidade. Dados apenas em memória até limpar ou recarregar. Formato legado aceite sem eval/script. Modelo com dados fictícios; nunca incluir notas reais no precache ou nos assets.
## Result
Secção recolhida «Ranking local» na aba Estágio, com layout comum, importação explícita, pesquisa, pressupostos de ponderação, detalhes por aluno/UC, exportação CSV e limpeza da sessão. JSON e formato legado são analisados sem execução de código. Dados não persistidos e removidos também no pagehide para evitar reexposição via bfcache.

Cinco testes unitários passaram, cobrindo formatos, código inválido, empates, médias parciais, ponderação e validação. Teste de navegador passou para importação, pesquisa, exportação completa, isolamento dos filtros de entidades, ausência de pedidos de rede e escritas em localStorage nas operações do ranking, limpeza/recarregamento, HTML malicioso apresentado como texto, modos claro/escuro em 320/390/1280 px e importação offline. Validador estático sem erros/avisos; teste das entidades passou. Compatibilidade conferida com o ficheiro local existente (49 alunos, quatro UC), comparando os dois modos com o motor original, sem copiar notas para ficheiros públicos.

SW v40 acrescenta apenas assets/ranking.js, assets/ranking-import.js e data/estagio/ranking-modelo.json (dados fictícios). ranking-local/notas.js continua ignorado pelo Git, sem ligação HTML, fetch ou inclusão no precache.
