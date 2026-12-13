# Validação da ACADEMY

Curso e estágio: `python -m pip install pypdf` e `python scripts/build-internship-ranking.py` regeneram a página e o CSV das quatro pautas locais. `python scripts/test_internship_ranking.py` verifica a transcrição, equivalências, faltas, reprovações, médias e empate. O relatório distingue 28 alunos com quatro UC aprovadas e 21 com dados incompletos; não determina elegibilidade administrativa. Os critérios e as páginas das fontes estão em `ranking-estagio.html`; hashes e contagens em `docs/INTERNSHIP_RANKING_AUDIT.json`. Ao acrescentar pautas de outras componentes, rever a fórmula e os critérios antes de adaptar o gerador.

`node scripts/course-ranking-browser.cjs` (Playwright instalado separadamente, `PLAYWRIGHT_MODULE`/`BROWSER_PATH` opcionais) verifica os filtros de avaliação do Curso com pesquisa/estado, as 12 ligações assíncronas em falta, ranking, fontes e ecrãs de 320/390/1280 px e offline. O teste bloqueia a resolução do domínio do logótipo externo para não depender da sua disponibilidade.

Marketing: `node --test scripts/marketing-content.test.cjs` confere os oito grupos/23 marcadores originais, 80 perguntas, exames 40/40 com cinco perguntas de cada tema em ambos, chaves após baralhamento e distinções de métricas/causalidade. Matriz: `docs/MARKETING_COVERAGE.md`. Browser: definir `$env:P0_UCS="marketing-no-fitness"` e executar `node scripts/p0-smoke.cjs core`. Regeneração editorial opcional: `node scripts/build-marketing.cjs`; volta a baralhar opções e exames, sem constituir um passo necessário à execução da aplicação.

Ética e Deontologia: `node --test scripts/etica-content.test.cjs` confere os 40 itens originais da Lista, 80 perguntas/16 temas, as chaves após baralhamento e distinções críticas (DT/TEF, títulos, documentos, regiões, piscinas e seguros). Matriz: `docs/ETICA_COVERAGE.md`. Browser: definir `$env:P0_UCS="etica-e-deontologia-no-fitness"` e executar `node scripts/p0-smoke.cjs core`. Regeneração editorial opcional: `node scripts/build-etica.cjs`; volta a baralhar opções e partições, não é um passo necessário para executar a aplicação.

Comunicação no Fitness: `node --test scripts/comunicacao-content.test.cjs` verifica o banco 80/40/40, os 16 temas e a matriz dos 108 marcadores da Lista original, incluindo repetições e entradas-mãe. Verifica também as distinções e ressalvas críticas das fontes. Matriz: `docs/COMUNICACAO_COVERAGE.md`. Para os fluxos no navegador: `P0_UCS=comunicacao-no-fitness` com `node scripts/p0-smoke.cjs core` (PowerShell: definir `$env:P0_UCS`). A ferramenta editorial opcional `node scripts/build-comunicacao.cjs` regenera os quatro ficheiros de estudo e a matriz a partir de `scripts/fixtures/comunicacao-content.cjs`, baralhando novamente opções e partições; a aplicação não requer este passo.

Executar a partir da raiz (Node.js 18+; sem instalar pacotes):

```powershell
node scripts/validate.cjs
```

O comando não altera ficheiros, não acede à rede e não requer browser nem build. Pode ser executado de outra pasta usando o caminho absoluto do script.

- Código 0: sem erros; avisos são permitidos.
- Código 1: erro de validação ou execução.
- Código 2: argumento desconhecido.
- `node scripts/validate.cjs --json`: relatório estruturado com erros, avisos, diagnósticos e contagens.
- `node --test scripts/validate.test.cjs`: testes do próprio validador; alterações simuladas ficam em pastas temporárias, removidas no fim.

## Verificações

Bancos descobertos em `centro_estudo/*_banco_*.json`: JSON válido; UC/versão; campos das perguntas; 80 perguntas; IDs e enunciados únicos (normalização Unicode, espaços e maiúsculas/minúsculas); quatro opções distintas; answer inteiro 0–3; exames 40/40, IDs conhecidos e únicos, sem sobreposição, união igual ao banco; temas obrigatórios nos dois exames.

`scripts/validation-topics.json` contém os temas obrigatórios por UC. É independente das perguntas e dos exames, para detetar um tema removido do banco inteiro. A lista inicial corresponde aos temas atuais inspecionados. Ao acrescentar uma UC ou alterar a organização dos temas, atualizar esta lista com base na auditoria dos materiais. Não constitui prova de cobertura pedagógica da Lista de Saberes.

HTML: caminhos href/src e data-bank-file; IDs duplicados; fragmentos locais. As rotas do índice são reconhecidas pela declaração literal mainTabsList. URLs literais HTML/JSON/JS/CSS em JavaScript também são verificadas, incluindo os mapas de UC do índice. Compilação estática dos scripts inline e ficheiros .js sem os executar. Manifest: JSON e caminhos locais.

SW: extração estática das listas literais CORE_URLS/OPTIONAL_URLS; existência dos caminhos; entradas repetidas; inclusão das páginas/JSON do Centro de Estudo, páginas Workbook, assets CSS/JS e ficheiros da shell. `./` e `./index.html` são entradas de cache distintas e válidas. Documentação, scripts de QA e a política de temas não são recursos da aplicação e não precisam de precache.

## Avisos e limites

Distribuição A/B/C/D é apenas informativa, mesmo que todas as respostas usem a mesma letra. O validador não consegue provar que as opções foram baralhadas ou que o índice corresponde pedagogicamente à resposta correta.

Metadados de dificuldade legados/ausentes geram avisos; a aplicação atual configura os bancos pelos atributos HTML e nomes fixos dos ficheiros. Não são alterados automaticamente. Ausência de coverage_audit também gera aviso.

A verificação de links é estática: URLs externos não são consultados; URLs interpolados não são resolvidos e aparecem como diagnóstico quando encontrados. O leitor HTML cobre os atributos usados neste projeto; não substitui um validador completo de HTML. A extração do precache exige listas literais: se a arquitetura mudar, adaptar o validador. Não verifica instalação PWA, mudança da versão do cache em Git, cores, interações ou comportamento offline real.

Para fluxos de browser/mobile/offline, usar `scripts/p0-smoke.cjs` (Playwright instalado separadamente; consultar `plans/p0-stabilisation.md`).

## Registo central (P2)
O comando também valida `data/ucs.json` quando presente: schema partilhado, caminhos dos quatro fluxos, banco por UC/dificuldade, bancos não registados e inclusão do JSON no precache. O leitor é partilhado com o browser (`assets/uc-registry.js`).

Regressões: `node --test scripts/validate.test.cjs scripts/uc-registry.test.cjs`. Browser: `node scripts/p2-smoke.cjs` com as mesmas variáveis Playwright/Chrome do P0. Cobre falha de carregamento/repetição, Agenda, cartões/filtros/pesquisa/metadata e overflow em quatro larguras. `node scripts/p0-smoke.cjs pwa` verifica atualização v22→v23 e offline sob o subdiretório de alojamento.

## Conteúdo PEDEx
`node --test scripts/pedex-content.test.cjs` compara os 71 subtópicos extraídos da Lista fornecida com a matriz de cobertura, verifica âncoras, IDs e fontes dos três bancos e os 11 temas nos seis exames. Integração completa: `node --test scripts/validate.test.cjs scripts/uc-registry.test.cjs scripts/pedex-content.test.cjs`. A revisão semântica de chaves/distratores permanece humana, apoiada nas fontes; os testes não a certificam.

## Conteúdo CF
`node --test scripts/cf-content.test.cjs` compara os 20 itens finais extraídos da Lista (17 entradas principais) com a matriz, âncoras e IDs/fontes dos três bancos. Verifica os 12 temas em cada um dos seis exames e distinções do BEAR/SMART. A revisão semântica continua a exigir consulta das fontes.

## Conteúdo PEVS
`node --test scripts/pevs-content.test.cjs` compara os 31 itens finais/hierarquia da Lista extraída com a matriz, verifica 45 âncoras, três bancos e oito temas em cada exame, além de regressões de polarização, dados agregados e risco cardiovascular versus limiar de diabetes. Integração: `node --test scripts/*.test.cjs`. Referências são temáticas para entradas compostas; testes estruturais não certificam semântica de todos os componentes.

## Comunicação no Fitness

`node scripts/build-comunicacao.cjs` gera as páginas e bancos Fácil/Médio/Difícil (80 por nível, 240 no total, seis exames de 40). Reutiliza os seletores CF e os motores partilhados. Conserva o JSON Fácil existente, incluindo opções, exames e IDs COM; novos IDs COMM/COMD mantêm a revisão de erros separada por dificuldade. As opções novas são baralhadas e a chave recalculada, sem distribuição de letras forçada.

As quatro aulas e a Lista fornecidas em Comunicacao.zip são as únicas fontes. Fixtures editoriais `comunicacao-medium.cjs`/`comunicacao-hard.cjs` usam chave na primeira opção, explicação da distinção e página do PDF. A matriz dos 108 marcadores conserva `question_ids` Fácil por compatibilidade e acrescenta `question_ids_by_difficulty`; cobertura temática de componentes compostos não significa avaliação isolada de todos. Ver `docs/COMUNICACAO_COVERAGE.md`.

`node --test scripts/comunicacao-content.test.cjs` verifica três bancos, chaves após baralhamento, 16 temas nos seis exames, matriz integral, registo/HTML/precache e geração isolada sem alterar bancos. `node scripts/render-comunicacao-summary.cjs` atualiza só o guia e preserva os três bancos. Integração: `node scripts/validate.cjs` e `node --test scripts/*.test.cjs`. Verificação estrutural não certifica qualidade pedagógica; revisão de chaves/distratores é feita contra as fontes. Service worker v32 inclui os dois novos JSON.

## Psicologia do Exercício
`node --test scripts/psiex-content.test.cjs` verifica 51 itens, referências de resumo/perguntas/fontes, invariantes 80/40/40, os 11 temas em ambos os exames e configuração dos motores. Matriz: `docs/PSIEX_COVERAGE.md`.
Para focar os fluxos nativos no browser em PowerShell: `$env:P0_UCS="psiex"; node scripts/p0-smoke.cjs`. Sem P0_UCS, verifica as quatro UC nativas. A fase PWA confirma v22→v23 e todas as páginas offline.
# Marketing: guia e três níveis

`node scripts/render-marketing-summary.cjs` atualiza apenas o resumo de Marketing a partir de `marketing-learning.cjs`, conservando os três bancos e exames. `node scripts/build-marketing.cjs` gera páginas e bancos Médio/Difícil, preservando integralmente o Fácil existente conferido contra o editorial; divergências exigem revisão manual. As opções novas são baralhadas e as chaves recalculadas.

`node --test scripts/marketing-content.test.cjs` verifica 23 marcadores, 80 conceitos, três bancos, seis exames, chaves, recursos offline e regeneração em pasta temporária. Complementar com `node scripts/validate.cjs`, testes gerais e fluxos browser/PWA. A [matriz de Marketing](../docs/MARKETING_COVERAGE.md) documenta as cinco fontes, figuras e limites pedagógicos; testes estruturais não certificam qualidade didática.
