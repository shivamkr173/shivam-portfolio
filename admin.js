/**
 * Shivam Kumar Portfolio — Side Admin Panel (Live CMS Studio)
 * Opens docked on the right side so Shivam can edit every section live and
 * immediately see changes reflected on the portfolio.
 * Note: The PIN gate is client-side for local/static convenience. For production
 * multi-user security, connect Firebase Auth + Firestore.
 */

(function () {
  'use strict';

  const Store = window.PortfolioStore;
  const { escapeHtml, safeUrl, formatDate, showToast, icons } = Store;

  const SESSION_UNLOCK_KEY = 'shivam_admin_unlocked_v1';

  let isOpen = false;
  let isExpanded = false;
  let activeTab = 'overview';
  let isUnlocked = false;

  const TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'profile', label: 'Profile' },
    { id: 'projects', label: 'Projects' },
    { id: 'experience', label: 'Experience' },
    { id: 'dsa', label: 'DSA & Edu' },
    { id: 'skills', label: 'Skills' },
    { id: 'inbox', label: 'Inbox' },
    { id: 'settings', label: 'Settings' }
  ];

  const IMAGE_PRESETS = [
    { label: 'Shivam Portrait', value: './assets/shivam_portrait.jpeg' },
    { label: 'Hero Desk', value: './assets/hero_workspace.jpg' },
    { label: 'Arc Dashboard', value: './assets/arc_dashboard.png' },
    { label: 'Arc Login', value: './assets/arc_login.png' },
    { label: 'KRCC Chat', value: './assets/krcc_chat_room.png' },
    { label: 'KRCC Call', value: './assets/krcc_video_call.png' },
    { label: 'Session Guard', value: './assets/project_session_guard.jpg' }
  ];

  function checkUnlocked() {
    const state = Store.get();
    if (!state.settings.adminLockEnabled) return true;
    try {
      return window.sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1';
    } catch {
      return isUnlocked;
    }
  }

  function setUnlocked(val) {
    isUnlocked = val;
    try {
      if (val) window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
      else window.sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    } catch {
      // ignore storage restrictions
    }
  }

  /* ---------- Salted PBKDF2-SHA256 Auth Helpers (Web Crypto API) ---------- */
  function bytesToHex(bytes) {
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function hexToBytes(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) {
      out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return out;
  }

  function timingSafeEqualHex(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
      return false;
    }
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  }

  async function sha256Hex(text) {
    const enc = new TextEncoder().encode(text);
    const buf = await window.crypto.subtle.digest('SHA-256', enc);
    return bytesToHex(new Uint8Array(buf));
  }

  async function pbkdf2Hex(password, saltHex, iterations) {
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const bits = await window.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: hexToBytes(saltHex),
        iterations: Number(iterations) || 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      256
    );
    return bytesToHex(new Uint8Array(bits));
  }

  async function verifyAdminPassword(password, auth) {
    if (!auth || !auth.salt || !auth.passwordHash) return false;
    const derived = await pbkdf2Hex(password, auth.salt, auth.iterations || 100000);
    return timingSafeEqualHex(derived, auth.passwordHash);
  }

  async function verifyAdminCredentials(username, password, auth) {
    if (!auth || !auth.salt || !auth.usernameHash || !auth.passwordHash) return false;
    const uHash = await sha256Hex(`${auth.salt}:${String(username || '').trim().toLowerCase()}`);
    const pOk = await verifyAdminPassword(password, auth);
    return timingSafeEqualHex(uHash, auth.usernameHash) && pOk;
  }

  async function createAdminAuthRecord(username, password) {
    const saltBytes = new Uint8Array(16);
    window.crypto.getRandomValues(saltBytes);
    const salt = bytesToHex(saltBytes);
    const iterations = 100000;
    const usernameHash = await sha256Hex(`${salt}:${String(username || '').trim().toLowerCase()}`);
    const passwordHash = await pbkdf2Hex(password, salt, iterations);
    return { usernameHash, salt, iterations, passwordHash };
  }

  const EYE_ICON =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF_ICON =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

  function open() {
    isOpen = true;
    isUnlocked = checkUnlocked();
    const drawer = document.getElementById('adminDrawer');
    const overlay = document.getElementById('adminOverlay');
    const trigger = document.getElementById('adminToggleBtn');

    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    overlay.classList.add('open');
    document.body.classList.add('drawer-open');
    trigger.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    renderAdmin();
  }

  function close() {
    isOpen = false;
    const drawer = document.getElementById('adminDrawer');
    const overlay = document.getElementById('adminOverlay');
    const trigger = document.getElementById('adminToggleBtn');

    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('open');
    document.body.classList.remove('drawer-open');
    trigger.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
  }

  function toggle() {
    if (isOpen) close();
    else open();
  }

  function toggleExpand() {
    isExpanded = !isExpanded;
    const drawer = document.getElementById('adminDrawer');
    const overlay = document.getElementById('adminOverlay');
    drawer.classList.toggle('expanded', isExpanded);
    overlay.classList.toggle('fullscreen-mode', isExpanded);
  }

  /* ---------- Build Complete Link Directory for Auditor ---------- */
  function collectAllLinks(state) {
    const list = [];
    const p = state.profile;
    if (p.email) list.push({ name: 'Email', url: p.emailHref || `mailto:${p.email}`, group: 'Profile' });
    if (p.phone) list.push({ name: 'Phone', url: p.phoneHref || `tel:${p.phone}`, group: 'Profile' });
    if (p.socials?.linkedin) list.push({ name: 'LinkedIn', url: p.socials.linkedin, group: 'Social' });
    if (p.socials?.github) list.push({ name: 'GitHub Profile', url: p.socials.github, group: 'Social' });
    if (p.socials?.code360) list.push({ name: 'Code360 Profile', url: p.socials.code360, group: 'Social' });
    if (state.settings.resumePdfUrl) list.push({ name: 'Resume PDF', url: state.settings.resumePdfUrl, group: 'Asset' });

    (state.experience || []).forEach((exp) => {
      if (exp.certificateUrl) {
        list.push({
          name: `${exp.organization} — Certificate`,
          url: exp.certificateUrl,
          group: 'Certificate'
        });
      }
    });

    (state.projects || []).forEach((proj) => {
      if (proj.github) list.push({ name: `${proj.title} — GitHub`, url: proj.github, group: 'Project' });
      if (proj.demo) list.push({ name: `${proj.title} — Live Demo`, url: proj.demo, group: 'Project' });
    });

    if (state.competitiveProgramming?.profileUrl && state.competitiveProgramming.profileUrl !== p.socials?.code360) {
      list.push({
        name: `${state.competitiveProgramming.platform} — ${state.competitiveProgramming.handle}`,
        url: state.competitiveProgramming.profileUrl,
        group: 'DSA'
      });
    }
    return list;
  }

  /* ---------- Array Helpers ---------- */
  function moveItem(arr, index, dir) {
    const next = index + dir;
    if (next < 0 || next >= arr.length) return;
    const tmp = arr[index];
    arr[index] = arr[next];
    arr[next] = tmp;
  }

  /* ---------- Tab Renderers ---------- */
  function renderOverview(state) {
    const unread = state.messages.filter((m) => !m.read).length;
    const certCount = (state.experience || []).filter((e) => Boolean(e.certificateUrl)).length;
    const links = collectAllLinks(state);

    return `
      <div class="admin-stats-grid">
        <div class="admin-stat">
          <div class="admin-stat-val">${state.projects.length}</div>
          <div class="admin-stat-lbl">Projects</div>
        </div>
        <div class="admin-stat">
          <div class="admin-stat-val">${certCount}</div>
          <div class="admin-stat-lbl">Certificates</div>
        </div>
        <div class="admin-stat">
          <div class="admin-stat-val">${escapeHtml(state.competitiveProgramming.problemsSolved)}</div>
          <div class="admin-stat-lbl">DSA Solved</div>
        </div>
        <div class="admin-stat">
          <div class="admin-stat-val">${unread} <span style="font-size:0.85rem;color:var(--ink-muted);">/ ${state.messages.length}</span></div>
          <div class="admin-stat-lbl">Unread Inbox</div>
        </div>
      </div>

      <div class="admin-block">
        <div class="admin-block-head">
          <h4 class="admin-block-title">Quick Actions</h4>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" data-goto-tab="projects">+ Manage Projects</button>
          <button type="button" class="btn btn-secondary btn-sm" data-goto-tab="profile">Edit Profile</button>
          <button type="button" class="btn btn-secondary btn-sm" data-goto-tab="inbox">Open Inbox (${unread})</button>
          <button type="button" class="btn btn-secondary btn-sm" id="ovExportBtn">Export JSON</button>
        </div>
      </div>

      <div class="admin-block">
        <div class="admin-block-head">
          <h4 class="admin-block-title">All Resume &amp; Portfolio Links (${links.length})</h4>
        </div>
        <div class="admin-link-list">
          ${links
            .map(
              (l) => `
            <div class="admin-link-row">
              <div class="admin-link-meta">
                <div class="admin-link-name">${escapeHtml(l.name)}</div>
                <div class="admin-link-url">${escapeHtml(l.url)}</div>
              </div>
              <a href="${escapeHtml(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer" class="admin-mini-btn">Open ↗</a>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderProfileTab(state) {
    const p = state.profile;
    const statsHtml = (p.stats || [])
      .map(
        (s, i) => `
      <div class="field-grid-2">
        <div class="field">
          <label>Stat ${i + 1} Value</label>
          <input type="text" data-stat-idx="${i}" data-stat-key="value" value="${escapeHtml(s.value)}" />
        </div>
        <div class="field">
          <label>Stat ${i + 1} Label</label>
          <input type="text" data-stat-idx="${i}" data-stat-key="label" value="${escapeHtml(s.label)}" />
        </div>
      </div>`
      )
      .join('');

    return `
      <div class="admin-block">
        <h4 class="admin-block-title">Identity &amp; Hero Copy</h4>
        <div class="field-grid-2">
          <div class="field">
            <label>Full Name</label>
            <input type="text" data-profile-key="name" value="${escapeHtml(p.name)}" />
          </div>
          <div class="field">
            <label>Header Monogram</label>
            <input type="text" data-profile-key="monogram" value="${escapeHtml(p.monogram)}" />
          </div>
        </div>
        <div class="field-grid-2">
          <div class="field">
            <label>Headline Lead</label>
            <input type="text" data-profile-key="roleHeadline" value="${escapeHtml(p.roleHeadline)}" />
          </div>
          <div class="field">
            <label>Serif Italic Word</label>
            <input type="text" data-profile-key="roleItalic" value="${escapeHtml(p.roleItalic || '')}" />
          </div>
        </div>
        <div class="field">
          <label>Headline Suffix</label>
          <input type="text" data-profile-key="roleSuffix" value="${escapeHtml(p.roleSuffix)}" />
        </div>
        <div class="field">
          <label>Availability Label</label>
          <input type="text" data-profile-key="availabilityLabel" value="${escapeHtml(p.availabilityLabel || '')}" />
        </div>
        <div class="field">
          <label>Summary</label>
          <textarea data-profile-key="summary">${escapeHtml(p.summary)}</textarea>
        </div>
      </div>

      <div class="admin-block">
        <h4 class="admin-block-title">Hero Visual</h4>
        <div class="field">
          <label>Image Path or URL</label>
          <input type="text" data-profile-key="heroImage" value="${escapeHtml(p.heroImage)}" />
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${IMAGE_PRESETS.map(
            (pr) => `<button type="button" class="admin-mini-btn" data-hero-preset="${escapeHtml(pr.value)}">${escapeHtml(pr.label)}</button>`
          ).join('')}
          <label class="admin-mini-btn" style="cursor:pointer;">
            Upload Image
            <input type="file" accept="image/*" id="heroImageUpload" hidden />
          </label>
        </div>
        <div class="field">
          <label>Image Caption</label>
          <input type="text" data-profile-key="heroCaption" value="${escapeHtml(p.heroCaption || '')}" />
        </div>
      </div>

      <div class="admin-block">
        <h4 class="admin-block-title">Contact &amp; Social Links</h4>
        <div class="field-grid-2">
          <div class="field">
            <label>Location</label>
            <input type="text" data-profile-key="location" value="${escapeHtml(p.location)}" />
          </div>
          <div class="field">
            <label>Phone</label>
            <input type="text" data-profile-key="phone" value="${escapeHtml(p.phone)}" />
          </div>
        </div>
        <div class="field">
          <label>Email</label>
          <input type="email" data-profile-key="email" value="${escapeHtml(p.email)}" />
        </div>
        <div class="field">
          <label>LinkedIn URL</label>
          <input type="url" data-social-key="linkedin" value="${escapeHtml(p.socials?.linkedin || '')}" />
        </div>
        <div class="field">
          <label>GitHub Profile URL</label>
          <input type="url" data-social-key="github" value="${escapeHtml(p.socials?.github || '')}" />
        </div>
        <div class="field">
          <label>Code360 Profile URL</label>
          <input type="url" data-social-key="code360" value="${escapeHtml(p.socials?.code360 || '')}" />
        </div>
        <div class="field">
          <label>Resume PDF URL / Path</label>
          <input type="text" id="resumePdfUrlInput" value="${escapeHtml(state.settings.resumePdfUrl || '')}" />
        </div>
      </div>

      <div class="admin-block">
        <h4 class="admin-block-title">Hero Highlight Metrics</h4>
        ${statsHtml}
      </div>
    `;
  }

  function renderProjectsTab(state) {
    const cards = (state.projects || [])
      .map(
        (proj, i) => `
      <div class="admin-item-card">
        <div class="admin-item-head">
          <h5 class="admin-item-title">${i + 1}. ${escapeHtml(proj.title || 'Untitled Project')}</h5>
          <div class="admin-item-actions">
            <button type="button" class="admin-mini-btn" data-proj-move="${i}" data-dir="-1" title="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="admin-mini-btn" data-proj-move="${i}" data-dir="1" title="Move down" ${i === state.projects.length - 1 ? 'disabled' : ''}>↓</button>
            <button type="button" class="admin-mini-btn danger" data-proj-del="${i}">Delete</button>
          </div>
        </div>
        <div class="field-grid-2">
          <div class="field">
            <label>Title</label>
            <input type="text" data-proj-idx="${i}" data-proj-key="title" value="${escapeHtml(proj.title)}" />
          </div>
          <div class="field">
            <label>Year</label>
            <input type="text" data-proj-idx="${i}" data-proj-key="year" value="${escapeHtml(proj.year || '')}" />
          </div>
        </div>
        <div class="field-grid-2">
          <div class="field">
            <label>Subtitle</label>
            <input type="text" data-proj-idx="${i}" data-proj-key="subtitle" value="${escapeHtml(proj.subtitle || '')}" />
          </div>
          <div class="field">
            <label>Category</label>
            <input type="text" data-proj-idx="${i}" data-proj-key="category" value="${escapeHtml(proj.category || '')}" />
          </div>
        </div>
        <div class="field">
          <label>Summary</label>
          <textarea data-proj-idx="${i}" data-proj-key="summary">${escapeHtml(proj.summary || '')}</textarea>
        </div>
        <div class="field">
          <label>Highlights (one bullet per line)</label>
          <textarea data-proj-idx="${i}" data-proj-key="highlights">${escapeHtml((proj.highlights || []).join('\n'))}</textarea>
        </div>
        <div class="field">
          <label>Tech Stack (comma-separated)</label>
          <input type="text" data-proj-idx="${i}" data-proj-key="tech" value="${escapeHtml((proj.tech || []).join(', '))}" />
        </div>
        <div class="field-grid-2">
          <div class="field">
            <label>GitHub URL</label>
            <input type="url" data-proj-idx="${i}" data-proj-key="github" value="${escapeHtml(proj.github || '')}" />
          </div>
          <div class="field">
            <label>Live Demo URL</label>
            <input type="url" data-proj-idx="${i}" data-proj-key="demo" value="${escapeHtml(proj.demo || '')}" />
          </div>
        </div>
        <div class="field">
          <label>Cover Image Path / URL</label>
          <input type="text" data-proj-idx="${i}" data-proj-key="image" value="${escapeHtml(proj.image || '')}" />
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${IMAGE_PRESETS.map(
            (pr) => `<button type="button" class="admin-mini-btn" data-proj-preset="${i}" data-preset-val="${escapeHtml(pr.value)}">${escapeHtml(pr.label)}</button>`
          ).join('')}
        </div>
      </div>`
      )
      .join('');

    return `
      <div class="admin-block">
        <div class="admin-block-head">
          <h4 class="admin-block-title">Projects (${state.projects.length})</h4>
          <button type="button" class="btn btn-accent btn-sm" id="addProjectBtn">+ Add Project</button>
        </div>
        ${cards || '<div class="empty-state">No projects yet. Click "+ Add Project".</div>'}
      </div>
    `;
  }

  function renderExperienceTab(state) {
    const cards = (state.experience || [])
      .map(
        (exp, i) => `
      <div class="admin-item-card">
        <div class="admin-item-head">
          <h5 class="admin-item-title">${escapeHtml(exp.organization || 'Organization')}</h5>
          <div class="admin-item-actions">
            <button type="button" class="admin-mini-btn" data-exp-move="${i}" data-dir="-1" ${i === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="admin-mini-btn" data-exp-move="${i}" data-dir="1" ${i === state.experience.length - 1 ? 'disabled' : ''}>↓</button>
            <button type="button" class="admin-mini-btn danger" data-exp-del="${i}">Delete</button>
          </div>
        </div>
        <div class="field-grid-2">
          <div class="field">
            <label>Role / Program</label>
            <input type="text" data-exp-idx="${i}" data-exp-key="role" value="${escapeHtml(exp.role)}" />
          </div>
          <div class="field">
            <label>Type</label>
            <input type="text" data-exp-idx="${i}" data-exp-key="type" value="${escapeHtml(exp.type || '')}" />
          </div>
        </div>
        <div class="field-grid-2">
          <div class="field">
            <label>Organization</label>
            <input type="text" data-exp-idx="${i}" data-exp-key="organization" value="${escapeHtml(exp.organization)}" />
          </div>
          <div class="field">
            <label>Period</label>
            <input type="text" data-exp-idx="${i}" data-exp-key="period" value="${escapeHtml(exp.period)}" />
          </div>
        </div>
        <div class="field-grid-2">
          <div class="field">
            <label>Location</label>
            <input type="text" data-exp-idx="${i}" data-exp-key="location" value="${escapeHtml(exp.location)}" />
          </div>
          <div class="field">
            <label>Certificate URL</label>
            <input type="url" data-exp-idx="${i}" data-exp-key="certificateUrl" value="${escapeHtml(exp.certificateUrl || '')}" />
          </div>
        </div>
        <div class="field">
          <label>Tech Stack (comma-separated)</label>
          <input type="text" data-exp-idx="${i}" data-exp-key="tech" value="${escapeHtml((exp.tech || []).join(', '))}" />
        </div>
        <div class="field">
          <label>Highlights (one bullet per line)</label>
          <textarea data-exp-idx="${i}" data-exp-key="highlights">${escapeHtml((exp.highlights || []).join('\n'))}</textarea>
        </div>
      </div>`
      )
      .join('');

    return `
      <div class="admin-block">
        <div class="admin-block-head">
          <h4 class="admin-block-title">Experience &amp; Training (${state.experience.length})</h4>
          <button type="button" class="btn btn-accent btn-sm" id="addExpBtn">+ Add Entry</button>
        </div>
        ${cards}
      </div>
    `;
  }

  function renderDsaEduTab(state) {
    const cp = state.competitiveProgramming;
    const eduCards = (state.education || [])
      .map(
        (ed, i) => `
      <div class="admin-item-card">
        <div class="admin-item-head">
          <h5 class="admin-item-title">${escapeHtml(ed.institution)}</h5>
          <button type="button" class="admin-mini-btn danger" data-edu-del="${i}">Delete</button>
        </div>
        <div class="field">
          <label>Institution</label>
          <input type="text" data-edu-idx="${i}" data-edu-key="institution" value="${escapeHtml(ed.institution)}" />
        </div>
        <div class="field">
          <label>Degree</label>
          <input type="text" data-edu-idx="${i}" data-edu-key="degree" value="${escapeHtml(ed.degree)}" />
        </div>
        <div class="field-grid-2">
          <div class="field">
            <label>Period</label>
            <input type="text" data-edu-idx="${i}" data-edu-key="period" value="${escapeHtml(ed.period)}" />
          </div>
          <div class="field">
            <label>Location</label>
            <input type="text" data-edu-idx="${i}" data-edu-key="location" value="${escapeHtml(ed.location)}" />
          </div>
        </div>
        <div class="field">
          <label>Coursework (comma-separated)</label>
          <input type="text" data-edu-idx="${i}" data-edu-key="coursework" value="${escapeHtml((ed.coursework || []).join(', '))}" />
        </div>
      </div>`
      )
      .join('');

    return `
      <div class="admin-block">
        <h4 class="admin-block-title">Competitive Programming (DSA)</h4>
        <div class="field-grid-2">
          <div class="field">
            <label>Platform</label>
            <input type="text" data-cp-key="platform" value="${escapeHtml(cp.platform)}" />
          </div>
          <div class="field">
            <label>Year</label>
            <input type="text" data-cp-key="year" value="${escapeHtml(cp.year || '')}" />
          </div>
        </div>
        <div class="field-grid-2">
          <div class="field">
            <label>Handle</label>
            <input type="text" data-cp-key="handle" value="${escapeHtml(cp.handle)}" />
          </div>
          <div class="field">
            <label>Problems Solved</label>
            <input type="text" data-cp-key="problemsSolved" value="${escapeHtml(cp.problemsSolved)}" />
          </div>
        </div>
        <div class="field">
          <label>Profile URL</label>
          <input type="url" data-cp-key="profileUrl" value="${escapeHtml(cp.profileUrl || '')}" />
        </div>
        <div class="field">
          <label>Complexity Note</label>
          <input type="text" data-cp-key="complexityNote" value="${escapeHtml(cp.complexityNote || '')}" />
        </div>
        <div class="field">
          <label>Specialist Badges (comma-separated)</label>
          <input type="text" data-cp-key="specialistBadges" value="${escapeHtml((cp.specialistBadges || []).join(', '))}" />
        </div>
        <div class="field-grid-2">
          <div class="field">
            <label>Specialist Count</label>
            <input type="number" data-cp-key="specialistBadgesCount" value="${escapeHtml(cp.specialistBadgesCount ?? 7)}" />
          </div>
          <div class="field">
            <label>Achiever Count</label>
            <input type="number" data-cp-key="achieverBadgesCount" value="${escapeHtml(cp.achieverBadgesCount ?? 7)}" />
          </div>
        </div>
        <div class="field">
          <label>Achiever Summary</label>
          <textarea data-cp-key="achieverSummary">${escapeHtml(cp.achieverSummary || '')}</textarea>
        </div>
      </div>

      <div class="admin-block">
        <div class="admin-block-head">
          <h4 class="admin-block-title">Education</h4>
          <button type="button" class="btn btn-accent btn-sm" id="addEduBtn">+ Add Education</button>
        </div>
        ${eduCards}
      </div>
    `;
  }

  function renderSkillsTab(state) {
    const cards = (state.skills || [])
      .map(
        (sk, i) => `
      <div class="admin-item-card">
        <div class="admin-item-head">
          <h5 class="admin-item-title">${escapeHtml(sk.category)}</h5>
          <div class="admin-item-actions">
            <button type="button" class="admin-mini-btn" data-sk-move="${i}" data-dir="-1" ${i === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="admin-mini-btn" data-sk-move="${i}" data-dir="1" ${i === state.skills.length - 1 ? 'disabled' : ''}>↓</button>
            <button type="button" class="admin-mini-btn danger" data-sk-del="${i}">Delete</button>
          </div>
        </div>
        <div class="field">
          <label>Category Name</label>
          <input type="text" data-sk-idx="${i}" data-sk-key="category" value="${escapeHtml(sk.category)}" />
        </div>
        <div class="field">
          <label>Skills (comma-separated)</label>
          <input type="text" data-sk-idx="${i}" data-sk-key="items" value="${escapeHtml((sk.items || []).join(', '))}" />
        </div>
      </div>`
      )
      .join('');

    return `
      <div class="admin-block">
        <div class="admin-block-head">
          <h4 class="admin-block-title">Technical Skill Groups (${state.skills.length})</h4>
          <button type="button" class="btn btn-accent btn-sm" id="addSkillBtn">+ Add Group</button>
        </div>
        ${cards}
      </div>
    `;
  }

  function renderInboxTab(state) {
    const msgs = state.messages || [];
    return `
      <div class="admin-block">
        <div class="admin-block-head">
          <h4 class="admin-block-title">Contact Messages (${msgs.length})</h4>
          ${
            msgs.some((m) => m.read)
              ? `<button type="button" class="admin-mini-btn" id="clearReadMsgsBtn">Clear Read</button>`
              : ''
          }
        </div>
        ${
          msgs.length
            ? msgs
                .map(
                  (m) => `
              <div class="msg-card ${m.read ? '' : 'unread'}">
                <div class="msg-meta">
                  <span>${escapeHtml(m.name)} · ${escapeHtml(m.email)}</span>
                  <span>${escapeHtml(formatDate(m.createdAt))}</span>
                </div>
                <div class="msg-subject">${escapeHtml(m.subject)}</div>
                <p class="msg-body">${escapeHtml(m.body)}</p>
                <div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:4px;">
                  <button type="button" class="admin-mini-btn" data-msg-toggle="${escapeHtml(m.id)}">
                    ${m.read ? 'Mark Unread' : 'Mark Read'}
                  </button>
                  <a class="admin-mini-btn" href="mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent('Re: ' + m.subject)}">Reply ↗</a>
                  <button type="button" class="admin-mini-btn danger" data-msg-del="${escapeHtml(m.id)}">Delete</button>
                </div>
              </div>`
                )
                .join('')
            : `<div class="empty-state">Inbox is empty. Test it by submitting the Contact form on the portfolio.</div>`
        }
      </div>
    `;
  }

  function renderSettingsTab(state) {
    const s = state.settings;
    const accents = [
      { id: 'copper', label: 'Copper', color: '#d98245' },
      { id: 'sage', label: 'Sage', color: '#7da684' },
      { id: 'cobalt', label: 'Slate Blue', color: '#6c96c8' },
      { id: 'crimson', label: 'Terracotta', color: '#cc6d5e' }
    ];
    const sections = [
      { key: 'projects', label: 'Projects Section' },
      { key: 'experience', label: 'Experience & Training' },
      { key: 'education', label: 'Education' },
      { key: 'dsa', label: 'DSA & Code360' },
      { key: 'skills', label: 'Technical Skills' },
      { key: 'contact', label: 'Contact Section' }
    ];

    return `
      <div class="admin-block">
        <h4 class="admin-block-title">Appearance</h4>
        <div class="swatch-row">
          <button type="button" class="swatch-btn ${s.theme === 'dark' ? 'active' : ''}" data-set-theme="dark">
            <span class="swatch-dot" style="background:#0f0e0d;border:1px solid #666;"></span>
            <span>Warm Obsidian</span>
          </button>
          <button type="button" class="swatch-btn ${s.theme === 'light' ? 'active' : ''}" data-set-theme="light">
            <span class="swatch-dot" style="background:#f5f2ec;border:1px solid #999;"></span>
            <span>Alabaster Paper</span>
          </button>
        </div>
        <div class="swatch-row">
          ${accents
            .map(
              (a) => `
            <button type="button" class="swatch-btn ${s.accent === a.id ? 'active' : ''}" data-set-accent="${a.id}">
              <span class="swatch-dot" style="background:${a.color};"></span>
              <span>${a.label}</span>
            </button>`
            )
            .join('')}
        </div>
        <div class="toggle-row" style="margin-top:4px;">
          <span>Cursor Animations (Trail, Glow &amp; Tilt)</span>
          <label class="switch">
            <input type="checkbox" id="toggleCursorEffects" ${s.cursorEffects !== false ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>
      </div>

      <div class="admin-block">
        <h4 class="admin-block-title">Section Visibility</h4>
        <div>
          ${sections
            .map(
              (sec) => `
            <div class="toggle-row">
              <span>${sec.label}</span>
              <label class="switch">
                <input type="checkbox" data-vis-key="${sec.key}" ${s.sectionVisibility[sec.key] ? 'checked' : ''} />
                <span class="slider"></span>
              </label>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="admin-block">
        <h4 class="admin-block-title">Admin Security &amp; Password</h4>
        <div class="toggle-row">
          <span>Require sign-in to open Admin</span>
          <label class="switch">
            <input type="checkbox" id="toggleLockEnabled" ${s.adminLockEnabled ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>

        <form id="changePasswordForm" class="admin-change-pw-form" autocomplete="off">
          <div class="field">
            <label for="cpCurrentPw">Current Password</label>
            <input type="password" id="cpCurrentPw" placeholder="Enter current password" required autocomplete="current-password" />
          </div>
          <div class="field">
            <label for="cpNewUser">New Username <span style="opacity:0.6;">(optional)</span></label>
            <input type="text" id="cpNewUser" placeholder="Leave blank to keep current" autocomplete="username" />
          </div>
          <div class="field-grid-2">
            <div class="field">
              <label for="cpNewPw">New Password</label>
              <input type="password" id="cpNewPw" placeholder="Min. 6 chars" minlength="6" required autocomplete="new-password" />
            </div>
            <div class="field">
              <label for="cpConfirmPw">Confirm Password</label>
              <input type="password" id="cpConfirmPw" placeholder="Re-enter password" minlength="6" required autocomplete="new-password" />
            </div>
          </div>
          <div id="cpFeedback" class="pw-feedback" aria-live="polite"></div>
          <div>
            <button type="submit" class="btn btn-accent btn-sm" id="cpSubmitBtn">Update Credentials</button>
          </div>
        </form>
        <p class="form-note">Credentials are stored as salted PBKDF2-SHA256 hashes (no plaintext password saved). Updating here saves to this browser; use <strong>Copy data.js</strong> and push to GitHub to sync globally.</p>
      </div>

      <div class="admin-block">
        <h4 class="admin-block-title">Backup &amp; Code Export</h4>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" id="exportJsonBtn">Download JSON</button>
          <button type="button" class="btn btn-secondary btn-sm" id="copyDataJsBtn">Copy data.js</button>
          <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
            Import JSON
            <input type="file" accept="application/json" id="importJsonInput" hidden />
          </label>
        </div>
      </div>

      <div class="danger-zone">
        <h4 class="admin-block-title" style="color:var(--danger);">Reset Defaults</h4>
        <p class="form-note" style="color:var(--ink-secondary);">Restore original content and links from Shivam Kumar's 2026 resume PDF (your updated admin password is preserved).</p>
        <div>
          <button type="button" class="admin-mini-btn danger" id="resetDefaultsBtn">Reset Portfolio to Resume Defaults</button>
        </div>
      </div>
    `;
  }

  function renderLockScreen() {
    return `
      <div class="admin-lock-screen">
        <div class="admin-lock-icon">${icons.lock}</div>
        <div>
          <h3 style="margin:0 0 6px;font-family:var(--font-display);font-size:1.3rem;">Admin Studio Locked</h3>
          <p class="form-note">Sign in with your administrator credentials to manage this portfolio.</p>
        </div>
        <form class="admin-login-form" id="adminUnlockForm" autocomplete="off">
          <div class="field" style="text-align:left;">
            <label for="unlockUserInput">Username</label>
            <input type="text" id="unlockUserInput" placeholder="Enter username" autocomplete="username" required autofocus />
          </div>
          <div class="field" style="text-align:left;">
            <label for="unlockPassInput">Password</label>
            <div class="password-input-wrap">
              <input type="password" id="unlockPassInput" placeholder="Enter password" autocomplete="current-password" required />
              <button type="button" class="pw-toggle-btn" id="toggleLoginPwBtn" aria-label="Show password">${EYE_ICON}</button>
            </div>
          </div>
          <div id="loginErrorMsg" class="login-error-msg" aria-live="polite"></div>
          <button type="submit" class="btn btn-accent" id="loginSubmitBtn" style="width:100%;">Sign In</button>
        </form>
        <div class="admin-lock-hint">Protected administrator access</div>
      </div>
    `;
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(Store.get(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'shivam-portfolio-data.json';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Downloaded shivam-portfolio-data.json');
  }

  async function copyDataJs() {
    const key = window.PORTFOLIO_STORAGE_KEY || 'shivam_portfolio_cms_v3';
    const content = `window.PORTFOLIO_STORAGE_KEY = '${key}';\n\nwindow.DEFAULT_PORTFOLIO_DATA = ${JSON.stringify(
      Store.get(),
      null,
      2
    )};\n`;
    try {
      await navigator.clipboard.writeText(content);
      showToast('Copied data.js code to clipboard');
    } catch {
      showToast('Clipboard blocked — use Download JSON instead');
    }
  }

  /* ---------- Main Admin Renderer ---------- */
  function renderAdmin() {
    const root = document.getElementById('adminPanelContent');
    if (!root) return;
    const state = Store.get();

    const headerIcon = document.getElementById('adminHeaderIcon');
    const expandBtn = document.getElementById('adminExpandBtn');
    const lockBtn = document.getElementById('adminLockBtn');
    const closeBtn = document.getElementById('adminCloseBtn');
    if (headerIcon) headerIcon.innerHTML = icons.sliders;
    if (expandBtn) expandBtn.innerHTML = icons.expand;
    if (lockBtn) lockBtn.innerHTML = icons.lock;
    if (closeBtn) closeBtn.innerHTML = icons.close;

    if (!checkUnlocked()) {
      root.innerHTML = renderLockScreen();
      const form = document.getElementById('adminUnlockForm');
      const userEl = document.getElementById('unlockUserInput');
      const passEl = document.getElementById('unlockPassInput');
      const errEl = document.getElementById('loginErrorMsg');
      const submitBtn = document.getElementById('loginSubmitBtn');
      const eyeBtn = document.getElementById('toggleLoginPwBtn');

      if (eyeBtn) {
        eyeBtn.addEventListener('click', () => {
          const isPw = passEl.type === 'password';
          passEl.type = isPw ? 'text' : 'password';
          eyeBtn.innerHTML = isPw ? EYE_OFF_ICON : EYE_ICON;
          eyeBtn.setAttribute('aria-label', isPw ? 'Hide password' : 'Show password');
        });
      }

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errEl.textContent = '';
        const username = userEl.value.trim();
        const password = passEl.value;
        if (!username || !password) {
          errEl.textContent = 'Please enter both username and password.';
          return;
        }
        submitBtn.disabled = true;
        submitBtn.textContent = 'Verifying…';
        try {
          const ok = await verifyAdminCredentials(username, password, state.settings.adminAuth);
          if (ok) {
            setUnlocked(true);
            renderAdmin();
            showToast('Signed in to Admin Studio');
          } else {
            errEl.textContent = 'Invalid username or password.';
            passEl.value = '';
            passEl.focus();
          }
        } catch {
          errEl.textContent = 'Verification unavailable in this browser context (use HTTPS).';
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Sign In';
        }
      });
      return;
    }

    const unreadCount = state.messages.filter((m) => !m.read).length;
    const tabsHtml = TABS.map(
      (t) => `
      <button type="button" class="admin-tab ${activeTab === t.id ? 'active' : ''}" data-admin-tab="${t.id}">
        <span>${t.label}</span>
        ${t.id === 'inbox' && unreadCount > 0 ? `<span class="admin-badge">${unreadCount}</span>` : ''}
      </button>`
    ).join('');

    let bodyHtml = '';
    if (activeTab === 'overview') bodyHtml = renderOverview(state);
    else if (activeTab === 'profile') bodyHtml = renderProfileTab(state);
    else if (activeTab === 'projects') bodyHtml = renderProjectsTab(state);
    else if (activeTab === 'experience') bodyHtml = renderExperienceTab(state);
    else if (activeTab === 'dsa') bodyHtml = renderDsaEduTab(state);
    else if (activeTab === 'skills') bodyHtml = renderSkillsTab(state);
    else if (activeTab === 'inbox') bodyHtml = renderInboxTab(state);
    else if (activeTab === 'settings') bodyHtml = renderSettingsTab(state);

    root.innerHTML = `
      <div class="admin-tabs" role="tablist">${tabsHtml}</div>
      <div class="admin-body" id="adminBody">${bodyHtml}</div>
      <div class="admin-footer">
        <span>Auto-saved to localStorage</span>
        <span>Shortcut: Ctrl+Shift+A</span>
      </div>
    `;

    bindAdminEvents();
  }

  /* ---------- Event Binding for Live Two-Way Sync ---------- */
  function bindAdminEvents() {
    // Tab switching
    document.querySelectorAll('[data-admin-tab], [data-goto-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-admin-tab') || btn.getAttribute('data-goto-tab');
        renderAdmin();
      });
    });

    // Overview quick export
    const ovExportBtn = document.getElementById('ovExportBtn');
    if (ovExportBtn) ovExportBtn.addEventListener('click', exportJson);

    // Profile inputs (update live without destroying focus!)
    document.querySelectorAll('[data-profile-key]').forEach((el) => {
      el.addEventListener('input', () => {
        const key = el.getAttribute('data-profile-key');
        Store.update((d) => {
          d.profile[key] = el.value;
          if (key === 'email') d.profile.emailHref = `mailto:${el.value.trim()}`;
          if (key === 'phone') d.profile.phoneHref = `tel:${el.value.replace(/[^\d+]/g, '')}`;
        }, 'admin-input');
      });
    });

    document.querySelectorAll('[data-social-key]').forEach((el) => {
      el.addEventListener('input', () => {
        const key = el.getAttribute('data-social-key');
        Store.update((d) => {
          d.profile.socials[key] = el.value;
        }, 'admin-input');
      });
    });

    const resumeInput = document.getElementById('resumePdfUrlInput');
    if (resumeInput) {
      resumeInput.addEventListener('input', () => {
        Store.update((d) => {
          d.settings.resumePdfUrl = resumeInput.value;
        }, 'admin-input');
      });
    }

    document.querySelectorAll('[data-hero-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-hero-preset');
        Store.update((d) => {
          d.profile.heroImage = val;
        }, 'admin');
        renderAdmin();
        showToast('Hero image updated');
      });
    });

    const heroUpload = document.getElementById('heroImageUpload');
    if (heroUpload) {
      heroUpload.addEventListener('change', () => {
        const file = heroUpload.files && heroUpload.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          Store.update((d) => {
            d.profile.heroImage = reader.result;
          }, 'admin');
          renderAdmin();
          showToast('Uploaded custom hero image');
        };
        reader.readAsDataURL(file);
      });
    }

    document.querySelectorAll('[data-stat-idx]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.getAttribute('data-stat-idx'));
        const key = el.getAttribute('data-stat-key');
        Store.update((d) => {
          if (d.profile.stats[idx]) d.profile.stats[idx][key] = el.value;
        }, 'admin-input');
      });
    });

    // Projects CRUD
    const addProjBtn = document.getElementById('addProjectBtn');
    if (addProjBtn) {
      addProjBtn.addEventListener('click', () => {
        Store.update((d) => {
          d.projects.unshift({
            id: `proj-${Date.now()}`,
            title: 'New Project',
            subtitle: 'Short subtitle',
            year: String(new Date().getFullYear()),
            category: 'Full-Stack',
            featured: true,
            image: './assets/project_arcmarket.jpg',
            summary: 'Describe what this application does and the problem it solves.',
            tech: ['JavaScript', 'Node.js'],
            github: 'https://github.com/shivamkr173',
            demo: '',
            highlights: ['Key engineering outcome or feature.']
          });
        }, 'admin');
        renderAdmin();
        showToast('Added new project');
      });
    }

    document.querySelectorAll('[data-proj-idx]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.getAttribute('data-proj-idx'));
        const key = el.getAttribute('data-proj-key');
        Store.update((d) => {
          const item = d.projects[idx];
          if (!item) return;
          if (key === 'tech') {
            item.tech = el.value.split(',').map((s) => s.trim()).filter(Boolean);
          } else if (key === 'highlights') {
            item.highlights = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
          } else {
            item[key] = el.value;
          }
        }, 'admin-input');
      });
    });

    document.querySelectorAll('[data-proj-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-proj-preset'));
        const val = btn.getAttribute('data-preset-val');
        Store.update((d) => {
          if (d.projects[idx]) d.projects[idx].image = val;
        }, 'admin');
        renderAdmin();
        showToast('Cover image updated');
      });
    });

    document.querySelectorAll('[data-proj-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-proj-move'));
        const dir = Number(btn.getAttribute('data-dir'));
        Store.update((d) => moveItem(d.projects, idx, dir), 'admin');
        renderAdmin();
      });
    });

    document.querySelectorAll('[data-proj-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-proj-del'));
        Store.update((d) => {
          d.projects.splice(idx, 1);
        }, 'admin');
        renderAdmin();
        showToast('Project deleted');
      });
    });

    // Experience CRUD
    const addExpBtn = document.getElementById('addExpBtn');
    if (addExpBtn) {
      addExpBtn.addEventListener('click', () => {
        Store.update((d) => {
          d.experience.unshift({
            id: `exp-${Date.now()}`,
            role: 'Software Engineering Intern',
            organization: 'Company Name',
            period: 'Month Year – Month Year',
            location: 'Remote',
            type: 'Internship',
            certificateUrl: '',
            tech: ['JavaScript', 'React.js'],
            highlights: ['Describe impact and shipped features.']
          });
        }, 'admin');
        renderAdmin();
        showToast('Added experience entry');
      });
    }

    document.querySelectorAll('[data-exp-idx]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.getAttribute('data-exp-idx'));
        const key = el.getAttribute('data-exp-key');
        Store.update((d) => {
          const item = d.experience[idx];
          if (!item) return;
          if (key === 'tech') item.tech = el.value.split(',').map((s) => s.trim()).filter(Boolean);
          else if (key === 'highlights') item.highlights = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
          else item[key] = el.value;
        }, 'admin-input');
      });
    });

    document.querySelectorAll('[data-exp-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-exp-move'));
        const dir = Number(btn.getAttribute('data-dir'));
        Store.update((d) => moveItem(d.experience, idx, dir), 'admin');
        renderAdmin();
      });
    });

    document.querySelectorAll('[data-exp-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-exp-del'));
        Store.update((d) => d.experience.splice(idx, 1), 'admin');
        renderAdmin();
        showToast('Experience entry removed');
      });
    });

    // DSA & Education
    document.querySelectorAll('[data-cp-key]').forEach((el) => {
      el.addEventListener('input', () => {
        const key = el.getAttribute('data-cp-key');
        Store.update((d) => {
          if (key === 'specialistBadges') {
            d.competitiveProgramming.specialistBadges = el.value
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
          } else {
            d.competitiveProgramming[key] = el.value;
          }
        }, 'admin-input');
      });
    });

    const addEduBtn = document.getElementById('addEduBtn');
    if (addEduBtn) {
      addEduBtn.addEventListener('click', () => {
        Store.update((d) => {
          d.education.push({
            id: `edu-${Date.now()}`,
            institution: 'Institution Name',
            degree: 'Degree / Program',
            period: 'Year – Year',
            location: 'City, State',
            coursework: ['DSA', 'DBMS']
          });
        }, 'admin');
        renderAdmin();
      });
    }

    document.querySelectorAll('[data-edu-idx]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.getAttribute('data-edu-idx'));
        const key = el.getAttribute('data-edu-key');
        Store.update((d) => {
          const item = d.education[idx];
          if (!item) return;
          if (key === 'coursework') {
            item.coursework = el.value.split(',').map((s) => s.trim()).filter(Boolean);
          } else {
            item[key] = el.value;
          }
        }, 'admin-input');
      });
    });

    document.querySelectorAll('[data-edu-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-edu-del'));
        Store.update((d) => d.education.splice(idx, 1), 'admin');
        renderAdmin();
      });
    });

    // Skills CRUD
    const addSkillBtn = document.getElementById('addSkillBtn');
    if (addSkillBtn) {
      addSkillBtn.addEventListener('click', () => {
        Store.update((d) => {
          d.skills.push({
            id: `sk-${Date.now()}`,
            category: 'New Category',
            items: ['Skill 1', 'Skill 2']
          });
        }, 'admin');
        renderAdmin();
      });
    }

    document.querySelectorAll('[data-sk-idx]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.getAttribute('data-sk-idx'));
        const key = el.getAttribute('data-sk-key');
        Store.update((d) => {
          const item = d.skills[idx];
          if (!item) return;
          if (key === 'items') item.items = el.value.split(',').map((s) => s.trim()).filter(Boolean);
          else item[key] = el.value;
        }, 'admin-input');
      });
    });

    document.querySelectorAll('[data-sk-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-sk-move'));
        const dir = Number(btn.getAttribute('data-dir'));
        Store.update((d) => moveItem(d.skills, idx, dir), 'admin');
        renderAdmin();
      });
    });

    document.querySelectorAll('[data-sk-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-sk-del'));
        Store.update((d) => d.skills.splice(idx, 1), 'admin');
        renderAdmin();
      });
    });

    // Inbox actions
    document.querySelectorAll('[data-msg-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-msg-toggle');
        Store.update((d) => {
          const msg = d.messages.find((m) => m.id === id);
          if (msg) msg.read = !msg.read;
        }, 'admin');
        renderAdmin();
      });
    });

    document.querySelectorAll('[data-msg-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-msg-del');
        Store.update((d) => {
          d.messages = d.messages.filter((m) => m.id !== id);
        }, 'admin');
        renderAdmin();
        showToast('Message deleted');
      });
    });

    const clearReadBtn = document.getElementById('clearReadMsgsBtn');
    if (clearReadBtn) {
      clearReadBtn.addEventListener('click', () => {
        Store.update((d) => {
          d.messages = d.messages.filter((m) => !m.read);
        }, 'admin');
        renderAdmin();
        showToast('Cleared read messages');
      });
    }

    // Settings
    document.querySelectorAll('[data-set-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = btn.getAttribute('data-set-theme');
        Store.update((d) => {
          d.settings.theme = t;
        }, 'admin');
        renderAdmin();
      });
    });

    document.querySelectorAll('[data-set-accent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const a = btn.getAttribute('data-set-accent');
        Store.update((d) => {
          d.settings.accent = a;
        }, 'admin');
        renderAdmin();
      });
    });

    document.querySelectorAll('[data-vis-key]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const key = chk.getAttribute('data-vis-key');
        Store.update((d) => {
          d.settings.sectionVisibility[key] = chk.checked;
        }, 'admin');
      });
    });

    const cursorToggle = document.getElementById('toggleCursorEffects');
    if (cursorToggle) {
      cursorToggle.addEventListener('change', () => {
        Store.update((d) => {
          d.settings.cursorEffects = cursorToggle.checked;
        }, 'admin');
        showToast(cursorToggle.checked ? 'Cursor animations enabled' : 'Cursor animations disabled');
      });
    }

    const lockToggle = document.getElementById('toggleLockEnabled');
    if (lockToggle) {
      lockToggle.addEventListener('change', () => {
        Store.update((d) => {
          d.settings.adminLockEnabled = lockToggle.checked;
        }, 'admin');
      });
    }

    const changePwForm = document.getElementById('changePasswordForm');
    if (changePwForm) {
      changePwForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const curPw = document.getElementById('cpCurrentPw').value;
        const newUser = document.getElementById('cpNewUser').value.trim();
        const newPw = document.getElementById('cpNewPw').value;
        const confirmPw = document.getElementById('cpConfirmPw').value;
        const feedback = document.getElementById('cpFeedback');
        const submitBtn = document.getElementById('cpSubmitBtn');

        feedback.className = 'pw-feedback';
        feedback.textContent = '';

        if (newPw.length < 6) {
          feedback.classList.add('error');
          feedback.textContent = 'New password must be at least 6 characters.';
          return;
        }
        if (newPw !== confirmPw) {
          feedback.classList.add('error');
          feedback.textContent = 'New password and confirmation do not match.';
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Updating…';
        try {
          const auth = Store.get().settings.adminAuth;
          const validCur = await verifyAdminPassword(curPw, auth);
          if (!validCur) {
            feedback.classList.add('error');
            feedback.textContent = 'Current password is incorrect.';
            return;
          }

          let nextAuth;
          if (newUser) {
            nextAuth = await createAdminAuthRecord(newUser, newPw);
          } else {
            // Preserve existing username hash by keeping the same salt & re-hashing password with new salt only if username provided,
            // otherwise derive new password hash with existing salt so current username continues to match without ever storing it.
            const newPassHash = await pbkdf2Hex(newPw, auth.salt, auth.iterations || 100000);
            nextAuth = {
              usernameHash: auth.usernameHash,
              salt: auth.salt,
              iterations: auth.iterations || 100000,
              passwordHash: newPassHash
            };
          }

          Store.update((d) => {
            d.settings.adminAuth = nextAuth;
          }, 'admin');

          changePwForm.reset();
          feedback.classList.add('success');
          feedback.textContent = newUser
            ? 'Username & password updated!'
            : 'Password updated successfully!';
          showToast('Admin credentials updated');
        } catch {
          feedback.classList.add('error');
          feedback.textContent = 'Could not update credentials in this browser context.';
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Update Credentials';
        }
      });
    }

    const exportBtn = document.getElementById('exportJsonBtn');
    if (exportBtn) exportBtn.addEventListener('click', exportJson);

    const copyBtn = document.getElementById('copyDataJsBtn');
    if (copyBtn) copyBtn.addEventListener('click', copyDataJs);

    const importInput = document.getElementById('importJsonInput');
    if (importInput) {
      importInput.addEventListener('change', () => {
        const file = importInput.files && importInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result));
            Store.replace(parsed, 'import');
            renderAdmin();
            showToast('Imported portfolio JSON');
          } catch {
            showToast('Invalid JSON file');
          }
        };
        reader.readAsText(file);
      });
    }

    const resetBtn = document.getElementById('resetDefaultsBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (window.confirm('Reset all portfolio edits back to Shivam Kumar\'s original resume data?')) {
          Store.reset();
          renderAdmin();
          showToast('Reset to resume defaults');
        }
      });
    }
  }

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('adminToggleBtn').addEventListener('click', toggle);
    document.getElementById('adminCloseBtn').addEventListener('click', close);
    document.getElementById('adminExpandBtn').addEventListener('click', toggleExpand);
    document.getElementById('adminOverlay').addEventListener('click', close);
    document.getElementById('adminLockBtn').addEventListener('click', () => {
      if (!Store.get().settings.adminLockEnabled) {
        Store.update((d) => {
          d.settings.adminLockEnabled = true;
        }, 'admin');
      }
      setUnlocked(false);
      renderAdmin();
      showToast('Admin Studio locked');
    });

    // Re-render inbox badge / view if contact form submits while admin is open
    Store.subscribe((_state, source) => {
      if (isOpen && source === 'contact') {
        renderAdmin();
      }
    });
  });

  window.PortfolioAdmin = {
    open,
    close,
    toggle,
    isOpen: () => isOpen
  };
})();
