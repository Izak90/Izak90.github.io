# Designações oficiais e ligações assíncronas
## Goal
Completar as 12 ligações fornecidas e disponibilizar a correspondência dos 27 nomes do site com as designações/códigos do programa.
## Current state
Registo central com 27 UC, 17 teóricas e cinco ligações assíncronas. Programa 2026/2027 disponível localmente em Downloads.
## Constraints
Manter nomes/URLs existentes e stack estática. Fonte das designações: programa, p. 10. Ligações Campus fornecidas pelo utilizador, sem inferir acesso autenticado ou importar conteúdos. Não alterar ranking local.
## Plan
1. Acrescentar metadados opcionais officialCode/officialTitle ao registo e adaptador.
2. Atualizar 12 URLs e mostrar lista de correspondência no Curso, com pesquisa pelos nomes oficiais e códigos.
3. Atualizar cache e documentação; validar registo, ligações e browser.
## Validation
Validador, testes do registo e navegador: 27 correspondências, exemplo de Aplicações Digitais, 17 ligações, ausência de UC teóricas sem ligação, pesquisa e ecrã estreito.
## Progress
- [x] Conferir programa e registo.
- [x] Implementar.
- [x] Validar.
## Decisions
Campos opcionais mantêm compatibilidade. Lista de correspondência usa o registo central e preserva as designações oficiais sem renomear as UC do site.
## Result
As 17 UC teóricas têm ligação assíncrona; as 12 fornecidas foram copiadas exatamente. Curso disponibiliza as 27 correspondências numa lista expansível, alimentada pelo registo; pesquisa por designação oficial/código funciona em Curso, Estudo e Agenda. SW v37.

Validação estática sem erros/avisos (45 HTML, 1017 referências locais, 90 ficheiros offline). 52 testes do registo/validador aprovados; 15 verificações no navegador aprovadas, cobrindo correspondências, código UC00205, exemplo de Aplicações Digitais, 17 ligações, zero ligações teóricas em falta, pesquisa/estado vazio e larguras 320/390/1280 px. O primeiro ensaio de texto foi corrigido para expandir o painel antes de medir o texto visível. Nenhum acesso autenticado ao Campus ou publicação remota efetuado.
