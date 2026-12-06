# Guia detalhado de Comunicação no Fitness
## Goal
Implementar `_bmad-output/plan-comunicacao-resumo-detalhado.md`, mantendo os 16 temas, 80 âncoras e cobertura dos 108 marcadores.
## Current state
Resumo breve gerado juntamente com bancos aleatorizados. Fontes locais: quatro aulas e Lista extraídas de Comunicacao.zip.
## Constraints
pt-PT, fontes exclusivamente fornecidas, exemplos criados identificados, sem publicação nem alterações ao progresso. Reutilizar shell e motores partilhados.
## Plan
1. Conferir fontes e produzir explicações independentes das perguntas.
2. Inspecionar e exportar páginas relevantes, acrescentar comparações e casos resolvidos.
3. Extrair renderizador partilhado com execução isolada, atualizar cache e documentação.
4. Verificar conteúdo, regressões, apresentação e offline.
## Validation
Testes de Comunicação, validate.cjs, todos os testes Node; verificação browser/PWA pelo agente coordenador.
## Progress
- [x] Ler plano, contexto e texto das cinco fontes.
- [x] Conteúdo e seis imagens inspecionadas; comparações HTML e três narrativas comentadas.
- [x] Renderização isolada/partilhada, cache v31 e documentação.
- [x] Conferência manual dos 108 marcadores, testes estáticos e browser/PWA.
## Decisions
Preservar o banco quando a auditoria não encontra divergência; não o regenerar ao atualizar o resumo.
## Result
Concluído em 06/12/2026. Guia com 80 conceitos (definição, desenvolvimento, reconhecimento e aplicação), 16 sínteses/perguntas/respostas recolhidas e matriz navegável dos 108 marcadores. Vocabulário inicial e exemplos fictícios Ana/Rita identificados; limites das fontes junto da matéria. Exercício final do Workbook adaptado para compromisso cumprível, sem garantia de resultado.

Verificação final: 9/9 testes de Comunicação; 89/89 testes totais; validate.cjs com 13 bancos, 45 HTML, 868 referências locais, 79 ficheiros offline, zero erros/avisos. Modo isolado preserva bancos, exames, outras páginas e matriz; gerador completo verificado em pasta temporária e comparado com a saída isolada.

O coordenador verificou 43 condições browser/PWA: quatro larguras e dois temas, navegação, respostas por teclado, imagens, atualização para v31 e conteúdo offline com cache HTTP limpo, sem erros JavaScript. O shell não tem pesquisa, pelo que esse fluxo não foi testado. Ícones/fontes externos conservam a limitação offline preexistente. Nenhuma publicação; nenhum servidor ou watcher iniciado pelo implementador.
