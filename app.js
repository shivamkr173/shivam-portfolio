/**
 * Shivam Kumar Portfolio — Core State Store & Live Renderer
 * All portfolio data is safely escaped before rendering and persisted
 * to localStorage so edits in the Side Admin Panel reflect instantaneously.
 */

(function () {
  'use strict';

  const STORAGE_KEY = window.PORTFOLIO_STORAGE_KEY || 'shivam_portfolio_cms_v1';

  /* ---------- Utilities ---------- */
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    const raw = String(url ?? '').trim();
    if (!raw) return '';
    if (
      raw.startsWith('https://') ||
      raw.startsWith('http://') ||
      raw.startsWith('mailto:') ||
      raw.startsWith('tel:') ||
      raw.startsWith('./') ||
      raw.startsWith('../') ||
      raw.startsWith('/') ||
      raw.startsWith('#') ||
      raw.startsWith('data:image/')
    ) {
      return raw;
    }
    return '';
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return '';
    }
  }

  /* ---------- Minimal Crisp Icons (inline SVG) ---------- */
  const ICONS = {
    arrowUpRight:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>',
    github:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    linkedin:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
    code:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    mail:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    phone:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    download:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    award:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    copy:
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    sun:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    sliders:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/></svg>',
    menu:
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
    close:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    expand:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    lock:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    send:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>'
  };

  /* ---------- Toast ---------- */
  function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    window.setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity 200ms ease, transform 200ms ease';
      window.setTimeout(() => el.remove(), 220);
    }, 2400);
  }

  /* ---------- State Loading & Persistence ---------- */
  function mergeDefaults(saved) {
    const def = deepClone(window.DEFAULT_PORTFOLIO_DATA);
    if (!saved || typeof saved !== 'object') return def;
    return {
      ...def,
      ...saved,
      settings: {
        ...def.settings,
        ...(saved.settings || {}),
        sectionVisibility: {
          ...def.settings.sectionVisibility,
          ...((saved.settings && saved.settings.sectionVisibility) || {})
        }
      },
      profile: {
        ...def.profile,
        ...(saved.profile || {}),
        socials: {
          ...def.profile.socials,
          ...((saved.profile && saved.profile.socials) || {})
        },
        stats: Array.isArray(saved.profile?.stats) ? saved.profile.stats : def.profile.stats
      },
      projects: Array.isArray(saved.projects) ? saved.projects : def.projects,
      experience: Array.isArray(saved.experience) ? saved.experience : def.experience,
      education: Array.isArray(saved.education) ? saved.education : def.education,
      competitiveProgramming: {
        ...def.competitiveProgramming,
        ...(saved.competitiveProgramming || {})
      },
      skills: Array.isArray(saved.skills) ? saved.skills : def.skills,
      messages: Array.isArray(saved.messages) ? saved.messages : []
    };
  }

  let state = loadState();
  let activeProjectCategory = 'All';
  const projectSlideIndex = {};
  let activeModalProjectId = null;
  let activeModalSlide = 0;
  const listeners = new Set();

  function loadState() {
    try {
      const def = deepClone(window.DEFAULT_PORTFOLIO_DATA);
      def.messages = [];
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const base = raw ? mergeDefaults(JSON.parse(raw)) : def;
      try {
        const visitorTheme = window.localStorage.getItem('shivam_visitor_theme');
        if (visitorTheme === 'light' || visitorTheme === 'dark') {
          base.settings.theme = visitorTheme;
        }
      } catch {
        // ignore storage restrictions
      }
      if (base.settings) {
        delete base.settings.adminPin;
        delete base.settings.adminAuth;
        delete base.settings.adminLockEnabled;
      }
      return base;
    } catch {
      const fallback = deepClone(window.DEFAULT_PORTFOLIO_DATA);
      fallback.messages = [];
      return fallback;
    }
  }

  function persist() {
    try {
      const copy = deepClone(state);
      // Do not cache private inbox messages in localStorage
      copy.messages = [];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
      return true;
    } catch {
      showToast('Storage quota reached — try smaller images');
      return false;
    }
  }

  function notify(source) {
    applyTheme();
    renderPortfolio();
    listeners.forEach((fn) => fn(state, source));
  }

  function maybeSyncCloud(source) {
    if (
      window.FirebasePortfolio &&
      ['admin', 'admin-input', 'import', 'reset'].includes(source)
    ) {
      window.FirebasePortfolio.scheduleSave();
    }
  }

  const Store = {
    get() {
      return state;
    },
    update(mutator, source = 'admin') {
      mutator(state);
      persist();
      notify(source);
      maybeSyncCloud(source);
    },
    replace(nextData, source = 'import') {
      const preservedMessages = state.messages;
      state = mergeDefaults(nextData);
      state.messages = preservedMessages;
      if (state.settings) {
        delete state.settings.adminPin;
        delete state.settings.adminAuth;
        delete state.settings.adminLockEnabled;
      }
      persist();
      notify(source);
      maybeSyncCloud(source);
    },
    reset() {
      const preservedMessages = state.messages;
      state = deepClone(window.DEFAULT_PORTFOLIO_DATA);
      state.messages = preservedMessages;
      persist();
      notify('reset');
      maybeSyncCloud('reset');
    },
    applyCloudPortfolio(cloudDoc, localThemeOverride) {
      if (!cloudDoc || typeof cloudDoc !== 'object') return;
      const preservedMessages = state.messages;
      const next = mergeDefaults(cloudDoc);
      next.messages = preservedMessages;
      if (localThemeOverride === 'dark' || localThemeOverride === 'light') {
        next.settings.theme = localThemeOverride;
      }
      state = next;
      persist();
      notify('cloud');
    },
    setCloudMessages(msgs) {
      state.messages = Array.isArray(msgs) ? msgs : [];
      notify('cloud-messages');
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    icons: ICONS,
    escapeHtml,
    safeUrl,
    formatDate,
    showToast,
    deepClone
  };

  window.PortfolioStore = Store;

  /* ---------- Theme & Accent ---------- */
  function applyTheme() {
    const html = document.documentElement;
    const theme = state.settings.theme === 'light' ? 'light' : 'dark';
    const accent = state.settings.accent || 'copper';
    html.setAttribute('data-theme', theme);
    html.setAttribute('data-accent', accent);

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'light' ? '#f5f2ec' : '#0f0e0d');
    }

    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.innerHTML = theme === 'dark' ? ICONS.sun : ICONS.moon;
      themeBtn.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }
  }

  /* ---------- Portfolio Section Renderers ---------- */
  function renderHeaderMeta() {
    const p = state.profile;
    const vis = state.settings.sectionVisibility;
    document.title = `${p.name} — ${p.roleHeadline} Portfolio`;

    const monogramEl = document.getElementById('brandMonogram');
    const brandSubEl = document.getElementById('brandSub');
    if (monogramEl) monogramEl.textContent = p.monogram || 'SK.';
    if (brandSubEl) brandSubEl.textContent = p.name;

    // Show/hide nav links matching section visibility
    document.querySelectorAll('[data-section]').forEach((link) => {
      const key = link.getAttribute('data-section');
      if (key && key in vis) {
        link.hidden = !vis[key];
      }
    });

    // Unread message badge on Admin button
    const unreadCount = state.messages.filter((m) => !m.read).length;
    const badge = document.getElementById('adminUnreadBadge');
    if (badge) {
      badge.textContent = String(unreadCount);
      badge.hidden = unreadCount === 0;
    }

    const triggerIcon = document.getElementById('adminTriggerIcon');
    if (triggerIcon && !triggerIcon.innerHTML) triggerIcon.innerHTML = ICONS.sliders;
    const mobileBtn = document.getElementById('mobileMenuBtn');
    if (mobileBtn && !mobileBtn.innerHTML) mobileBtn.innerHTML = ICONS.menu;
  }

  function renderHero() {
    const p = state.profile;
    const resumeUrl = safeUrl(state.settings.resumePdfUrl);
    const linkedin = safeUrl(p.socials?.linkedin);
    const github = safeUrl(p.socials?.github);
    const code360 = safeUrl(p.socials?.code360);
    const heroImg = safeUrl(p.heroImage) || './assets/hero_workspace.jpg';

    const statsHtml = (p.stats || [])
      .map(
        (s) => `
        <div class="metric-item">
          <div class="metric-val">${escapeHtml(s.value)}</div>
          <div class="metric-label">${escapeHtml(s.label)}</div>
        </div>`
      )
      .join('');

    const container = document.getElementById('heroContainer');
    container.innerHTML = `
      <div class="hero-grid">
        <div>
          <div class="hero-meta-top">
            <span class="eyebrow">${escapeHtml(p.location)}</span>
            ${
              p.availabilityLabel
                ? `<span class="availability-text">· ${escapeHtml(p.availabilityLabel)}</span>`
                : ''
            }
          </div>

          <h1 class="hero-name">${escapeHtml(p.name)}</h1>

          <p class="hero-tagline">
            ${escapeHtml(p.roleHeadline)}
            <span class="serif-italic">${escapeHtml(p.roleItalic || 'building')}</span>
            ${escapeHtml(p.roleSuffix)}
          </p>

          <p class="hero-summary">${escapeHtml(p.summary)}</p>

          <div class="hero-cta-row">
            <a href="#projects" class="btn btn-primary">
              <span>Explore Work</span>
              ${ICONS.arrowUpRight}
            </a>
            ${
              resumeUrl
                ? `<a href="${escapeHtml(resumeUrl)}" download="Shivam_Kumar_Resume_2026.pdf" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">
                    ${ICONS.download}
                    <span>Download Resume</span>
                  </a>`
                : ''
            }
            <button type="button" class="btn btn-ghost" id="heroOpenAdminBtn">
              ${ICONS.sliders}
              <span>Edit in Admin</span>
            </button>
          </div>

          <div class="hero-links" aria-label="Direct profiles and contact">
            ${
              linkedin
                ? `<a href="${escapeHtml(linkedin)}" target="_blank" rel="noopener noreferrer" class="text-link">
                    ${ICONS.linkedin}
                    <span>LinkedIn</span>
                    ${ICONS.arrowUpRight}
                  </a>`
                : ''
            }
            ${
              github
                ? `<a href="${escapeHtml(github)}" target="_blank" rel="noopener noreferrer" class="text-link">
                    ${ICONS.github}
                    <span>GitHub</span>
                    ${ICONS.arrowUpRight}
                  </a>`
                : ''
            }
            ${
              code360
                ? `<a href="${escapeHtml(code360)}" target="_blank" rel="noopener noreferrer" class="text-link">
                    ${ICONS.code}
                    <span>Code360</span>
                    ${ICONS.arrowUpRight}
                  </a>`
                : ''
            }
            <a href="${escapeHtml(safeUrl(p.emailHref || `mailto:${p.email}`))}" class="text-link">
              ${ICONS.mail}
              <span>${escapeHtml(p.email)}</span>
            </a>
            <button type="button" class="text-link" data-copy="${escapeHtml(p.phone)}" title="Click to copy phone number">
              ${ICONS.phone}
              <span>${escapeHtml(p.phone)}</span>
              ${ICONS.copy}
            </button>
          </div>
        </div>

        <div class="hero-visual-wrap">
          <div class="hero-frame ${
            p.heroImageMode === 'portrait' || /portrait|pff/i.test(heroImg) ? 'is-portrait' : ''
          }">
            <img src="${escapeHtml(heroImg)}" alt="${escapeHtml(p.name)} — ${escapeHtml(p.shortRole)}" loading="eager" />
            <div class="media-sheen" aria-hidden="true"></div>
          </div>
          <div class="hero-frame-caption">
            <span>${escapeHtml(p.heroCaption || p.shortRole)}</span>
            <span>${escapeHtml(p.phone)}</span>
          </div>
        </div>
      </div>

      <div class="metrics-strip" aria-label="Key highlights">
        ${statsHtml}
      </div>
    `;

    const heroAdminBtn = document.getElementById('heroOpenAdminBtn');
    if (heroAdminBtn) {
      heroAdminBtn.addEventListener('click', () => {
        if (window.PortfolioAdmin) window.PortfolioAdmin.open();
      });
    }
  }

  function getProjectGallery(proj) {
    if (Array.isArray(proj.gallery) && proj.gallery.length) {
      return proj.gallery.filter((g) => g && g.src);
    }
    return [
      {
        src: proj.image || './assets/arc_dashboard.png',
        caption: proj.subtitle || proj.title,
        fit: 'cover'
      }
    ];
  }

  function renderProjects() {
    const section = document.getElementById('projects');
    const visible = state.settings.sectionVisibility.projects;
    section.hidden = !visible;
    if (!visible) return;

    const projects = state.projects || [];
    const categories = ['All', ...new Set(projects.map((p) => p.category).filter(Boolean))];
    if (!categories.includes(activeProjectCategory)) {
      activeProjectCategory = 'All';
    }

    const filtered =
      activeProjectCategory === 'All'
        ? projects
        : projects.filter((p) => p.category === activeProjectCategory);

    const tabsHtml =
      categories.length > 2
        ? `<div class="filter-tabs" role="tablist" aria-label="Filter projects by category">
            ${categories
              .map(
                (cat) => `
              <button
                type="button"
                role="tab"
                aria-selected="${activeProjectCategory === cat}"
                class="filter-tab ${activeProjectCategory === cat ? 'active' : ''}"
                data-project-filter="${escapeHtml(cat)}"
              >${escapeHtml(cat)}</button>`
              )
              .join('')}
          </div>`
        : '';

    const rowsHtml = filtered.length
      ? filtered
          .map((proj, idx) => {
            const num = String(idx + 1).padStart(2, '0');
            const gallery = getProjectGallery(proj);
            const slideIdx = Math.min(projectSlideIndex[proj.id] || 0, gallery.length - 1);
            const activeItem = gallery[slideIdx];
            const img = safeUrl(activeItem.src) || './assets/arc_dashboard.png';
            const isContain = activeItem.fit === 'contain';
            const gh = safeUrl(proj.github);
            const demo = safeUrl(proj.demo);

            const galleryControlsHtml =
              gallery.length > 1
                ? `<button type="button" class="gallery-arrow prev" data-slide-proj="${escapeHtml(proj.id)}" data-slide-dir="-1" aria-label="Previous screenshot">‹</button>
                   <button type="button" class="gallery-arrow next" data-slide-proj="${escapeHtml(proj.id)}" data-slide-dir="1" aria-label="Next screenshot">›</button>
                   <span class="gallery-counter">${slideIdx + 1} / ${gallery.length}</span>`
                : '';

            const thumbsHtml =
              gallery.length > 1
                ? `<div class="project-thumbs" aria-label="${escapeHtml(proj.title)} screenshots">
                    ${gallery
                      .map(
                        (item, ti) => `
                      <button
                        type="button"
                        class="thumb-btn ${ti === slideIdx ? 'active' : ''}"
                        data-thumb-proj="${escapeHtml(proj.id)}"
                        data-thumb-idx="${ti}"
                        title="${escapeHtml(item.caption || `Screenshot ${ti + 1}`)}"
                        aria-label="Show screenshot ${ti + 1}: ${escapeHtml(item.caption || proj.title)}"
                      >
                        <img src="${escapeHtml(safeUrl(item.src))}" alt="" loading="lazy" />
                      </button>`
                      )
                      .join('')}
                   </div>
                   <div class="project-shot-caption">${escapeHtml(activeItem.caption || '')}</div>`
                : '';

            return `
            <article class="project-row reveal visible">
              <div class="project-media-col">
                <div class="project-media ${isContain ? 'is-contain' : ''}" data-open-project="${escapeHtml(proj.id)}" role="button" tabindex="0" aria-label="View details for ${escapeHtml(proj.title)}">
                  <img src="${escapeHtml(img)}" alt="${escapeHtml(proj.title)} — ${escapeHtml(activeItem.caption || proj.subtitle)}" loading="lazy" />
                  <div class="media-sheen" aria-hidden="true"></div>
                  ${galleryControlsHtml}
                </div>
                ${thumbsHtml}
              </div>

              <div class="project-body">
                <div class="project-index">
                  <span>${num}</span>
                  <span>/</span>
                  <span>${escapeHtml(proj.category || 'Project')}</span>
                  <span>/</span>
                  <span class="year">${escapeHtml(proj.year || '')}</span>
                </div>

                <h3 class="project-title">
                  <button type="button" data-open-project="${escapeHtml(proj.id)}">${escapeHtml(proj.title)}</button>
                </h3>
                <p class="project-sub">${escapeHtml(proj.subtitle || '')}</p>
                <p class="project-summary">${escapeHtml(proj.summary || '')}</p>

                ${
                  proj.highlights && proj.highlights.length
                    ? `<ul class="project-highlights">
                        ${proj.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
                      </ul>`
                    : ''
                }

                <div class="tech-row">
                  ${(proj.tech || [])
                    .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`)
                    .join('')}
                </div>

                <div class="project-actions">
                  ${
                    demo
                      ? `<a href="${escapeHtml(demo)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
                          <span>Live Demo</span>
                          ${ICONS.arrowUpRight}
                        </a>`
                      : ''
                  }
                  ${
                    gh
                      ? `<a href="${escapeHtml(gh)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
                          ${ICONS.github}
                          <span>Source Code</span>
                          ${ICONS.arrowUpRight}
                        </a>`
                      : ''
                  }
                  <button type="button" class="btn btn-ghost btn-sm" data-open-project="${escapeHtml(proj.id)}">
                    <span>Gallery &amp; Details</span>
                  </button>
                </div>
              </div>
            </article>`;
          })
          .join('')
      : `<div class="empty-state">No projects match this filter. Add or edit projects from the Side Admin Panel.</div>`;

    document.getElementById('projectsContainer').innerHTML = `
      <div class="section-header split">
        <div>
          <span class="eyebrow">Selected Work</span>
          <h2 class="section-title" id="projectsHeading" style="margin-top:10px;">Shipped Applications</h2>
        </div>
        ${tabsHtml}
      </div>
      <div class="projects-list">${rowsHtml}</div>
    `;

    // Bind filter tabs
    document.querySelectorAll('[data-project-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeProjectCategory = btn.getAttribute('data-project-filter') || 'All';
        renderProjects();
      });
    });

    // Bind card carousel arrows
    document.querySelectorAll('[data-slide-proj]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = btn.getAttribute('data-slide-proj');
        const dir = Number(btn.getAttribute('data-slide-dir'));
        const proj = (state.projects || []).find((p) => p.id === pid);
        if (!proj) return;
        const len = getProjectGallery(proj).length;
        projectSlideIndex[pid] = ((projectSlideIndex[pid] || 0) + dir + len) % len;
        renderProjects();
      });
    });

    // Bind card thumbnails
    document.querySelectorAll('[data-thumb-proj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-thumb-proj');
        const idx = Number(btn.getAttribute('data-thumb-idx'));
        projectSlideIndex[pid] = idx;
        renderProjects();
      });
    });

    // Bind modal openers
    document.querySelectorAll('[data-open-project]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('.gallery-arrow')) return;
        openProjectModal(el.getAttribute('data-open-project'));
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openProjectModal(el.getAttribute('data-open-project'));
        }
      });
    });
  }

  function renderModalContent() {
    const proj = (state.projects || []).find((p) => p.id === activeModalProjectId);
    if (!proj) return;

    const card = document.getElementById('projectModalCard');
    const gallery = getProjectGallery(proj);
    activeModalSlide = ((activeModalSlide % gallery.length) + gallery.length) % gallery.length;
    const item = gallery[activeModalSlide];
    const img = safeUrl(item.src) || './assets/arc_dashboard.png';
    const isContain = item.fit === 'contain';
    const gh = safeUrl(proj.github);
    const demo = safeUrl(proj.demo);

    card.innerHTML = `
      <div class="modal-media ${isContain ? 'is-contain' : ''}">
        <img src="${escapeHtml(img)}" alt="${escapeHtml(proj.title)} — ${escapeHtml(item.caption || '')}" />
        <button type="button" class="modal-close" id="projectModalClose" aria-label="Close project details">
          ${ICONS.close}
        </button>
        ${
          gallery.length > 1
            ? `<button type="button" class="gallery-arrow prev" id="modalPrevSlide" aria-label="Previous screenshot">‹</button>
               <button type="button" class="gallery-arrow next" id="modalNextSlide" aria-label="Next screenshot">›</button>
               <span class="gallery-counter">${activeModalSlide + 1} / ${gallery.length}</span>`
            : ''
        }
      </div>
      ${
        gallery.length > 1
          ? `<div class="modal-gallery-bar">
              <div class="project-thumbs" style="margin-top:0;">
                ${gallery
                  .map(
                    (g, gi) => `
                  <button type="button" class="thumb-btn ${gi === activeModalSlide ? 'active' : ''}" data-modal-thumb="${gi}" aria-label="Screenshot ${gi + 1}">
                    <img src="${escapeHtml(safeUrl(g.src))}" alt="" />
                  </button>`
                  )
                  .join('')}
              </div>
              <div class="project-shot-caption" style="margin-top:8px;">${escapeHtml(item.caption || '')}</div>
             </div>`
          : ''
      }
      <div class="modal-body">
        <div class="project-index" style="margin-bottom:8px;">
          <span>${escapeHtml(proj.category || 'Project')}</span>
          <span>/</span>
          <span class="year">${escapeHtml(proj.year || '')}</span>
        </div>
        <h3 class="section-title" id="projectModalTitle" style="font-size:clamp(1.6rem,3vw,2.2rem);margin-bottom:6px;">
          ${escapeHtml(proj.title)}
        </h3>
        <p class="project-sub">${escapeHtml(proj.subtitle || '')}</p>
        <p class="project-summary">${escapeHtml(proj.summary || '')}</p>

        ${
          proj.highlights && proj.highlights.length
            ? `<div style="margin-bottom:20px;">
                <div class="edu-coursework-label">Engineering Highlights</div>
                <ul class="project-highlights" style="margin-bottom:0;">
                  ${proj.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
                </ul>
              </div>`
            : ''
        }

        <div class="edu-coursework-label">Technology Stack</div>
        <div class="tech-row">
          ${(proj.tech || []).map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
        </div>

        <div class="project-actions" style="padding-top:16px;border-top:1px solid var(--line);">
          ${
            demo
              ? `<a href="${escapeHtml(demo)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
                  <span>Open Live Demo</span>
                  ${ICONS.arrowUpRight}
                </a>`
              : ''
          }
          ${
            gh
              ? `<a href="${escapeHtml(gh)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
                  ${ICONS.github}
                  <span>View on GitHub</span>
                  ${ICONS.arrowUpRight}
                </a>`
              : ''
          }
          ${
            !demo
              ? `<span class="mono" style="font-size:0.72rem;color:var(--ink-muted);">Backend-focused repository — no hosted demo URL listed.</span>`
              : ''
          }
        </div>
      </div>
    `;

    document.getElementById('projectModalClose').addEventListener('click', closeProjectModal);
    const prevBtn = document.getElementById('modalPrevSlide');
    const nextBtn = document.getElementById('modalNextSlide');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        activeModalSlide -= 1;
        renderModalContent();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        activeModalSlide += 1;
        renderModalContent();
      });
    }
    card.querySelectorAll('[data-modal-thumb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeModalSlide = Number(btn.getAttribute('data-modal-thumb'));
        renderModalContent();
      });
    });
  }

  function openProjectModal(projectId) {
    const proj = (state.projects || []).find((p) => p.id === projectId);
    if (!proj) return;
    activeModalProjectId = projectId;
    activeModalSlide = projectSlideIndex[projectId] || 0;
    renderModalContent();
    const modal = document.getElementById('projectModal');
    modal.classList.add('open');
    document.body.classList.add('modal-open');
  }

  function closeProjectModal() {
    const modal = document.getElementById('projectModal');
    if (modal) modal.classList.remove('open');
    document.body.classList.remove('modal-open');
    activeModalProjectId = null;
  }

  function renderExperience() {
    const section = document.getElementById('experience');
    const visible = state.settings.sectionVisibility.experience;
    section.hidden = !visible;
    if (!visible) return;

    const items = state.experience || [];
    const html = items.length
      ? items
          .map((exp) => {
            const cert = safeUrl(exp.certificateUrl);
            return `
            <article class="timeline-item">
              <div class="timeline-meta">
                <span class="timeline-period">${escapeHtml(exp.period)}</span>
                <span class="timeline-location">${escapeHtml(exp.location)}</span>
                <span class="timeline-type">${escapeHtml(exp.type || 'Experience')}</span>
              </div>
              <div>
                <div class="timeline-head">
                  <h3 class="timeline-role">${escapeHtml(exp.role)}</h3>
                  ${
                    cert
                      ? `<a href="${escapeHtml(cert)}" target="_blank" rel="noopener noreferrer" class="cert-link">
                          ${ICONS.award}
                          <span>Certificate</span>
                          ${ICONS.arrowUpRight}
                        </a>`
                      : ''
                  }
                </div>
                <div class="timeline-org">${escapeHtml(exp.organization)}</div>
                <ul class="timeline-bullets">
                  ${(exp.highlights || []).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
                </ul>
                <div class="tech-row" style="margin-bottom:0;">
                  ${(exp.tech || []).map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
                </div>
              </div>
            </article>`;
          })
          .join('')
      : `<div class="empty-state">No experience items yet. Add one from the Side Admin Panel.</div>`;

    document.getElementById('experienceContainer').innerHTML = `
      <div class="section-header split">
        <div>
          <span class="eyebrow">Experience &amp; Training</span>
          <h2 class="section-title" id="experienceHeading" style="margin-top:10px;">Hands-on Engineering</h2>
        </div>
        <p class="section-subtitle">
          Internships and certified full-stack training with direct links to each verified certificate.
        </p>
      </div>
      <div class="timeline">${html}</div>
    `;
  }

  function renderEducation() {
    const section = document.getElementById('education');
    const visible = state.settings.sectionVisibility.education;
    section.hidden = !visible;
    if (!visible) return;

    const items = state.education || [];
    const html = items
      .map(
        (ed) => `
        <article class="edu-item">
          <div class="timeline-meta">
            <span class="timeline-period">${escapeHtml(ed.period)}</span>
            <span class="timeline-location">${escapeHtml(ed.location)}</span>
          </div>
          <div>
            <h3 class="edu-inst">${escapeHtml(ed.institution)}</h3>
            <p class="edu-degree">${escapeHtml(ed.degree)}</p>
            <div class="edu-coursework-label">Relevant Coursework</div>
            <div class="tech-row" style="margin-bottom:0;">
              ${(ed.coursework || []).map((c) => `<span class="tech-tag">${escapeHtml(c)}</span>`).join('')}
            </div>
          </div>
        </article>`
      )
      .join('');

    document.getElementById('educationContainer').innerHTML = `
      <div class="section-header">
        <span class="eyebrow">Education</span>
        <h2 class="section-title" id="educationHeading">Academic Foundation</h2>
      </div>
      <div class="edu-grid">${html}</div>
    `;
  }

  function renderDSA() {
    const section = document.getElementById('dsa');
    const visible = state.settings.sectionVisibility.dsa;
    section.hidden = !visible;
    if (!visible) return;

    const cp = state.competitiveProgramming;
    const url = safeUrl(cp.profileUrl);

    document.getElementById('dsaContainer').innerHTML = `
      <div class="section-header split">
        <div>
          <span class="eyebrow">Competitive Programming</span>
          <h2 class="section-title" id="dsaHeading" style="margin-top:10px;">Problem Solving &amp; DSA</h2>
        </div>
        <p class="section-subtitle">Consistent algorithmic practice across arrays, binary search, hashing, two pointers, linked lists, matrices, and sorting.</p>
      </div>

      <div class="dsa-layout">
        <div>
          <div class="dsa-platform">${escapeHtml(cp.platform)} · ${escapeHtml(cp.year || '')}</div>
          <div class="dsa-count">${escapeHtml(cp.problemsSolved)}</div>
          <p class="dsa-note">Data Structures &amp; Algorithms problems solved — ${escapeHtml(cp.complexityNote)}.</p>
          ${
            url
              ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="btn btn-accent btn-sm">
                  ${ICONS.code}
                  <span>Profile: ${escapeHtml(cp.handle)}</span>
                  ${ICONS.arrowUpRight}
                </a>`
              : ''
          }
        </div>

        <div>
          <div class="badge-group-title">
            <span>Specialist Badges</span>
            <span>${escapeHtml(cp.specialistBadgesCount ?? (cp.specialistBadges || []).length)} Earned</span>
          </div>
          <div class="badge-grid">
            ${(cp.specialistBadges || []).map((b) => `<span class="badge-chip">${escapeHtml(b)}</span>`).join('')}
          </div>

          <div class="achiever-strip">
            <div class="achiever-count">${escapeHtml(cp.achieverBadgesCount ?? 7)}</div>
            <div class="achiever-text">
              <strong style="color:var(--ink);">Achiever Badges</strong><br />
              ${escapeHtml(cp.achieverSummary || 'Earned for consistent DSA milestones.')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderSkills() {
    const section = document.getElementById('skills');
    const visible = state.settings.sectionVisibility.skills;
    section.hidden = !visible;
    if (!visible) return;

    const rows = (state.skills || [])
      .map(
        (group) => `
        <div class="skill-row">
          <div class="skill-category">${escapeHtml(group.category)}</div>
          <div class="skill-items">
            ${(group.items || []).map((item) => `<span class="skill-item">${escapeHtml(item)}</span>`).join('')}
          </div>
        </div>`
      )
      .join('');

    document.getElementById('skillsContainer').innerHTML = `
      <div class="section-header split">
        <div>
          <span class="eyebrow">Technical Toolkit</span>
          <h2 class="section-title" id="skillsHeading" style="margin-top:10px;">Languages, Stack &amp; Core CS</h2>
        </div>
        <p class="section-subtitle">Practical tools used to design, build, test, and deploy full-stack applications.</p>
      </div>
      <div class="skills-rows">${rows}</div>
    `;
  }

  function renderContact() {
    const section = document.getElementById('contact');
    const visible = state.settings.sectionVisibility.contact;
    section.hidden = !visible;
    if (!visible) return;

    const p = state.profile;
    const linkedin = safeUrl(p.socials?.linkedin);
    const github = safeUrl(p.socials?.github);
    const code360 = safeUrl(p.socials?.code360);

    document.getElementById('contactContainer').innerHTML = `
      <div class="contact-grid">
        <div>
          <span class="eyebrow">Contact</span>
          <h2 class="section-title" id="contactHeading" style="margin-top:10px;margin-bottom:14px;">
            Let’s build something <span class="serif-italic" style="color:var(--accent-text);">meaningful</span>.
          </h2>
          <p class="section-subtitle" style="max-width:440px;">
            Available for Software Developer roles, full-stack internships, and engineering collaborations.
          </p>

          <div class="contact-list">
            <div class="contact-item">
              <div>
                <span class="contact-label">Email</span>
                <a href="${escapeHtml(safeUrl(p.emailHref || `mailto:${p.email}`))}" class="contact-value">${escapeHtml(p.email)}</a>
              </div>
              <button type="button" class="btn-icon" data-copy="${escapeHtml(p.email)}" title="Copy email" aria-label="Copy email">
                ${ICONS.copy}
              </button>
            </div>

            <div class="contact-item">
              <div>
                <span class="contact-label">Phone</span>
                <a href="${escapeHtml(safeUrl(p.phoneHref || `tel:${p.phone}`))}" class="contact-value">${escapeHtml(p.phone)}</a>
              </div>
              <button type="button" class="btn-icon" data-copy="${escapeHtml(p.phone)}" title="Copy phone" aria-label="Copy phone">
                ${ICONS.copy}
              </button>
            </div>

            <div class="contact-item">
              <div>
                <span class="contact-label">Location</span>
                <span class="contact-value">${escapeHtml(p.location)}</span>
              </div>
            </div>

            <div class="contact-item">
              <div>
                <span class="contact-label">Profiles</span>
                <div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:4px;">
                  ${linkedin ? `<a href="${escapeHtml(linkedin)}" target="_blank" rel="noopener noreferrer" class="text-link">LinkedIn ${ICONS.arrowUpRight}</a>` : ''}
                  ${github ? `<a href="${escapeHtml(github)}" target="_blank" rel="noopener noreferrer" class="text-link">GitHub ${ICONS.arrowUpRight}</a>` : ''}
                  ${code360 ? `<a href="${escapeHtml(code360)}" target="_blank" rel="noopener noreferrer" class="text-link">Code360 ${ICONS.arrowUpRight}</a>` : ''}
                </div>
              </div>
            </div>
          </div>
        </div>

        <form class="contact-form" id="contactForm" novalidate>
          <div style="margin-bottom:4px;">
            <div class="edu-coursework-label" style="margin-bottom:4px;">Send a Message</div>
            <p class="form-note">Delivered straight to Shivam’s private cloud-synced Inbox.</p>
          </div>
          <div class="form-row">
            <div class="field">
              <label for="cfName">Your Name</label>
              <input id="cfName" name="name" type="text" maxlength="120" placeholder="Aarav Sharma" required />
            </div>
            <div class="field">
              <label for="cfEmail">Email Address</label>
              <input id="cfEmail" name="email" type="email" maxlength="254" placeholder="aarav@company.com" required />
            </div>
          </div>
          <div class="field">
            <label for="cfSubject">Subject</label>
            <input id="cfSubject" name="subject" type="text" maxlength="200" placeholder="Software Developer Opportunity" required />
          </div>
          <div class="field">
            <label for="cfBody">Message</label>
            <textarea id="cfBody" name="body" maxlength="5000" placeholder="Tell me about the role or project..." required></textarea>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
            <button type="submit" class="btn btn-primary" id="cfSubmitBtn">
              ${ICONS.send}
              <span>Send Message</span>
            </button>
            <a href="${escapeHtml(safeUrl(p.emailHref || `mailto:${p.email}`))}" class="text-link">
              Or email directly ${ICONS.arrowUpRight}
            </a>
          </div>
        </form>
      </div>
    `;

    const form = document.getElementById('contactForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const subject = form.subject.value.trim();
      const body = form.body.value.trim();
      const emailRegex = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
      if (!name || !email || !subject || !body) {
        showToast('Please fill in all fields');
        return;
      }
      if (!emailRegex.test(email)) {
        showToast('Please enter a valid email address');
        return;
      }
      const btn = document.getElementById('cfSubmitBtn');
      const prevHtml = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = 'Sending…';
      try {
        if (window.FirebasePortfolio && window.FirebasePortfolio.submitContactMessage) {
          await window.FirebasePortfolio.submitContactMessage({ name, email, subject, body });
          form.reset();
          showToast('Message delivered to cloud Inbox!');
        } else {
          showToast('Cloud database is still connecting — please retry in a moment.');
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        showToast(msg.includes('{') ? 'Could not send message right now. Please email directly.' : msg || 'Send failed');
      } finally {
        btn.disabled = false;
        btn.innerHTML = prevHtml;
      }
    });
  }

  function renderFooter() {
    const p = state.profile;
    const linkedin = safeUrl(p.socials?.linkedin);
    const github = safeUrl(p.socials?.github);
    const code360 = safeUrl(p.socials?.code360);
    const resumeUrl = safeUrl(state.settings.resumePdfUrl);
    const year = new Date().getFullYear();

    document.getElementById('footerContainer').innerHTML = `
      <div class="footer-inner">
        <div class="footer-copy">© ${year} ${escapeHtml(p.name)} · ${escapeHtml(p.location)}</div>
        <div class="footer-links">
          ${linkedin ? `<a href="${escapeHtml(linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : ''}
          ${github ? `<a href="${escapeHtml(github)}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ''}
          ${code360 ? `<a href="${escapeHtml(code360)}" target="_blank" rel="noopener noreferrer">Code360</a>` : ''}
          ${resumeUrl ? `<a href="${escapeHtml(resumeUrl)}" target="_blank" rel="noopener noreferrer">Resume PDF</a>` : ''}
          <button type="button" id="footerAdminBtn">Admin Panel</button>
        </div>
      </div>
    `;

    const footerAdminBtn = document.getElementById('footerAdminBtn');
    if (footerAdminBtn) {
      footerAdminBtn.addEventListener('click', () => {
        if (window.PortfolioAdmin) window.PortfolioAdmin.open();
      });
    }
  }

  function bindCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach((btn) => {
      if (btn.dataset.copyBound) return;
      btn.dataset.copyBound = '1';
      btn.addEventListener('click', async () => {
        const text = btn.getAttribute('data-copy');
        try {
          await navigator.clipboard.writeText(text);
          showToast(`Copied: ${text}`);
        } catch {
          showToast(text);
        }
      });
    });
  }

  function renderPortfolio() {
    renderHeaderMeta();
    renderHero();
    renderProjects();
    renderExperience();
    renderEducation();
    renderDSA();
    renderSkills();
    renderContact();
    renderFooter();
    bindCopyButtons();
  }

  /* ---------- Global Interactions ---------- */
  function initInteractions() {
    // Public visitor theme toggle (localStorage only — never writes Firestore)
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      const nextTheme = state.settings.theme === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem('shivam_visitor_theme', nextTheme);
      } catch {
        // ignore
      }
      Store.update((draft) => {
        draft.settings.theme = nextTheme;
      }, 'theme');
      showToast(`Switched to ${nextTheme} theme`);
    });

    // Mobile menu
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    mobileBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', String(open));
      mobileBtn.innerHTML = open ? ICONS.close : ICONS.menu;
    });
    mobileNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        mobileBtn.setAttribute('aria-expanded', 'false');
        mobileBtn.innerHTML = ICONS.menu;
      });
    });

    // Project modal backdrop close
    const modal = document.getElementById('projectModal');
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProjectModal();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (modal.classList.contains('open')) {
          closeProjectModal();
        } else if (window.PortfolioAdmin && window.PortfolioAdmin.isOpen()) {
          window.PortfolioAdmin.close();
        }
      }
      if (modal.classList.contains('open') && activeModalProjectId) {
        if (e.key === 'ArrowRight') {
          activeModalSlide += 1;
          renderModalContent();
        } else if (e.key === 'ArrowLeft') {
          activeModalSlide -= 1;
          renderModalContent();
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (window.PortfolioAdmin) window.PortfolioAdmin.toggle();
      }
    });

    // Scroll progress bar + active nav link spy
    const progressEl = document.getElementById('scrollProgress');
    const sectionIds = ['projects', 'experience', 'education', 'dsa', 'skills', 'contact'];
    window.addEventListener(
      'scroll',
      () => {
        const scrollTop = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const pct = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
        progressEl.style.width = `${Math.min(100, Math.max(0, pct))}%`;

        let current = '';
        for (const id of sectionIds) {
          const el = document.getElementById(id);
          if (!el || el.hidden) continue;
          if (el.getBoundingClientRect().top <= 160) {
            current = id;
          }
        }
        document.querySelectorAll('.nav-link').forEach((link) => {
          link.classList.toggle('active', link.getAttribute('data-section') === current);
        });
      },
      { passive: true }
    );
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    renderPortfolio();
    initInteractions();
  });
})();
