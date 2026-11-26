# CV de Isaac Lopes

Página estática bilingue para GitHub Pages, sem serviços externos em tempo de execução.

- Português: `index.html?lang=pt`
- Inglês: `index.html?lang=en`
- Versão para candidatura: `index.html?lang=pt&view=cv` ou `index.html?lang=en&view=cv`
- PDFs: `pdf/Isaac_Lopes_CV_PT.pdf` e `pdf/Isaac_Lopes_CV_EN.pdf`

## Atualizar o conteúdo e os PDFs

1. Editar as duas traduções em `content.js`, fonte comum do site e do currículo.
2. Na pasta `CV`, executar `npm ci`.
3. Executar `npx playwright install chromium` se não houver Chromium do Playwright nem Microsoft Edge disponível.
4. Executar `npm run pdf` e incluir os dois PDFs atualizados no mesmo commit do conteúdo.

No PowerShell com execução de scripts desativada, usar `npm.cmd` e `npx.cmd`.

Os downloads são ficheiros PDF pré-gerados: não exigem instalação de dependências por parte do visitante. A opção de impressão gera a mesma estrutura completa no idioma selecionado, independentemente dos filtros ou da cronologia aberta no site. No diálogo do browser, escolher A4, guardar como PDF e desativar cabeçalhos/rodapés para não acrescentar URL e data.

## Estrutura para leitura por ATS

CV de duas páginas A4, numa única coluna, com texto selecionável, contactos no corpo do documento e títulos convencionais. Sem fotografias, gráficos de competências ou tabelas. Inclui resumo, competências, realizações, experiência por ordem cronológica inversa, formação e certificações. A leitura varia conforme o sistema ATS; não há garantia universal de classificação ou parsing.

A primeira página reúne o resumo, as competências e as duas funções Java mais recentes. A segunda continua a experiência e apresenta realizações, certificação e formação. Cada função identifica empregador, cliente e datas; a função interna da Universidade EDP identifica a entidade. O site apresenta as duas experiências recentes abertas e o download do PDF junto à apresentação inicial.

As realizações não incluem métricas não fornecidas. A versão/data/identificador da certificação OCA não foram indicados. O cargo mais recente mantém a data «Fev 2025 – Presente» do CV fornecido.
