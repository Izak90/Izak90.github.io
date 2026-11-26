'use strict';

const app = document.querySelector('#app');
const params = new URLSearchParams(location.search);
let language = params.get('lang') === 'en' ? 'en' : 'pt';
const resumeMode = params.get('view') === 'cv';
const esc = (value) => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const list = items => `<ul>${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`;
const pdfPath = () => `pdf/Isaac_Lopes_CV_${language.toUpperCase()}.pdf`;

// Source entries retain the client | employer order; display each relationship explicitly.
function jobEntities(job, d) {
  const [client, employer] = job[1].split(' | ');
  if (client === 'Universidade EDP' || client === 'EDP University') {
    return `${d.labels.organisation}: ${esc(client)} · ${esc(employer)}`;
  }
  return `${d.labels.employer}: ${esc(employer)} · ${d.labels.client}: ${esc(client)}`;
}

function resumeJob(job, index, d) {
  return `<article class="resume-job ${index > 1 ? 'earlier-job' : ''}">
    <div class="resume-job-heading"><h3>${esc(job[0])}</h3>
    <p class="resume-entities">${jobEntities(job, d)}</p><p class="resume-date">${esc(job[2])}</p></div>
    ${list(job[3])}
    ${job[4] ? `<p class="resume-tech"><strong>${d.technologies}:</strong> ${esc(job[4])}</p>` : ''}
  </article>`;
}

function resume(d) {
  return `<article class="ats-resume" aria-label="Curriculum vitae">
    <header><h1>Isaac Lopes</h1><p class="resume-role">Java Backend Developer | Spring Boot | ${language === 'pt' ? 'Microserviços' : 'Microservices'}</p>
    <p>${esc(d.location)} | <a href="mailto:isaaclopes90@gmail.com">isaaclopes90@gmail.com</a></p>
    <p><a href="https://www.linkedin.com/in/isaaclopes90">linkedin.com/in/isaaclopes90</a></p></header>
    <section><h2>${d.headings[0]}</h2><p>${esc(d.summary)}</p></section>
    <section class="resume-skills"><h2>${d.headings[1]}</h2>${d.skills.map((s,i) => `<p class="resume-skill ${i < 4 ? 'core-skill' : ''}"><strong>${esc(s[0])}:</strong> ${esc(s[1])}</p>`).join('')}</section>
    <section class="resume-experience"><h2>${d.headings[3]}</h2>${d.jobs.map((j,i) => resumeJob(j,i,d)).join('')}</section>
    <section class="resume-achievements"><h2>${d.headings[2]}</h2><ul>${d.achievements.map(a => `<li><strong>${esc(a[0])}:</strong> ${esc(a[1])}</li>`).join('')}</ul></section>
    <section class="resume-certification"><h2>${d.headings[5]}</h2><p><strong>${esc(d.cert)}</strong></p></section>
    <section><h2>${d.headings[4]}</h2>${d.education.map(e => `<div class="resume-education"><h3>${esc(e[0])}</h3><p>${esc(e[1])} | ${esc(e[2])}</p></div>`).join('')}</section>
  </article>`;
}

function experience(d) {
  return `<section class="section" id="experiencia"><p class="eyebrow">02 / ${d.headings[3].toUpperCase()}</p><h2>${d.headings[3]}</h2>
    <div class="timeline">${d.jobs.map((j,i) => `<details class="job ${i > 1 ? 'earlier-job' : ''}" ${i < 2 ? 'open' : ''}>
      <summary><span class="job-date">${esc(j[2])}</span><span class="job-title"><strong>${esc(j[0])}</strong><span>${jobEntities(j,d)}</span></span><span class="expand" aria-hidden="true">+</span></summary>
      <div class="job-body">${list(j[3])}${j[4] ? `<div class="tags">${j[4].split('; ').map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}</div>
    </details>`).join('')}</div></section>`;
}

function website(d) {
  return `<main id="conteudo">
    <section class="hero" id="inicio"><div class="hero-copy">
      <p class="eyebrow"><span class="dot"></span> JAVA BACKEND DEVELOPER · ${esc(d.location.toUpperCase())}</p>
      <h1>Isaac Lopes<span>${d.headline}</span></h1><p class="intro">${d.intro}</p>
      <div class="actions"><a class="button primary" href="${pdfPath()}" download>${d.download} ↓</a><a class="text-link" href="#experiencia">${d.explore} ↓</a></div>
      <div class="hero-links"><a href="?lang=${language}&view=cv">${d.preview} ↗</a><a href="https://www.linkedin.com/in/isaaclopes90" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></div>
      <div class="hero-meta"><span>Java 8 / 11 / 17</span><span>Spring Boot & Quarkus</span><span>Java OCA</span></div>
    </div><aside class="engineering-card"><div class="card-top"><span>${d.focus}</span><span class="code-mark" aria-hidden="true">&lt;/&gt;</span></div>
      <p class="architecture-title">${d.verbs}</p><div class="system-map" aria-hidden="true"><span>REST / SOAP</span><i>↓</i><strong>JAVA BACKEND</strong><i>↓</i><div><span>${d.labels.data}</span><span>${d.labels.services}</span><span>CI/CD</span></div></div>
      <a class="cert-mini" href="#certificacao"><span class="seal" aria-hidden="true">✓</span><span><small>${d.certification.toUpperCase()}</small><strong>Java OCA</strong></span><span aria-hidden="true">↗</span></a>
    </aside></section>
    <section class="section about"><p class="eyebrow">01 / ${d.headings[0].toUpperCase()}</p><div><h2>${d.headings[0]}</h2><p>${esc(d.summary)}</p></div></section>
    ${experience(d)}
    <section class="section" id="competencias"><p class="eyebrow">03 / ${d.headings[1].toUpperCase()}</p><h2>${d.headings[1]}</h2>
      <div class="filters" role="group" aria-label="${d.headings[1]}">${['all','backend','delivery','people'].map((f,i) => `<button type="button" data-filter="${f}" aria-pressed="${i === 0}">${[d.all,...d.categories][i]}</button>`).join('')}</div>
      <div class="skill-grid">${d.skills.map((s,i) => `<article class="skill-card ${i < 4 ? 'core-skill' : ''}" data-category="${s[2]}"><span class="skill-number">${String(i+1).padStart(2,'0')}</span><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></article>`).join('')}</div>
      <p class="filter-status sr-only" aria-live="polite"></p>
    </section>
    <section class="section"><p class="eyebrow">04 / ${d.headings[2].toUpperCase()}</p><h2>${d.headings[2]}</h2><div class="achievement-grid">${d.achievements.map((a,i) => `<article><span class="skill-number">0${i+1}</span><h3>${esc(a[0])}</h3><p>${esc(a[1])}</p></article>`).join('')}</div></section>
    <section class="section" id="formacao"><p class="eyebrow">05 / ${d.headings[5].toUpperCase()} & ${d.headings[4].toUpperCase()}</p><h2>${d.headings[5]} & ${d.headings[4]}</h2>
      <div class="education-grid"><article class="certification" id="certificacao"><span class="seal" aria-hidden="true">✓</span><p class="eyebrow">ORACLE CERTIFIED ASSOCIATE</p><h3>Java OCA</h3><p>${d.certification}</p></article>
      <div class="education">${d.education.map(e => `<article><span class="job-date">${esc(e[2])}</span><h3>${esc(e[0])}</h3><p>${esc(e[1])}</p></article>`).join('')}</div></div>
    </section>
    <section class="contact-section"><p class="eyebrow">${d.contact.toUpperCase()}</p><h2>${d.closing}</h2><a class="contact-email" href="mailto:isaaclopes90@gmail.com">isaaclopes90@gmail.com ↗</a><div class="contact-bottom"><span>${d.location}</span><a href="https://www.linkedin.com/in/isaaclopes90" target="_blank" rel="noopener noreferrer">${d.linkedin} ↗</a></div></section>
  </main>`;
}

function render() {
  const d = window.cvContent[language];
  document.documentElement.lang = d.locale;
  document.title = `Isaac Lopes — CV ${language.toUpperCase()}`;
  document.body.classList.toggle('resume-view',resumeMode);
  app.innerHTML = `<a class="skip-link" href="#conteudo">${d.skip}</a><header class="site-header">
    <a class="wordmark" href="?lang=${language}" aria-label="Isaac Lopes">il<span>.</span></a>
    <nav aria-label="${language === 'pt' ? 'Navegação principal' : 'Main navigation'}">${d.nav.map((n,i) => `<a href="${resumeMode ? `?lang=${language}` : ''}#${['experiencia','competencias','formacao'][i]}">${n}</a>`).join('')}</nav>
    <div class="language-switch" role="group" aria-label="${d.language}"><button type="button" data-lang="pt" aria-pressed="${language === 'pt'}" lang="pt">PT</button><button type="button" data-lang="en" aria-pressed="${language === 'en'}" lang="en">EN</button></div>
  </header>
  ${resumeMode ? `<div class="resume-toolbar"><a class="button primary" href="${pdfPath()}" download>${d.download} ↓</a><button type="button" class="print-button">${d.print}</button></div>` : website(d)}
  <div id="${resumeMode ? 'conteudo' : 'resume-content'}" ${resumeMode ? '' : 'class="print-only"'}>${resume(d)}</div>
  <footer><span>© ${new Date().getFullYear()} Isaac Lopes</span><div><a href="${pdfPath()}" download>${d.download}</a><button type="button" class="print-button">${d.print}</button></div></footer>`;

  document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click',() => {
    language = button.dataset.lang;
    const url = new URL(location.href);
    url.searchParams.set('lang',language);
    history.replaceState(null,'',url);
    render();
  }));
  document.querySelectorAll('.print-button').forEach(button => button.addEventListener('click',() => window.print()));
  const filters = document.querySelector('.filters');
  if (filters) filters.addEventListener('click',event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed',String(b === button)));
    const cards = [...document.querySelectorAll('.skill-card')];
    cards.forEach(c => { c.hidden = button.dataset.filter !== 'all' && c.dataset.category !== button.dataset.filter; });
    document.querySelector('.filter-status').textContent = `${cards.filter(c => !c.hidden).length} ${d.count}`;
  });
}
render();
