/* Importação local: apenas memória, sem rede, eval ou armazenamento persistente. */
(() => {
    'use strict';
    const $ = id => document.getElementById(`ranking-${id}`);
    let data = null, computed = null, revision = 0;
    const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const number = value => value == null ? '—' : value.toLocaleString('pt-PT', {minimumFractionDigits:3, maximumFractionDigits:3});
    function node(tag, text, className) {
        const element = document.createElement(tag);
        if (text !== undefined) element.textContent = text;
        if (className) element.className = className;
        return element;
    }
    function reset() {
        revision++;
        data = null; computed = null;
        $('results').hidden = true;
        for (const id of ['complete','partial','stats','units','complete-title','partial-title','assumption']) $(id).replaceChildren();
        $('file').value = ''; $('search').value = ''; $('error').hidden = true; $('error').textContent = '';
        $('me').replaceChildren(node('option','Escolher aluno nesta sessão…')); $('me').firstChild.value='';
        $('my-position').replaceChildren(); $('my-position').hidden=true;
        $('status').textContent = 'Nenhum ficheiro importado.';
    }
    function table(rows, caption) {
        if (!rows.length) return node('p', 'Nenhum aluno corresponde aos critérios.', 'estagio-hint');
        const region = node('div', undefined, 'ranking-table-scroll');
        region.tabIndex = 0; region.setAttribute('role','region'); region.setAttribute('aria-label',caption);
        const table = node('table');
        table.append(node('caption',caption,'ranking-sr-only'));
        const head = node('thead'), header = node('tr');
        for (const label of ['Pos.','Aluno / notas','UC','Média']) { const th = node('th',label); th.scope='col'; header.append(th); }
        head.append(header); table.append(head);
        const body = node('tbody');
        for (const row of rows) {
            const tr = node('tr'), name = node('th'); name.scope='row';
            if (row.id === $('me').value) tr.className='ranking-my-row';
            name.append(node('span',row.name), node('small',`N.º ${row.id}`));
            const details = node('details'), summary = node('summary','Ver notas'); details.append(summary);
            for (const {unit,result} of row.records) details.append(node('p',`${unit.title}: ${result.grade === null ? '—' : result.grade.toLocaleString('pt-PT')} · ${result.status}`));
            details.append(node('p',`Geral/científica: ${number(row.componentMeans.geral_cientifica)} · Tecnológica: ${number(row.componentMeans.tecnologica)}`));
            name.append(details);
            tr.append(node('td',row.position ?? '—'),name,node('td',`${row.completed}/${data.units.length}`),node('td',number(row.average)));
            body.append(tr);
        }
        table.append(body); region.append(table); return region;
    }
    function render() {
        if (!data) return;
        computed = LocalRanking.calculate(data,$('weighting').value);
        const me = [...computed.complete,...computed.partial].find(row=>row.id === $('me').value);
        $('my-position').hidden = !me;
        if (me) $('my-position').replaceChildren(node('strong',`${me.name} · ${me.position === null ? 'Sem posição comparável' : `${me.position}.º lugar provisório`}`),node('p',`${me.position === null ? 'Média parcial' : 'Média'}: ${number(me.average)} · ${me.completed}/${data.units.length} UC aprovadas. Seleção apenas nesta sessão.`,'estagio-hint'));
        const query = norm($('search').value).trim();
        const match = row => norm(`${row.name} ${row.id}`).includes(query);
        const complete = computed.complete.filter(match), partial = computed.partial.filter(match);
        $('stats').replaceChildren(...[`${data.units.length} UC`,`${data.students.length} alunos`,`${computed.complete.length} com posição`,`${computed.partial.length} sem posição`].map(text => node('span',text)));
        $('assumption').textContent = $('weighting').value === 'equal' ? 'Provisório · Peso igual por UC, pressuposto a confirmar com a coordenação.' : 'Simulação · Ponderação por horas, não confirmada para seriação oficial.';
        $('complete-title').textContent = `Ordenação provisória · ${complete.length} de ${computed.complete.length}`;
        $('partial-title').textContent = `Sem posição comparável · ${partial.length} de ${computed.partial.length}`;
        $('complete').replaceChildren(table(complete,'Alunos com todas as UC importadas aprovadas'));
        $('partial').replaceChildren(table(partial,'Alunos com dados incompletos ou UC por concluir; médias parciais'));
        $('units').replaceChildren(...data.units.map(unit => node('li',`${unit.id} · ${unit.title} · ${LocalRanking.componentLabels[unit.component]} · ${unit.hours} h · ${unit.source || 'Fonte não indicada'}`)));
        $('results').hidden = false;
    }
    $('file').addEventListener('change', async event => {
        const file = event.target.files[0]; if (!file) return;
        reset(); const current = revision;
        try {
            if (file.size > 5 * 1024 * 1024) throw new Error('O ficheiro excede o limite de 5 MB.');
            $('status').textContent = 'A ler ficheiro local…';
            const text = await file.text(); if (current !== revision) return;
            data = LocalRanking.parse(text);
            for (const student of [...data.students].sort((a,b)=>a.name.localeCompare(b.name,'pt'))) {
                const option = node('option',`${student.name} · N.º ${student.id}`);option.value=student.id;$('me').append(option);
            }
            $('weighting').value = data.withinComponentWeighting;
            render();
            $('status').textContent = `${file.name} · Data no ficheiro: ${typeof data.updatedAt === 'string' ? data.updatedAt : 'não indicada'} · Apenas nesta sessão`;
        } catch (error) {
            if (current !== revision) return;
            reset(); $('status').textContent = 'Nenhuma nota carregada.';
            $('error').textContent = `Não foi possível importar. ${error.message}`; $('error').hidden = false;
        }
    });
    $('clear').addEventListener('click', () => { reset(); $('status').textContent = 'Notas removidas da sessão. Importa novamente para consultar.'; $('file').focus(); });
    $('search').addEventListener('input',render);
    $('weighting').addEventListener('change',render);
    $('me').addEventListener('change',render);
    $('export').addEventListener('click', () => {
        if (!data || !computed) return;
        const rows = [['Posição provisória','Número','Nome',...data.units.map(u=>u.title),'UC aprovadas','Média',...data.units.map(u=>u.title+' — situação'),'Ponderação interna'], ...[...computed.complete,...computed.partial].map(row => [row.position ?? '',row.id,row.name,...row.records.map(({result})=>result.grade===null?'':String(result.grade).replace('.',',')),row.completed,number(row.average),...row.records.map(({result})=>result.status),$('weighting').value])];
        const cell = value => { let text = String(value); if (/^\s*[=+@-]/.test(text)) text="'"+text; return '"'+text.replace(/"/g,'""')+'"'; };
        const blob = new Blob(['\uFEFF'+rows.map(row=>row.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});
        const url = URL.createObjectURL(blob), anchor = node('a'); anchor.href=url; anchor.download='ranking-estagio-local.csv'; anchor.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
    // Evitar que as notas reapareçam ao regressar pelo histórico (bfcache).
    window.addEventListener('pagehide',reset);
})();
