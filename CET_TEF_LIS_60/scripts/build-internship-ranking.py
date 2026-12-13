"""Gerador editorial: python -m pip install pypdf; python scripts/build-internship-ranking.py.

A aplicação serve apenas os ficheiros estáticos resultantes; não precisa de Python.
"""
import csv
import hashlib
import io
import json
import re
from decimal import Decimal
from html import escape
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
SOURCES = [
    ('PEVS', 'UC02027', 'PautaFinal_PEVS_CET_LIS_60.pdf'),
    ('CF', 'UC02031', 'PautaFinal_CF_CET_LIS_60.pdf'),
    ('PedEx', 'UC02029', 'PautaFinal_PedEx_CET_LIS_60.pdf'),
    ('PSIEX', 'UC02028', 'PautaFinal_PSIEX_CET_LIS_60.pdf'),
]


def read_roster(path):
    rows = {}
    for page in PdfReader(path).pages:
        for line in page.extract_text(extraction_mode='layout').splitlines():
            match = re.match(r'^\s*(\d{5})\s+(.+?)\s*$', line)
            if not match:
                continue
            number, body = match.groups()
            parts = re.split(r'\s{2,}', body.strip())
            name, *cells = parts
            grade = None
            if cells and re.fullmatch(r'\d{1,2},\d', cells[0]):
                grade = Decimal(cells.pop(0).replace(',', '.'))
            status = ' | '.join(cells) or 'Sem classificação publicada'
            assert number not in rows, f'Aluno repetido: {number}'
            assert grade is None or 0 <= grade <= 20
            assert grade is None or status in ('Aprovado', 'Equivalência', 'Exame 2ª Época'), (number, grade, status)
            rows[number] = {'name': name, 'grade': grade, 'status': status}
    assert rows, f'Nenhuma linha extraída: {path}'
    return rows


def calculate(records):
    """UC concluídas = aprovação/equivalência explícita; ausência nunca vale zero."""
    grades = [r['grade'] for r in records if r['grade'] is not None
              and r['grade'] >= Decimal('9.5') and r['status'] in ('Aprovado', 'Equivalência')]
    return sum(grades) / len(grades) if grades else None, len(grades)


def display(value):
    return '—' if value is None else f'{value:.3f}'.replace('.', ',')


def main():
    rosters = [read_roster(ROOT / 'data/pautas' / file) for _, _, file in SOURCES]
    students = []
    for number in sorted(set().union(*(set(r) for r in rosters)), key=int):
        records = [r.get(number, {'name': '', 'grade': None, 'status': 'Não consta da pauta'}) for r in rosters]
        # A identificação é sempre o número: há grafias diferentes do mesmo nome nas pautas.
        name = next(r[number]['name'] for r in reversed(rosters) if number in r)
        average, count = calculate(records)
        students.append({'number': number, 'name': name, 'records': records, 'average': average, 'count': count})
    complete = sorted((s for s in students if s['count'] == 4), key=lambda s: (-s['average'], int(s['number'])))
    partial = sorted((s for s in students if s['count'] != 4), key=lambda s: int(s['number']))
    previous, position = None, None
    for i, student in enumerate(complete, 1):
        if student['average'] != previous:
            position = i
        student['position'] = position
        previous = student['average']
    for student in partial:
        student['position'] = None

    output = io.StringIO(newline='')
    writer = csv.writer(output, delimiter=';', lineterminator='\n')
    writer.writerow(['Posição provisória', 'Número', 'Nome', *[a for a, _, _ in SOURCES],
                     'UC aprovadas nas 4 pautas', 'Média das UC aprovadas', *[a + ' — situação' for a, _, _ in SOURCES]])
    for s in complete + partial:
        writer.writerow([s['position'] or '', s['number'], s['name'],
                         *[str(r['grade']).replace('.', ',') if r['grade'] is not None else '' for r in s['records']],
                         s['count'], str(s['average']).replace('.', ',') if s['average'] is not None else '',
                         *[r['status'] for r in s['records']]])
    (ROOT / 'data/ranking-estagio.csv').write_text(output.getvalue(), encoding='utf-8-sig')

    def table(group, ranked):
        body = []
        for s in group:
            cells = ''.join(f'<td>{escape(str(r["grade"]).replace(".", ",")) if r["grade"] is not None else "—"}<small>{escape(r["status"])}</small></td>' for r in s['records'])
            body.append(f'<tr><td>{s["position"] or "—"}</td><th scope="row">{escape(s["name"])}<small>N.º {s["number"]}</small></th>{cells}<td>{s["count"]}/4</td><td>{display(s["average"])}</td></tr>')
        return '<div class="table-scroll" role="region" aria-label="' + ('Ranking provisório' if ranked else 'Dados incompletos') + '" tabindex="0"><table><caption>' + ('Alunos com as quatro UC aprovadas' if ranked else 'Sem posição comparável — dados incompletos ou UC por concluir') + '</caption><thead><tr><th scope="col">Pos.</th><th scope="col">Aluno</th>' + ''.join(f'<th scope="col">{a}</th>' for a, _, _ in SOURCES) + '<th scope="col">Aprovadas</th><th scope="col">Média' + ('' if ranked else ' parcial') + '</th></tr></thead><tbody>' + ''.join(body) + '</tbody></table></div>'

    sources_html = ''.join(f'<li><a href="./data/pautas/{file}">{a} — {code}, 21 h (pauta PDF)</a></li>' for a, code, file in SOURCES)
    page = '''<!doctype html>
<html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0f172a"><title>Ranking provisório para estágio — CET TEEF LIS 60</title><link rel="stylesheet" href="./assets/app.css"><link rel="stylesheet" href="./assets/course-ranking.css"></head>
<body><main><a href="./index.html#curso">← Voltar ao Curso</a><h1>Ranking provisório para estágio</h1>
<p>Turma CET TEEF LIS 60 · cálculo elaborado em 13/12/2026 · quatro pautas de 1.ª época, exames de 07 a 29/10/2026.</p>
<aside><strong>Ordenação académica parcial — não confirma colocação nem elegibilidade.</strong> Faltam pautas de outras UC e validação das condições administrativas. A ordenação oficial usa as UC concluídas na data da notificação das colocações.</aside>
<h2>Critério de cálculo</h2><p>O regulamento de estágio, p. 7, ponto 3 (também no programa, p. 29), prevê a média ponderada das UC concluídas, baseada na fórmula da nota final. O programa, p. 39, define: <strong>0,10 × CFGC + 0,55 × CFT + 0,35 × CFCT</strong>.</p>
<p>As quatro UC com pauta disponível pertencem à Formação Tecnológica e têm 21 horas cada (programa, p. 10). Neste conjunto, a média normalizada é <strong>(PEVS + CF + PedEx + PSIEX) / 4</strong>. O fator 0,55 é comum e cancela na normalização. Não se atribui zero à formação geral/científica nem ao estágio, cujas notas não estão disponíveis. A regra de ponderação interna das componentes não é explicitada nos documentos consultados; as quatro cargas horárias iguais não alteram este cálculo.</p>
<p>Contam apenas notas ≥ 9,5 com situação «Aprovado» ou «Equivalência». Faltas, reprovações e células vazias permanecem identificadas, sem nota inventada. A união das pautas é feita pelo número de aluno. A posição é atribuída apenas a alunos com as quatro UC aprovadas, usando médias sem arredondamento; os valores apresentados têm três casas decimais. Empates partilham a posição, sem critério de desempate identificado nos documentos; dentro de cada empate, a apresentação segue o número de aluno, sem prioridade adicional.</p>
<p>Alunos com menos de quatro UC aprovadas surgem separadamente, por número, com a média das UC aprovadas disponíveis. Essa média parcial não é comparável com a dos alunos com quatro UC. A ausência de classificação não permite concluir desistência, reprovação ou exclusão do curso.</p>
<h2>Condições de acesso por confirmar</h2><p>Regulamento, pp. 6–7: aprovação em pelo menos 70% das UC concluídas à data da colocação, cumprimento da assiduidade, apreciação positiva da coordenação e ausência de prestações pendentes. Não é possível confirmar estes requisitos com as quatro pautas. Preferências e vagas também condicionam a colocação; a entidade pode adotar entrevista e/ou apreciação do currículo.</p>
<p><a href="./data/ranking-estagio.csv" download>Descarregar notas e situações (CSV)</a></p>
'''
    page += f'<h2>Ordenação provisória — {len(complete)} alunos</h2>' + table(complete, True)
    page += f'<h2>Dados incompletos — {len(partial)} alunos</h2>' + table(partial, False)
    page += '<h2>Fontes</h2><ul>' + sources_html + '<li><a href="./data/documentos/programa-formacao-2026-2027.pdf">Programa de Formação 2026/2027 (PDF)</a> — pp. 10, 21–22, 28–29 e 39.</li><li><a href="./data/documentos/regulamento-estagio-2026-2027.pdf">Regulamento de Estágio 2026/2027 (PDF)</a> — pp. 6–7.</li></ul><p>Este relatório deve ser atualizado quando forem disponibilizadas novas pautas ou classificações de outras épocas. Os dados não dependem da data simulada da Agenda.</p></main></body></html>'
    (ROOT / 'ranking-estagio.html').write_text(page, encoding='utf-8')
    audit = {'generatedOn': '2026-12-13', 'complete': len(complete), 'partial': len(partial),
             'sources': [{'file': file, 'rows': len(roster), 'sha256': hashlib.sha256((ROOT / 'data/pautas' / file).read_bytes()).hexdigest()} for (_, _, file), roster in zip(SOURCES, rosters)]}
    (ROOT / 'docs/INTERNSHIP_RANKING_AUDIT.json').write_text(json.dumps(audit, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(audit, ensure_ascii=False))
    for s in complete[:5]:
        print(s['position'], s['number'], s['name'], display(s['average']))


if __name__ == '__main__':
    main()
