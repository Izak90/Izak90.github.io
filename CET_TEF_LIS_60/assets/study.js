(() => {
  'use strict';

  let studyNavScroll = null;
  let studyNavLinks = [];
  let navLeftBtn = null;
  let navRightBtn = null;
  let observedSections = [];
  let topicObserver = null;
  let observerGeometry = null;

  let selectedStudySection = null;
  let programmaticStudyScroll = false;
  let studyScrollReleaseTimer = null;

  function updateThemeIcon() {
    const icon = document.getElementById('theme-icon');
    if (!icon) return;

    if (document.documentElement.classList.contains('dark')) {
      icon.className = 'fa-solid fa-sun text-amber-400 text-xs';
      document.getElementById('theme-color-meta')?.setAttribute('content', '#090d16');
    } else {
      icon.className = 'fa-solid fa-moon text-slate-700 text-xs';
      document.getElementById('theme-color-meta')?.setAttribute('content', '#ffffff');
    }
  }

  function setDarkMode() {
    document.documentElement.classList.add('dark');
    try { localStorage.setItem('cet_theme', 'dark'); } catch {}
    updateThemeIcon();
  }

  function setLightMode() {
    document.documentElement.classList.remove('dark');
    try { localStorage.setItem('cet_theme', 'light'); } catch {}
    updateThemeIcon();
  }

  function initTheme() {
    let theme;
    try { theme = localStorage.getItem('cet_theme'); } catch {}
    if (theme === 'light') setLightMode(); else setDarkMode();
  }

  function toggleTheme() {
    document.documentElement.classList.contains('dark') ? setLightMode() : setDarkMode();
  }

  // Compatibility with older summary headers.
  function toggleDarkMode() {
    toggleTheme();
  }

  function toggleSearch() {
    const box = document.getElementById('search-box');
    const input = document.getElementById('search-input');
    if (!box || !input) return;

    if (box.classList.contains('hidden')) {
      box.classList.remove('hidden');
      input.focus();
    } else {
      box.classList.add('hidden');
    }

    requestAnimationFrame(updateStickyPositions);
  }

  function handleSummarySearch() {
    const input = document.getElementById('search-input');
    if (!input) return;

    const q = input.value.trim().toLocaleLowerCase('pt-PT');
    const sections = [...document.querySelectorAll('.study-section')];

    sections.forEach(section => {
      const matches = !q || section.textContent.toLocaleLowerCase('pt-PT').includes(q);
      section.classList.toggle('study-search-hidden', !matches);
    });

    studyNavLinks.forEach(link => {
      const section = document.getElementById(link.dataset.section);
      const hidden = section?.classList.contains('study-search-hidden');
      link.classList.toggle('study-search-hidden', Boolean(hidden));
    });

    updateStudyNavArrows();
  }

  function clearSummarySearch() {
    const input = document.getElementById('search-input');
    if (input) input.value = '';

    document.querySelectorAll('.study-search-hidden').forEach(el => {
      el.classList.remove('study-search-hidden');
    });

    document.getElementById('search-box')?.classList.add('hidden');
    requestAnimationFrame(() => {
      updateStickyPositions();
      updateStudyNavArrows();
    });
  }

  function updateStickyPositions() {
    const header = document.querySelector('body > header');
    const localNav = document.getElementById('uc-local-nav');
    const topicNav = document.getElementById('topic-nav');

    const headerH = header?.offsetHeight || 0;
    const localH = localNav?.offsetHeight || 0;

    document.documentElement.style.setProperty('--app-header-height', `${headerH}px`);
    document.documentElement.style.setProperty('--uc-local-nav-height', `${localH}px`);
    document.documentElement.style.setProperty('--study-shell-offset', `${headerH + localH}px`);

    if (localNav) localNav.style.top = `${headerH}px`;
    if (topicNav) topicNav.style.top = `${headerH + localH}px`;
    document.documentElement.style.setProperty('--study-topic-offset', `${getStudyStickyOffset()}px`);
    updateTopicObserver();
  }

  function updateStudyNavArrows() {
    if (!studyNavScroll || !navLeftBtn || !navRightBtn) return;

    const maxScroll = Math.max(0, studyNavScroll.scrollWidth - studyNavScroll.clientWidth);
    navLeftBtn.disabled = studyNavScroll.scrollLeft <= 2;
    navRightBtn.disabled = studyNavScroll.scrollLeft >= maxScroll - 2;
  }

  function scrollStudyNav(direction) {
    if (!studyNavScroll) return;

    const amount = Math.max(180, Math.round(studyNavScroll.clientWidth * .72));
    studyNavScroll.scrollBy({
      left: direction * amount,
      behavior: 'smooth'
    });
  }

  function centerActiveNavLink(activeLink) {
    if (!activeLink || !studyNavScroll) return;

    const scrollerRect = studyNavScroll.getBoundingClientRect();
    const itemRect = activeLink.getBoundingClientRect();

    const itemCenterInsideScroller =
      (itemRect.left - scrollerRect.left) +
      studyNavScroll.scrollLeft +
      (itemRect.width / 2);

    const target = itemCenterInsideScroller - (studyNavScroll.clientWidth / 2);

    studyNavScroll.scrollTo({
      left: Math.max(0, target),
      behavior: 'smooth'
    });
  }

  function setActiveStudyNav(sectionId, center = true) {
    selectedStudySection = sectionId;

    studyNavLinks.forEach(link => {
      const active = link.dataset.section === sectionId;
      link.classList.toggle('is-active', active);
    });

    if (center) {
      centerActiveNavLink(studyNavLinks.find(link => link.dataset.section === sectionId));
    }
  }

  function getStudyStickyOffset() {
    const header = document.querySelector('body > header');
    const localNav = document.getElementById('uc-local-nav');
    const topicNav = document.getElementById('topic-nav');

    return (header?.offsetHeight || 0) +
      (localNav?.offsetHeight || 0) +
      (topicNav?.offsetHeight || 0) + 8;
  }

  function scrollToStudySection(sectionId, smooth = true) {
    const section = document.getElementById(sectionId);
    if (!section) return;

    if (smooth) {
      programmaticStudyScroll = true;
      selectedStudySection = sectionId;
      clearTimeout(studyScrollReleaseTimer);

      studyScrollReleaseTimer = setTimeout(() => {
        programmaticStudyScroll = false;
      }, 1100);
    }

    const y = section.getBoundingClientRect().top + window.scrollY - getStudyStickyOffset();

    window.scrollTo({
      top: Math.max(0, y),
      behavior: smooth ? 'smooth' : 'auto'
    });
  }

  function updateTopicObserver() {
    if (!('IntersectionObserver' in window) || !observedSections.length) return;
    const offset = Math.min(getStudyStickyOffset(), Math.max(0, window.innerHeight - 1));
    const bottom = Math.floor(Math.max(0, window.innerHeight - offset) * .45);
    const geometry = `${offset}:${bottom}:${window.innerHeight}`;
    if (geometry === observerGeometry) return;
    observerGeometry = geometry;
    topicObserver?.disconnect();
    topicObserver = new IntersectionObserver(() => {
      if (programmaticStudyScroll) return;
      const visible = observedSections.filter(section => {
        const rect = section.getBoundingClientRect();
        return !section.classList.contains('study-search-hidden') &&
          rect.bottom > offset && rect.top < window.innerHeight - bottom;
      });
      const active = visible[0];
      if (active && active.id !== selectedStudySection) setActiveStudyNav(active.id, true);
    }, {
      root: null,
      rootMargin: `-${offset}px 0px -${bottom}px 0px`,
      threshold: [0, .05, .2, .5]
    });
    observedSections.forEach(section => topicObserver.observe(section));
  }

  function initTopicNavigation() {
    studyNavScroll = document.getElementById('study-nav-scroll');
    studyNavLinks = [...document.querySelectorAll('.study-nav[data-section]')];
    navLeftBtn = document.getElementById('nav-scroll-left');
    navRightBtn = document.getElementById('nav-scroll-right');

    updateStickyPositions();

    if (!studyNavLinks.length) return;

    studyNavLinks.forEach(link => {
      link.addEventListener('click', event => {
        event.preventDefault();

        const sectionId = link.dataset.section;
        setActiveStudyNav(sectionId, true);
        history.replaceState(null, '', `#${sectionId}`);
        scrollToStudySection(sectionId, true);
      });
    });

    if (studyNavScroll) {
      studyNavScroll.addEventListener('scroll', updateStudyNavArrows, { passive: true });

      studyNavScroll.addEventListener('wheel', event => {
        if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
          event.preventDefault();
          studyNavScroll.scrollLeft += event.deltaY;
        }
      }, { passive: false });
    }

    observedSections = studyNavLinks
      .map(link => document.getElementById(link.dataset.section))
      .filter(Boolean);

    updateTopicObserver();

    // A genuine manual vertical interaction releases the click-scroll lock.
    ['wheel', 'touchstart'].forEach(eventName => {
      window.addEventListener(eventName, () => {
        if (programmaticStudyScroll) {
          programmaticStudyScroll = false;
          clearTimeout(studyScrollReleaseTimer);
        }
      }, { passive: true });
    });

    requestAnimationFrame(() => {
      updateStickyPositions();
      updateStudyNavArrows();

      const hashTarget = location.hash ? document.getElementById(location.hash.slice(1)) : null;
      const initial = hashTarget?.closest('.study-section')?.id || observedSections[0]?.id || '';

      if (initial) {
        setActiveStudyNav(initial, true);

        if (hashTarget) {
          requestAnimationFrame(() => scrollToStudySection(hashTarget.id, false));
        }
      }
    });
  }

  function initProgress() {
    const progress = window.StudyProgress;
    if (!progress) return;
    const uc = progress.identity(location.pathname);
    const sections = [...document.querySelectorAll('.study-section[id]')];
    if (!sections.length) return;
    progress.catalog(uc, 'summary', null, sections.map(section => section.id));
    const panel = document.createElement('div');
    panel.className = 'study-progress-panel';
    panel.innerHTML = '<p data-summary-count aria-live="polite"></p><a data-study-continue>Continuar no primeiro tema por estudar</a><p class="study-progress-note" role="status"></p>';
    sections[0]?.before(panel);
    sections.forEach(section => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'study-progress-toggle';
      button.dataset.progressSection = section.id;
      button.addEventListener('click', () => {
        const done = progress.stats(uc, 'summary').done.includes(section.id);
        progress.mark(uc, 'summary', null, section.id, !done);
      });
      section.prepend(button);
    });
    function refresh() {
      const state = progress.stats(uc, 'summary');
      panel.querySelector('[data-summary-count]').textContent = `Resumo: ${state.count}/${state.total} temas estudados · ${state.pending.length} por estudar`;
      const link = panel.querySelector('[data-study-continue]');
      link.hidden = !state.pending.length;
      link.href = '#' + (state.pending[0] || '');
      link.onclick = event => {
        event.preventDefault();
        clearSummarySearch();
        setActiveStudyNav(state.pending[0]);
        history.replaceState(null, '', '#' + state.pending[0]);
        scrollToStudySection(state.pending[0]);
      };
      sections.forEach(section => {
        const done = state.done.includes(section.id);
        const button = section.querySelector('.study-progress-toggle');
        button.setAttribute('aria-pressed', String(done));
        button.textContent = done ? 'Tema estudado · Desmarcar' : 'Marcar tema como estudado';
        const title = section.querySelector('h2, h3')?.textContent.trim() || section.id;
        button.setAttribute('aria-label', `${button.textContent}: ${title}`);
        studyNavLinks.filter(link => link.dataset.section === section.id).forEach(link => {
          link.classList.toggle('study-topic-done', done);
          if (!link.dataset.progressLabel) link.dataset.progressLabel = link.textContent.trim();
          link.setAttribute('aria-label', link.dataset.progressLabel + (done ? ' — estudado' : ' — por estudar'));
        });
      });
      progress.notice(panel.querySelector('.study-progress-note'));
    }
    progress.subscribe(refresh);
    refresh();
  }

  function init() {
    initTheme();
    initTopicNavigation();
    initProgress();

    if ('ResizeObserver' in window) {
      const shellObserver = new ResizeObserver(updateStickyPositions);
      ['body > header', '#uc-local-nav', '#topic-nav'].forEach(selector => {
        const element = document.querySelector(selector);
        if (element) shellObserver.observe(element);
      });
    }

    window.addEventListener('resize', () => {
      updateStickyPositions();
      updateStudyNavArrows();
    });
  }

  // Public functions used by existing HTML onclick/oninput attributes.
  window.toggleTheme = toggleTheme;
  window.toggleDarkMode = toggleDarkMode;
  window.toggleSearch = toggleSearch;
  window.handleSummarySearch = handleSummarySearch;
  window.clearSummarySearch = clearSummarySearch;
  window.scrollStudyNav = scrollStudyNav;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
