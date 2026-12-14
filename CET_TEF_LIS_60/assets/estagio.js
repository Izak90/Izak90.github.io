/* Diretório de estágio: dados do PDF, filtros combináveis e favoritos locais. */
(() => {
    'use strict';
    const scriptUrl = document.currentScript.src;
    const host = document.getElementById('tab-content-estagio');
    const key = 'cet_estagio_favoritos_v1';
    let entities = [], favorites = new Set(), limit = 40;
    const preferenceKey = 'cet_estagio_preferencias_v1';
    let preferences = [];
    try { const saved = JSON.parse(localStorage.getItem(preferenceKey) || '[]'); if (Array.isArray(saved)) preferences = [...new Set(saved.filter(v => typeof v === 'string'))].slice(0,4); } catch (_) { /* Recuperar uma lista inválida. */ }
    try { const saved = JSON.parse(localStorage.getItem(key) || '[]'); if (Array.isArray(saved)) favorites = new Set(saved); } catch (_) { /* Recuperar favoritos inválidos. */ }
    const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const id = e => `${e.code}:${e.page}`;
    const selected = type => [...host.querySelectorAll(`input[name="${type}"]:checked`)].map(e => e.value);
    const compare = (a,b) => a.localeCompare(b, 'pt');
    function options(type, values, keep = []) {
        const districts = selected('distritos');
        const field = type === 'distritos' ? 'district' : 'locality';
        const counts = new Map();
        entities.filter(e => type === 'distritos' || !districts.length || districts.includes(e.district)).forEach(e => counts.set(e[field],(counts.get(e[field]) || 0)+1));
        document.getElementById(`estagio-${type}`).innerHTML = values.sort(compare).map(v => `<label class="estagio-option"><input type="checkbox" name="${type}" value="${esc(v)}" ${keep.includes(v)?'checked':''}><span>${esc(v)}</span><span class="estagio-option-count" title="Entidades nesta localização, antes de pesquisa e restantes filtros">${counts.get(v) || 0}</span></label>`).join('');
        filterOptions(type);
    }
    function filterOptions(type) {
        const search = host.querySelector(`[data-option-search="${type}"]`);
        const options = [...document.getElementById(`estagio-${type}`).children];
        options.forEach(label => { label.hidden = !norm(label.textContent).includes(norm(search.value)); });
        search.closest('details').querySelector('.estagio-option-empty').hidden = options.some(label => !label.hidden);
    }
    function localities(announce = false) {
        const districts = selected('distritos'), keep = selected('localidades');
        const values = [...new Set(entities.filter(e => !districts.length || districts.includes(e.district)).map(e => e.locality))];
        options('localidades', values, keep);
        if (announce) {
            const removed = keep.filter(v => !values.includes(v));
            const notice = document.getElementById('estagio-filter-notice');
            notice.textContent = removed.length ? `Localidades removidas por não pertencerem aos distritos selecionados: ${removed.join(', ')}.` : '';
            notice.hidden = !removed.length;
        }
    }
    function link(e) {
        let value = e.contact.trim();
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return `<a href="mailto:${esc(value)}">Email</a>`;
        if (value.startsWith('www.')) value = 'https://' + value;
        try { const url = new URL(value); if (['https:', 'http:'].includes(url.protocol)) return `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">Site / contacto ↗</a>`; } catch (_) { /* Consultar original para contactos sem URL. */ }
        return '';
    }
    function card(e) {
        const saved = favorites.has(id(e));
        const vacancies = e.vacancies === null ? esc(e.vacancyNote || 'Vagas não indicadas') : `${e.vacancies} vaga${e.vacancies===1?'':'s'} indicativa${e.vacancies===1?'':'s'}`;
        const preference = preferences.indexOf(id(e));
        return `<article class="estagio-card" data-entity="${esc(id(e))}">
            <div class="estagio-card-heading"><div><h3>${esc(e.name)}</h3><p>${esc(e.locality)} · ${esc(e.district)}</p></div><button class="estagio-star touch-active" type="button" data-favorite="${esc(id(e))}" aria-pressed="${saved}" aria-label="${saved?'Retirar':'Guardar'} ${esc(e.name)} nos favoritos">${saved?'★':'☆'}</button></div>
            <div class="estagio-card-bottom"><span class="estagio-badge">${vacancies}</span><div class="estagio-links">${link(e)}</div></div>
            <button type="button" class="estagio-preference-add" data-preference="${esc(id(e))}" aria-pressed="${preference >= 0}">${preference >= 0 ? `${preference+1}.ª preferência · Retirar` : 'Adicionar às 4 preferências'}</button>
            <details><summary>Detalhes e fonte</summary><p>Código ${esc(e.code)}${e.districtCorrected ? ` · Distrito corrigido pela localidade; na fonte: ${esc(e.districtSource)}` : ''}</p>${!link(e) && e.contact ? `<p>Contacto na fonte: ${esc(e.contact)}</p>` : ''}<a href="./data/estagio/entidades.pdf#page=${e.page}" target="_blank" rel="noopener">Ver no PDF · p. ${e.page}</a></details>
        </article>`;
    }
    function activeFilters(districts, places) {
        const chips = [];
        for (const [type, values] of [['distritos',districts],['localidades',places]]) {
            values.forEach(value => chips.push(`<button type="button" class="estagio-chip" data-remove-type="${type}" data-remove-value="${esc(value)}" aria-label="Remover ${esc(value)}">${esc(value)} <span aria-hidden="true">×</span></button>`));
        }
        for (const control of ['estagio-vagas','estagio-favoritos']) {
            const input = document.getElementById(control);
            if (input.type === 'checkbox' ? input.checked : input.value !== 'all') {
                const label = input.type === 'checkbox' ? 'Só favoritas' : input.selectedOptions[0].textContent + ' · vagas';
                chips.push(`<button type="button" class="estagio-chip" data-remove-control="${control}" aria-label="Remover filtro ${esc(label)}">${esc(label)} <span aria-hidden="true">×</span></button>`);
            }
        }
        document.getElementById('estagio-active-filters').innerHTML = chips.join('');
        const count = districts.length + places.length + Number(document.getElementById('estagio-vagas').value !== 'all') + Number(document.getElementById('estagio-favoritos').checked);
        document.getElementById('estagio-filter-total').textContent = count ? `· ${count} ativo${count===1?'':'s'}` : '· Sem filtros ativos';
    }
    function render(preserve = false) {
        const list = document.getElementById('estagio-results');
        const open = new Set([...list.querySelectorAll('article:has(details[open])')].map(e => e.dataset.entity));
        const anchor = preserve && [...list.children].find(e => e.getBoundingClientRect().bottom > document.querySelector('header').getBoundingClientRect().bottom);
        const anchorTop = anchor && anchor.getBoundingClientRect().top;
        const anchorId = anchor && anchor.dataset.entity;
        const districts = selected('distritos'), places = selected('localidades');
        const query = norm(document.getElementById('estagio-search').value).split(/\s+/).filter(Boolean);
        const vacancies = document.getElementById('estagio-vagas').value;
        const onlyFavorites = document.getElementById('estagio-favoritos').checked;
        const results = entities.filter(e => (!districts.length || districts.includes(e.district)) && (!places.length || places.includes(e.locality)) && (!onlyFavorites || favorites.has(id(e))) && (vacancies === 'all' || (vacancies === 'unknown' ? e.vacancies === null : e.vacancies !== null && e.vacancies >= Number(vacancies))) && query.every(q => norm(`${e.name} ${e.code} ${e.locality} ${e.district}`).includes(q)));
        const sort = document.getElementById('estagio-sort').value;
        results.sort((a,b) => sort === 'name' ? compare(a.name,b.name) : sort === 'vacancies' ? (b.vacancies ?? -1) - (a.vacancies ?? -1) || compare(a.name,b.name) : compare(a.district,b.district) || compare(a.locality,b.locality) || compare(a.name,b.name));
        document.getElementById('estagio-count').textContent = `${results.length} de ${entities.length} entidades · ${favorites.size} favoritas`;
        list.innerHTML = results.slice(0,limit).map(card).join('') || `<div class="estagio-box text-center"><p class="font-bold">Sem entidades encontradas</p><p class="estagio-hint">Mantém a pesquisa e experimenta remover um filtro.</p><div class="estagio-empty-actions">${vacancies !== 'all' ? '<button type="button" class="estagio-action estagio-secondary" data-empty-reset="vacancies">Remover filtro de vagas</button>' : ''}${districts.length || places.length ? '<button type="button" class="estagio-action estagio-secondary" data-empty-reset="location">Limpar localização</button>' : ''}${onlyFavorites ? '<button type="button" class="estagio-action estagio-secondary" data-empty-reset="favorites">Ver também não favoritas</button>' : ''}<button type="button" class="estagio-action estagio-secondary" data-empty-reset="search">Limpar pesquisa</button></div></div>`;
        list.querySelectorAll('article').forEach(e => { if(open.has(e.dataset.entity)) e.querySelector('details').open = true; });
        document.getElementById('estagio-more').hidden = results.length <= limit;
        document.getElementById('estagio-more').textContent = `Mostrar mais ${Math.min(40,results.length-limit)} · ${Math.min(limit,results.length)} de ${results.length}`;
        activeFilters(districts, places);
        for (const type of ['distritos','localidades']) document.getElementById(`estagio-${type}-count`).textContent = selected(type).length || 'Todos';
        renderPreferences();
        if (anchorId) {
            const next = [...list.children].find(e => e.dataset.entity === anchorId);
            if (next) window.scrollBy({top:next.getBoundingClientRect().top-anchorTop,behavior:'instant'});
        }
    }
    function renderPreferences() {
        const rows = preferences.map(value => entities.find(e => id(e) === value)).filter(Boolean);
        document.getElementById('estagio-preference-count').textContent = `· ${rows.length}/4`;
        document.getElementById('estagio-preference-list').innerHTML = rows.map((e,i) => `<li><div><strong>${i+1}.ª · ${esc(e.name)}</strong><p class="estagio-hint">${esc(e.locality)} · ${esc(e.district)}</p></div><div class="estagio-preference-controls"><button type="button" data-move="${i}" data-direction="-1" aria-label="Subir ${esc(e.name)}" ${i===0?'disabled':''}>↑</button><button type="button" data-move="${i}" data-direction="1" aria-label="Descer ${esc(e.name)}" ${i===rows.length-1?'disabled':''}>↓</button><button type="button" data-preference="${esc(id(e))}" aria-label="Retirar ${esc(e.name)} das preferências">×</button></div></li>`).join('') || '<li class="estagio-hint">Ainda sem preferências. Usa «Adicionar às 4 preferências» nas entidades.</li>';
        document.getElementById('estagio-preference-export').disabled = !rows.length;
    }
    function savePreferences() {
        try { localStorage.setItem(preferenceKey,JSON.stringify(preferences)); }
        catch (_) { document.getElementById('estagio-preference-notice').textContent = 'Não foi possível guardar. As preferências ficam apenas nesta sessão; podes exportá-las.'; }
    }
    host.addEventListener('change', event => {
        if (!['distritos','localidades'].includes(event.target.name) && !['estagio-vagas','estagio-favoritos','estagio-sort'].includes(event.target.id)) return;
        if (event.target.name === 'distritos') localities(true); limit = 40; render();
    });
    document.getElementById('estagio-search').addEventListener('input', () => { limit = 40; render(); });
    host.querySelectorAll('[data-option-search]').forEach(input => input.addEventListener('input', () => filterOptions(input.dataset.optionSearch)));
    document.getElementById('estagio-more').addEventListener('click', () => { limit += 40; render(); });
    document.getElementById('estagio-clear').addEventListener('click', () => {
        host.querySelectorAll('input[name=distritos], input[name=localidades], input[data-option-search], #estagio-search, #estagio-favoritos').forEach(e => { if(e.type === 'checkbox') e.checked = false; else e.value = ''; });
        document.getElementById('estagio-vagas').value = 'all'; localities(); filterOptions('distritos'); limit = 40; render();
        document.getElementById('estagio-filter-notice').hidden = true;
    });
    host.addEventListener('click', event => {
        const preference = event.target.closest('[data-preference]');
        if (preference) {
            const fromPreferences = Boolean(preference.closest('#estagio-preference-list'));
            const value = preference.dataset.preference, index = preferences.indexOf(value);
            const notice = document.getElementById('estagio-preference-notice');
            if (index >= 0) { preferences.splice(index,1); notice.textContent = 'Preferência retirada.'; }
            else if (preferences.length < 4) { preferences.push(value); notice.textContent = 'Entidade adicionada às preferências.'; }
            else {
                notice.textContent = 'Já escolheste quatro entidades. Retira uma para adicionar outra.';
                const heading = document.getElementById('estagio-preferences-title');
                if (heading.getAttribute('aria-expanded') !== 'true') heading.click();
                notice.scrollIntoView({block:'center',behavior:'smooth'}); return;
            }
            savePreferences(); render(true);
            const next = [...host.querySelectorAll('[data-preference]')].find(e => e.dataset.preference === value && e.closest('#estagio-results'));
            const panelControl = document.querySelector('#estagio-preference-list [data-preference]');
            ((fromPreferences ? panelControl : next) || document.getElementById('estagio-preferences-title')).focus({preventScroll:true}); return;
        }
        const move = event.target.closest('[data-move]');
        if (move) {
            const from = Number(move.dataset.move), to = from+Number(move.dataset.direction);
            if (to < 0 || to >= preferences.length) return;
            [preferences[from],preferences[to]] = [preferences[to],preferences[from]];
            savePreferences(); render(true);
            const next = host.querySelector(`[data-move="${to}"][data-direction="${move.dataset.direction}"]:not(:disabled)`);
            (next || document.getElementById('estagio-preferences-title')).focus({preventScroll:true}); return;
        }
        const empty = event.target.closest('[data-empty-reset]');
        if (empty) {
            const type = empty.dataset.emptyReset;
            if (type === 'location') { host.querySelectorAll('input[name=distritos],input[name=localidades]').forEach(e=>e.checked=false); localities(); document.getElementById('estagio-filter-notice').hidden=true; }
            if (type === 'vacancies') document.getElementById('estagio-vagas').value='all';
            if (type === 'favorites') document.getElementById('estagio-favoritos').checked=false;
            if (type === 'search') document.getElementById('estagio-search').value='';
            limit=40;render();document.getElementById('estagio-search').focus({preventScroll:true});return;
        }
        const chip = event.target.closest('[data-remove-type], [data-remove-control]');
        if (chip) {
            if (chip.dataset.removeType) {
                const input = [...host.querySelectorAll(`input[name="${chip.dataset.removeType}"]`)].find(e => e.value === chip.dataset.removeValue);
                if (input) input.checked = false;
                if (chip.dataset.removeType === 'distritos') localities(true);
            } else {
                const input = document.getElementById(chip.dataset.removeControl);
                if (input.type === 'checkbox') input.checked = false; else input.value = 'all';
            }
            limit = 40; render(); document.querySelector('#estagio-filters > summary').focus({preventScroll:true}); return;
        }
        const button = event.target.closest('[data-favorite]'); if (!button) return;
        const value = button.dataset.favorite;
        favorites.has(value) ? favorites.delete(value) : favorites.add(value);
        try { localStorage.setItem(key, JSON.stringify([...favorites])); document.getElementById('estagio-storage').textContent = ''; }
        catch (_) { document.getElementById('estagio-storage').textContent = 'Não foi possível guardar os favoritos. Mantêm-se apenas nesta sessão.'; }
        render(true);
        const replacement = [...host.querySelectorAll('[data-favorite]')].find(e => e.dataset.favorite === value);
        (replacement || document.getElementById('estagio-favoritos')).focus({preventScroll:true});
    });
    document.getElementById('estagio-preference-export').addEventListener('click', () => {
        const rows = [['Preferência','Código','Entidade','Localidade','Distrito'],...preferences.map((value,i)=>{const e=entities.find(e=>id(e)===value);return [i+1,e.code,e.name,e.locality,e.district];})];
        const cell = v => {let text=String(v);if(/^\s*[=+@-]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';};
        const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(row=>row.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
        const a=document.createElement('a');a.href=url;a.download='preferencias-estagio.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
    async function load() {
        document.getElementById('estagio-count').textContent = 'A carregar entidades…';
        try {
            const response = await fetch(new URL('../data/estagio/entidades.json', scriptUrl)); if (!response.ok) throw new Error(response.status);
            entities = (await response.json()).entities;
            preferences = preferences.filter(value=>entities.some(e=>id(e)===value));
            options('distritos', [...new Set(entities.map(e => e.district))]); localities(); render();
            document.getElementById('estagio-retry').hidden = true;
        } catch (_) {
            document.getElementById('estagio-count').textContent = 'Não foi possível carregar a lista. Tenta novamente ou consulta o PDF.';
            document.getElementById('estagio-retry').hidden = false;
        }
    }
    document.getElementById('estagio-retry').addEventListener('click', load);
    load();
})();
