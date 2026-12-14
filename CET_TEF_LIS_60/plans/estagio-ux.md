# Revisão UX da aba Estágio
## Goal
Mostrar entidades no primeiro ecrã, facilitar a seleção e preservar a leitura.
## Current state
Topo e filtros ocupam o primeiro ecrã; favoritos sem ordem e ranking sem aluno destacado.
## Constraints
Layout e stack existentes, dados de ranking só na sessão, sem alterar cálculo académico.
## Plan
1. Recolher ferramentas/filtros, mostrar contagens, avisos e ações de recuperação.
2. Preservar cartões abertos; adicionar quatro preferências ordenadas e exportáveis.
3. Destacar aluno escolhido no ranking e validar filtros, acessibilidade e offline.
## Validation
Testes de navegador com dados fictícios e validador estático; verificar primeira entidade visível e 320/390/1280px em ambos os temas.
## Progress
- [x] Inspeção.
- [x] Implementação e validação.
## Decisions
Favoritos permanecem ilimitados; quatro preferências são uma lista separada, ordenada e local. «A minha posição» é uma seleção apenas da sessão, sem persistir identidade ou notas.
## Result
Revisão pedida pelo utilizador: três botões na mesma grelha, com painéis mutuamente exclusivos como Contactos/Documentos do Curso, reutilizando toggleInfoGroup. Regulamento e Ranking, Favoritos e Documento original ficam recolhidos por defeito. Cabeçalho «Filtros» seguido diretamente de pesquisa com indicação no placeholder. SW v42.

Verificados os três painéis fechados inicialmente, exclusividade ao abrir e fecho ao voltar a clicar, bem como a preservação do comportamento do Curso. Testes de UX, entidades e ranking passaram; validação estática sem erros/avisos. Inspeção visual a 390×844: primeira entidade aos 537px, cartão completo acima da barra inferior.

Ferramentas reunidas num bloco recolhido; pesquisa visível e filtros recolhidos com contagem de seleções. Primeira entidade começa a cerca de 686px em viewport de 390×844, visível acima da barra inferior (antes: 808px). Contagens geográficas consideram o distrito selecionado antes dos restantes filtros, com explicação no atributo title. Aviso explícito de localidades removidas e ações de recuperação sem apagar a pesquisa.

Favoritos e alterações de preferências preservam cartões abertos e a posição do cartão de referência. Estrelas, etiquetas e controlos de ordenação têm área mínima de 44px. Quatro preferências independentes dos favoritos, persistidas em cet_estagio_preferencias_v1, com limite, remoção, ordenação por botões e exportação CSV. CSV protege texto interpretável como fórmula. O aluno escolhido em «A minha posição» é destacado e continua visível no resumo mesmo quando a pesquisa oculta a linha; seleção apagada com as notas.

Passaram os testes de entidades, ranking e UX, incluindo preservação de leitura, limite/ordenação/exportação/persistência das preferências, avisos e recuperação, 320/390/1280px em claro/escuro e funcionamento offline. Cinco testes unitários de cálculo/importação passaram. Validador sem erros/avisos. SW v41 atualiza os recursos existentes.
