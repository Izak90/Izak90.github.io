# Prazo de publicação de notas
## Goal
Mostrar por UC avaliada o prazo de três semanas e dias em falta ou atraso.
## Current state
Calendário central com exames teóricos/práticos e pautas opcionais no registo.
## Constraints
Stack estática, pt-PT, preservar calendário e pautas existentes.
## Plan
1. Calcular 21 dias de calendário após o último exame confirmado da UC.
2. Mostrar estado no Curso e Centro de Estudo; distinguir pautas publicadas.
3. Atualizar cache PWA e validar limites de datas e aplicação.
## Validation
Testes de limites de prazo, viragem de mês/ano e mudança de hora; validador estático.
## Progress
- [x] Implementar e validar.
## Decisions
Usar a data ativa da app; exames no próprio dia só contam no dia seguinte, conforme a classificação existente. Não inferir datas de publicação de pautas nem atraso histórico. Eventos pendentes e prazos de inscrição não são avaliações de UC.
## Result
Estado nas três listas (Centro de Estudo e vistas geral/filtrada do Curso). Cache PWA v44. Cinco testes aprovados; validador estático com 45 HTML e 1063 referências locais: zero erros/avisos. git diff --check aprovado.
