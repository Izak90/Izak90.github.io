/* Progress records only explicit study actions, never scores. */
(function (root) {
  'use strict';
  const PREFIX = 'cet_study_progress_v1:';
  let problem = '';
  const listeners = new Set();
  const loadedCatalogs = new Map();
  const catalogKey = (uc, kind, difficulty) => JSON.stringify([uc, kind, difficulty]);
  const id = value => String(value);
  const ids = values => [...new Set(values.map(id))];
  function identity(url) {
    return String(url).split(/[?#]/)[0].split('/').pop().replace(/_(resumo|treino)\.html$/, '');
  }
  function empty() { return {version: 1, summary: {catalog: [], done: []}, training: {}}; }
  function validPart(part) {
    return part && Array.isArray(part.catalog) && Array.isArray(part.done) &&
      [...part.catalog, ...part.done].every(value => typeof value === 'string');
  }
  function notify() { listeners.forEach(fn => fn()); }
  function fail(message) { problem = message; notify(); }
  function read(uc) {
    try {
      const raw = root.localStorage.getItem(PREFIX + uc);
      if (!raw) return empty();
      const value = JSON.parse(raw);
      if (value.version !== 1 || !validPart(value.summary) || !value.training ||
          typeof value.training !== 'object' || Array.isArray(value.training) ||
          !Object.entries(value.training).every(([key, part]) => ['easy','medium','hard'].includes(key) && validPart(part))) throw Error('invalid');
      return value;
    } catch (error) {
      problem = 'Não foi possível ler o progresso guardado. O progresso indisponível foi reposto; confirma as tuas marcações.';
      return empty();
    }
  }
  function update(uc, change, clearProblem = true) {
    const value = read(uc);
    if (change(value) === false) return false;
    try { root.localStorage.setItem(PREFIX + uc, JSON.stringify(value)); }
    catch (error) { fail('Não foi possível guardar o progresso neste navegador. Esta alteração não foi guardada.'); return false; }
    if (clearProblem) problem = '';
    notify();
    return true;
  }
  function part(value, kind, difficulty) {
    return kind === 'summary' ? value.summary : value.training[difficulty];
  }
  function catalog(uc, kind, difficulty, values) {
    const next = ids(values);
    loadedCatalogs.set(catalogKey(uc, kind, difficulty), next);
    const current = part(read(uc), kind, difficulty);
    if (current && JSON.stringify(current.catalog) === JSON.stringify(next)) return true;
    return update(uc, value => {
      const previous = part(value, kind, difficulty);
      const entry = {catalog: next, done: previous ? previous.done : []};
      if (kind === 'summary') value.summary = entry;
      else value.training[difficulty] = entry;
    }, false);
  }
  function mark(uc, kind, difficulty, question, done = true) {
    return update(uc, value => {
      const previous = part(value, kind, difficulty);
      const catalog = loadedCatalogs.get(catalogKey(uc, kind, difficulty)) || previous?.catalog;
      if (!catalog?.includes(id(question))) {
        fail('Não foi possível guardar esta marcação: o tema ou pergunta não pertence ao conteúdo carregado.');
        return false;
      }
      const entry = {catalog, done: previous ? previous.done : []};
      if (kind === 'summary') value.summary = entry;
      else value.training[difficulty] = entry;
      entry.done = done ? ids([...entry.done, question]) : entry.done.filter(item => item !== id(question));
    });
  }
  function stats(uc, kind, difficulty, subset) {
    const entry = part(read(uc), kind, difficulty);
    const currentCatalog = loadedCatalogs.get(catalogKey(uc, kind, difficulty)) || entry?.catalog || [];
    const catalog = currentCatalog.filter(item => !subset || ids(subset).includes(item));
    const done = entry ? catalog.filter(item => entry.done.includes(item)) : [];
    return {total: catalog.length, count: done.length, done, pending: catalog.filter(item => !done.includes(item))};
  }
  function message() { return problem || 'Guardado neste navegador'; }
  function notice(element) {
    element.textContent = message();
    element.classList.toggle('progress-warning', Boolean(problem));
  }
  const api = {identity, catalog, mark, stats, read, message, notice,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }, PREFIX};
  if (root.addEventListener) ['storage','pageshow','focus'].forEach(event => root.addEventListener(event, notify));
  if (typeof module !== 'undefined') module.exports = api;
  else root.StudyProgress = api;
})(typeof window !== 'undefined' ? window : globalThis);
