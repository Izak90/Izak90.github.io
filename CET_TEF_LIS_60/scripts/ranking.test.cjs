const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ranking = require('../assets/ranking.js');
const fixture = () => JSON.parse(fs.readFileSync(path.join(__dirname,'../data/estagio/ranking-modelo.json'),'utf8'));
test('JSON e formato legado são lidos como dados, incluindo BOM', () => {
    const text=JSON.stringify(fixture());
    assert.deepEqual(ranking.parse('\uFEFF'+text),fixture());
    assert.deepEqual(ranking.parse('globalThis.NOTAS_ESTAGIO = '+text+';'),fixture());
    assert.deepEqual(ranking.parse('globalThis.NOTAS_ESTAGIO = '+text),fixture());
});
test('código adicional, expressões e formatos inválidos são rejeitados sem execução', () => {
    for (const text of ['globalThis.executed=true;', 'globalThis.NOTAS_ESTAGIO = '+JSON.stringify(fixture())+';globalThis.executed=true;', 'globalThis.NOTAS_ESTAGIO = {version:1};','null','[]','{}']) assert.throws(()=>ranking.parse(text));
    assert.equal(globalThis.executed,undefined);
});
test('empates mantêm posição; resultados em falta não valem zero nem recebem posição', () => {
    const output=ranking.calculate(fixture());
    assert.deepEqual(output.complete.map(r=>[r.id,r.position,r.average]),[['1',1,17],['2',1,17]]);
    assert.equal(output.partial[0].average,12);
    assert.equal(output.partial[0].position,null);
    assert.equal(output.partial[0].completed,1);
});
test('ponderação por horas e componentes usa pesos normalizados', () => {
    const data=fixture();
    data.units[0].hours=42;
    assert.ok(Math.abs(ranking.calculate(data,'hours').complete[0].average-(50/3))<1e-10);
    data.units[0].component='geral_cientifica';
    assert.ok(Math.abs(ranking.calculate(data).complete[0].average-(16*10+18*55)/65)<1e-10);
});
test('dados inconsistentes falham antes de calcular', () => {
    for (const mutate of [d=>d.students.push(d.students[0]), d=>d.units.push(d.units[0]), d=>d.units[0].hours=0, d=>d.units[0].component='estagio', d=>d.units[0].results['1'].grade=21, d=>d.units[0].results['1'].grade=null, d=>d.units[0].results['1'].grade=12.34, d=>d.units[0].results['999']={grade:10,status:'Aprovado'}]) {
        const data=fixture(); mutate(data); assert.throws(()=>ranking.calculate(data));
    }
});
