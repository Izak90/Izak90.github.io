const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const source = html.slice(html.indexOf('        function gradeDeadlineBadge('), html.indexOf('        function assessmentBadge('));
function render(today, dates, published = false) {
    const context = { simulatedDateISO: today, rawSchedule: dates.map(date => ({ module: 'UC', type: 'exame', date })), moduleConfig: { UC: published ? { resultsPdf: './pauta.pdf' } : {} }, formatIsoToDMY: date => date.split('-').reverse().join('/') };
    vm.createContext(context);
    vm.runInContext(source, context);
    return { badge: context.gradeDeadlineBadge('UC'), context };
}
test('21 dias: em falta, último dia e atraso', () => {
    assert.match(render('2026-12-15', ['2026-12-02']).badge, /Faltam 8 dias/);
    assert.match(render('2026-12-22', ['2026-12-02']).badge, /Falta 1 dia/);
    assert.match(render('2026-12-23', ['2026-12-02']).badge, /Prazo termina hoje/);
    assert.match(render('2026-12-24', ['2026-12-02']).badge, /1 dia de atraso/);
    assert.match(render('2026-12-25', ['2026-12-02']).badge, /2 dias de atraso/);
});
test('última avaliação, ano novo e mudança da hora', () => {
    assert.match(render('2026-12-15', ['2026-12-01', '2026-12-12']).badge, /02\/01\/2027/);
    assert.match(render('2026-11-02', ['2026-10-12']).badge, /Prazo termina hoje/);
});
test('não mostrar avaliações futuras, do próprio dia ou pendentes', () => {
    assert.equal(render('2026-12-02', ['2026-12-02']).badge, '');
    assert.equal(render('2026-12-01', ['2026-12-02']).badge, '');
    const { context } = render('2026-12-15', []);
    context.rawSchedule.push({ module: 'UC', type: 'exame', date: '2026-12-01', pending: true });
    assert.equal(context.gradeDeadlineBadge('UC'), '');
});
test('pauta publicada dispensa contagem de atraso', () => {
    const { badge } = render('2026-12-15', ['2026-10-07'], true);
    assert.match(badge, /Notas publicadas/);
    assert.doesNotMatch(badge, /atraso|Prazo das notas/);
});
test('estado presente nas três listas de UC', () => {
    assert.equal(html.split('${gradeDeadlineBadge(item.name)}').length - 1, 3);
});
