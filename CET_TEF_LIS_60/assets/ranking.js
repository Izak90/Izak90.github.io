(function (root) {
  'use strict';
  const componentWeights = { geral_cientifica: 10, tecnologica: 55 };
  const componentLabels = { geral_cientifica: 'Geral e científica', tecnologica: 'Tecnológica' };
  const passed = result => result && result.grade !== null && result.grade >= 9.5 && ['Aprovado', 'Equivalência'].includes(result.status);
  function validate(data) {
    const fail = message => { throw new Error(message); };
    if (!data || data.version !== 1) fail('O ficheiro deve ter version: 1.');
    if (!['equal', 'hours'].includes(data.withinComponentWeighting)) fail('withinComponentWeighting deve ser equal ou hours.');
    if (!Array.isArray(data.students) || !data.students.length || !Array.isArray(data.units) || !data.units.length) fail('Preencha students e units.');
    const students = new Set(), units = new Set();
    for (const student of data.students) {
      if (!student || typeof student.id !== 'string' || !/^\d+$/.test(student.id) || typeof student.name !== 'string' || !student.name.trim()) fail('Aluno inválido: use id em texto e name.');
      if (students.has(student.id)) fail('Número de aluno repetido: ' + student.id);
      students.add(student.id);
    }
    for (const unit of data.units) {
      if (!unit || typeof unit.id !== 'string' || !unit.id.trim() || typeof unit.title !== 'string' || !unit.title.trim()) fail('UC inválida: preencha id e title.');
      if (units.has(unit.id)) fail('UC repetida: ' + unit.id);
      units.add(unit.id);
      if (!Object.hasOwn(componentWeights, unit.component)) fail('Componente inválida na UC ' + unit.id + ': use geral_cientifica ou tecnologica.');
      if (!Number.isSafeInteger(unit.hours) || unit.hours <= 0 || unit.hours > 10000) fail('Horas inválidas na UC ' + unit.id + '.');
      if (!unit.results || typeof unit.results !== 'object' || Array.isArray(unit.results)) fail('Faltam results na UC ' + unit.id + '.');
      for (const [id, result] of Object.entries(unit.results)) {
        if (!students.has(id)) fail('Aluno ' + id + ' da UC ' + unit.id + ' não consta de students.');
        if (!result || typeof result.status !== 'string' || !result.status.trim()) fail('Situação em falta: ' + id + ', ' + unit.id + '.');
        const grade = result.grade;
        if (grade !== null && (typeof grade !== 'number' || !Number.isFinite(grade) || grade < 0 || grade > 20 || Math.abs(grade * 10 - Math.round(grade * 10)) > 1e-8)) fail('Nota inválida: ' + id + ', ' + unit.id + '. Use 0 a 20, no máximo uma casa decimal, ou null.');
        if (['Aprovado', 'Equivalência'].includes(result.status) && (grade === null || grade < 9.5)) fail('Aprovação/equivalência sem nota válida: ' + id + ', ' + unit.id + '.');
      }
    }
    return data;
  }
  const gcd = (a, b) => b === 0n ? a : gcd(b, a % b);
  function fraction(n, d = 1n) { const g = gcd(n < 0n ? -n : n, d); return { n: n / g, d: d / g }; }
  const add = (a, b) => fraction(a.n * b.d + b.n * a.d, a.d * b.d);
  const compare = (a, b) => { const diff = a.n * b.d - b.n * a.d; return diff < 0n ? -1 : diff > 0n ? 1 : 0; };
  const value = f => f === null ? null : Number(f.n) / Number(f.d);
  function calculate(data, mode = data.withinComponentWeighting) {
    validate(data);
    if (!['equal', 'hours'].includes(mode)) throw new Error('Ponderação interna inválida.');
    const rows = data.students.map(student => {
      const groups = {}, records = data.units.map(unit => ({unit, result:unit.results[student.id] || {grade:null,status:'Não consta da pauta'}}));
      let completed = 0;
      for (const {unit, result} of records) {
        if (!passed(result)) continue;
        completed++;
        const weight = mode === 'hours' ? unit.hours : 1;
        const group = groups[unit.component] ||= {total:0n, weight:0n};
        group.total += BigInt(Math.round(result.grade * 10)) * BigInt(weight);
        group.weight += BigInt(weight);
      }
      let weighted = fraction(0n), weights = 0n;
      const componentMeans = {};
      for (const [component, group] of Object.entries(groups)) {
        const mean = fraction(group.total, group.weight * 10n), weight = BigInt(componentWeights[component]);
        componentMeans[component] = value(mean);
        weighted = add(weighted, fraction(mean.n * weight, mean.d));
        weights += weight;
      }
      const score = weights ? fraction(weighted.n, weighted.d * weights) : null;
      return {...student, records, completed, score, average:value(score), componentMeans, position:null};
    });
    const byId = (a,b) => a.id.length - b.id.length || a.id.localeCompare(b.id);
    const complete = rows.filter(r => r.completed === data.units.length).sort((a,b) => -compare(a.score,b.score) || byId(a,b));
    complete.forEach((row,i) => { row.position = i && compare(row.score,complete[i-1].score) === 0 ? complete[i-1].position : i + 1; });
    return {complete, partial:rows.filter(r => r.completed !== data.units.length).sort(byId)};
  }
  // O formato legado contém apenas uma atribuição de um objeto JSON.
  // Nunca executar texto importado, mesmo quando a extensão é .js.
  function parse(text) {
    let json = String(text).replace(/^\uFEFF/, '').trim();
    const legacy = /^globalThis\.NOTAS_ESTAGIO\s*=\s*([\s\S]*?)\s*;?\s*$/.exec(json);
    if (legacy) json = legacy[1];
    let data;
    try { data = JSON.parse(json); }
    catch (_) { throw new Error('Formato inválido. Importa um JSON ou notas.js com apenas globalThis.NOTAS_ESTAGIO = {…}; e dados JSON válidos.'); }
    return validate(data);
  }
  const api = {validate, calculate, parse, componentLabels, componentWeights};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LocalRanking = api;
})(globalThis);
