(function () {
  'use strict';

  var state = {
    tab: 'pending',
    source: 'local',
    profession: 'all',
    search: '',
    config: {
      owner: 'choudhary98akash',
      repo: 'resumeV1',
      branch: 'main',
      token: ''
    },
    data: { pending: [], approved: [] },
    editing: null
  };

  var els = {
    owner: document.getElementById('cfgOwner'),
    repo: document.getElementById('cfgRepo'),
    branch: document.getElementById('cfgBranch'),
    token: document.getElementById('cfgToken'),
    source: document.getElementById('sourceMode'),
    profession: document.getElementById('professionFilter'),
    search: document.getElementById('searchInput'),
    status: document.getElementById('status'),
    cards: document.getElementById('cards'),
    pendingCount: document.getElementById('pendingCount'),
    approvedCount: document.getElementById('approvedCount'),
    modal: document.getElementById('editModal'),
    editTitle: document.getElementById('editTitle'),
    editMeta: document.getElementById('editMeta')
  };

  function setStatus(msg, type) {
    els.status.textContent = msg;
    els.status.className = 'status ' + (type || '');
  }

  function loadConfig() {
    try {
      var saved = JSON.parse(localStorage.getItem('resumev1_admin_config') || '{}');
      state.config = Object.assign(state.config, saved);
    } catch (e) {}
    els.owner.value = state.config.owner;
    els.repo.value = state.config.repo;
    els.branch.value = state.config.branch;
    els.token.value = state.config.token || '';
  }

  function saveConfig() {
    state.config.owner = els.owner.value.trim();
    state.config.repo = els.repo.value.trim();
    state.config.branch = els.branch.value.trim() || 'main';
    state.config.token = els.token.value.trim();
    localStorage.setItem('resumev1_admin_config', JSON.stringify(state.config));
    setStatus('Config saved locally.', 'ok');
  }

  function clearToken() {
    els.token.value = '';
    state.config.token = '';
    localStorage.setItem('resumev1_admin_config', JSON.stringify(state.config));
    setStatus('Token cleared from local browser storage.', 'ok');
  }

  function apiBase() {
    return 'https://api.github.com/repos/' + encodeURIComponent(state.config.owner) + '/' + encodeURIComponent(state.config.repo);
  }

  function ghHeaders() {
    var h = { 'Accept': 'application/vnd.github+json' };
    if (state.config.token) h['Authorization'] = 'Bearer ' + state.config.token;
    return h;
  }

  async function ghGetJson(filePath) {
    var url = apiBase() + '/contents/' + filePath.split('/').map(encodeURIComponent).join('/') + '?ref=' + encodeURIComponent(state.config.branch);
    var res = await fetch(url, { headers: ghHeaders() });
    if (!res.ok) throw new Error('GitHub GET failed: ' + filePath + ' (' + res.status + ')');
    var data = await res.json();
    var content = atob((data.content || '').replace(/\n/g, ''));
    return { json: JSON.parse(content), sha: data.sha, path: data.path };
  }

  async function ghGetText(filePath) {
    var url = apiBase() + '/contents/' + filePath.split('/').map(encodeURIComponent).join('/') + '?ref=' + encodeURIComponent(state.config.branch);
    var res = await fetch(url, { headers: ghHeaders() });
    if (!res.ok) throw new Error('GitHub GET failed: ' + filePath + ' (' + res.status + ')');
    var data = await res.json();
    var content = atob((data.content || '').replace(/\n/g, ''));
    return { text: content, sha: data.sha, path: data.path };
  }


  async function ghGetSha(filePath) {
    var url = apiBase() + '/contents/' + filePath.split('/').map(encodeURIComponent).join('/') + '?ref=' + encodeURIComponent(state.config.branch);
    var res = await fetch(url, { headers: ghHeaders() });
    if (!res.ok) throw new Error('GitHub GET failed: ' + filePath + ' (' + res.status + ')');
    var data = await res.json();
    return { sha: data.sha, path: data.path };
  }
  function utf8ToB64(str) {
    return btoa(unescape(encodeURIComponent(str)));
  }

  async function ghPutFile(filePath, content, message, sha) {
    if (!state.config.token) throw new Error('GitHub PAT is required for write actions.');
    var url = apiBase() + '/contents/' + filePath.split('/').map(encodeURIComponent).join('/');
    var body = { message: message, content: utf8ToB64(content), branch: state.config.branch };
    if (sha) body.sha = sha;
    var res = await fetch(url, { method: 'PUT', headers: Object.assign({ 'Content-Type': 'application/json' }, ghHeaders()), body: JSON.stringify(body) });
    if (!res.ok) {
      var t = await res.text();
      throw new Error('GitHub PUT failed: ' + filePath + ' (' + res.status + ') ' + t);
    }
    return res.json();
  }

  async function ghDeleteFile(filePath, sha, message) {
    if (!state.config.token) throw new Error('GitHub PAT is required for delete actions.');
    var url = apiBase() + '/contents/' + filePath.split('/').map(encodeURIComponent).join('/');
    var res = await fetch(url, { method: 'DELETE', headers: Object.assign({ 'Content-Type': 'application/json' }, ghHeaders()), body: JSON.stringify({ message: message, sha: sha, branch: state.config.branch }) });
    if (!res.ok) {
      var t = await res.text();
      throw new Error('GitHub DELETE failed: ' + filePath + ' (' + res.status + ') ' + t);
    }
    return res.json();
  }

  async function loadCategoryLocal(category) {
    var idx = await fetch('../' + category + '/manifests/index.json').then(r => { if (!r.ok) throw new Error('Missing local index for ' + category); return r.json(); });
    var items = [];
    for (var i = 0; i < (idx.professions || []).length; i++) {
      var p = idx.professions[i];
      var m = await fetch('../' + category + '/manifests/' + p.file).then(r => r.json());
      (m.items || []).forEach(function (item) { items.push(Object.assign({ _category: category, _professionLabel: p.label }, item)); });
    }
    return items;
  }

  async function loadCategoryGitHub(category) {
    var idxRes = await ghGetJson(category + '/manifests/index.json');
    var idx = idxRes.json;
    var items = [];
    for (var i = 0; i < (idx.professions || []).length; i++) {
      var p = idx.professions[i];
      var mRes = await ghGetJson(category + '/manifests/' + p.file);
      (mRes.json.items || []).forEach(function (item) { items.push(Object.assign({ _category: category, _professionLabel: p.label }, item)); });
    }
    return items;
  }

  async function refresh() {
    try {
      setStatus('Loading resumes...', '');
      state.source = els.source.value;
      var loader = state.source === 'github' ? loadCategoryGitHub : loadCategoryLocal;
      var pending = await loader('pending');
      var approved = await loader('approved');
      state.data.pending = pending;
      state.data.approved = approved;
      rebuildProfessionFilter();
      render();
      setStatus('Loaded. Pending: ' + pending.length + ', Approved: ' + approved.length + '.', 'ok');
    } catch (e) {
      console.error(e);
      setStatus(String(e.message || e), 'error');
    }
  }

  function rebuildProfessionFilter() {
    var items = state.data.pending.concat(state.data.approved);
    var map = {};
    items.forEach(function (it) { map[it.profession] = it._professionLabel || it.profession; });
    var current = els.profession.value || 'all';
    els.profession.innerHTML = '<option value="all">All professions</option>';
    Object.keys(map).sort().forEach(function (id) {
      var opt = document.createElement('option');
      opt.value = id; opt.textContent = map[id];
      els.profession.appendChild(opt);
    });
    els.profession.value = map[current] ? current : 'all';
  }

  function filteredItems() {
    var items = state.data[state.tab] || [];
    return items.filter(function (it) {
      if (state.profession !== 'all' && it.profession !== state.profession) return false;
      if (state.search) {
        var hay = (it.title + ' ' + it.role + ' ' + it.id + ' ' + (it._professionLabel || '')).toLowerCase();
        if (hay.indexOf(state.search.toLowerCase()) === -1) return false;
      }
      return true;
    });
  }

  function escapeHtml(s) {
    return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function hashCode(str) { let h = 0; for (let i = 0; i < str.length; i++) h = ((h << 5) - h) + str.charCodeAt(i) | 0; return Math.abs(h); }
  function buildThumbSVG(r) {
    const p = r.palette || {}; const accent = p.accent || '#1F4B99'; const text = p.text || '#111827'; const muted = p.muted || '#6B7280'; const bg = p.bg || '#FFFFFF';
    const name = esc((r.profile && r.profile.name) || 'Resume'); const title = esc((r.profile && r.profile.title) || ''); const exp = (r.experience || [])[0] || {};
    const bullets = (exp.highlights || []).slice(0, 2).map(b => `<text x="24" y="__Y__" font-size="6.5" fill="${text}" font-family="Arial">${esc(String(b).slice(0, 58))}</text>`);
    const skillBoxes = (r.skills || []).slice(0, 6).map((sk, i) => { const x = 24 + (i % 3) * 62; const y = 188 + Math.floor(i / 3) * 16; return `<rect x="${x}" y="${y}" width="56" height="12" rx="2" fill="${accent}" fill-opacity="0.10"/><text x="${x+4}" y="${y+8.5}" font-size="5.5" fill="${text}" font-family="Arial">${esc(String(sk).slice(0,12))}</text>`; }).join('');
    const h = (k) => esc((r.headings && r.headings[k]) || k);
    const lines = [
      `<rect width="210" height="297" fill="${bg}"/>`,
      `<rect x="0" y="0" width="210" height="34" fill="${accent}"/>`,
      `<text x="24" y="18" font-size="15" font-weight="700" fill="#FFFFFF" font-family="Georgia,serif">${name}</text>`,
      `<text x="24" y="28" font-size="7" fill="#FFFFFF" fill-opacity="0.9" font-family="Arial">${title}</text>`,
      `<text x="24" y="52" font-size="7.5" font-weight="700" fill="${accent}" font-family="Arial">${h('summary').toUpperCase()}</text>`,
      `<line x1="24" y1="55" x2="186" y2="55" stroke="${accent}" stroke-width="0.8"/>`,
      `<text x="24" y="66" font-size="5.8" fill="${muted}" font-family="Arial">${esc(String((r.profile && r.profile.summary) || '').slice(0, 95))}</text>`,
      `<text x="24" y="84" font-size="7.5" font-weight="700" fill="${accent}" font-family="Arial">${h('experience').toUpperCase()}</text>`,
      `<line x1="24" y1="87" x2="186" y2="87" stroke="${accent}" stroke-width="0.8"/>`,
      `<text x="24" y="98" font-size="7" font-weight="700" fill="${text}" font-family="Arial">${esc(exp.title || '')}</text>`,
      `<text x="24" y="107" font-size="5.8" fill="${muted}" font-family="Arial">${esc([exp.company, exp.dates].filter(Boolean).join(' | '))}</text>`,
    ];
    let y = 118; bullets.forEach(b => { lines.push(b.replace('__Y__', String(y))); y += 10; });
    lines.push(`<text x="24" y="150" font-size="7.5" font-weight="700" fill="${accent}" font-family="Arial">${h('skills').toUpperCase()}</text>`);
    lines.push(`<line x1="24" y1="153" x2="186" y2="153" stroke="${accent}" stroke-width="0.8"/>`);
    lines.push(skillBoxes);
    lines.push(`<text x="24" y="236" font-size="7.5" font-weight="700" fill="${accent}" font-family="Arial">${h('education').toUpperCase()}</text>`);
    lines.push(`<line x1="24" y1="239" x2="186" y2="239" stroke="${accent}" stroke-width="0.8"/>`);
    const edu = (r.education || [])[0] || {};
    lines.push(`<text x="24" y="250" font-size="6.5" fill="${text}" font-family="Arial">${esc(edu.degree || '')}</text>`);
    lines.push(`<text x="24" y="259" font-size="5.8" fill="${muted}" font-family="Arial">${esc([edu.school, edu.dates].filter(Boolean).join(' | '))}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="210" height="297" viewBox="0 0 210 297">\n${lines.join('\n')}\n</svg>\n`;
  }

  function resolveThumb(item) {
    if (state.source === 'github') {
      return 'https://raw.githubusercontent.com/' + state.config.owner + '/' + state.config.repo + '/' + state.config.branch + '/' + item.thumb;
    }
    return '../' + item.thumb;
  }

  function render() {
  
    els.pendingCount.textContent = String(state.data.pending.length);
    els.approvedCount.textContent = String(state.data.approved.length);
    var items = filteredItems();
    if (!items.length) {
      els.cards.innerHTML = '<div class="empty">No resumes found for this filter.</div>';
      return;
    }
    els.cards.innerHTML = items.map(function (item) {
      return '<article class="card">' +
        '<div class="thumb"><img loading="lazy" src="' + escapeHtml(resolveThumb(item)) + '" alt="' + escapeHtml(item.title) + '"></div>' +
        '<div class="card-body">' +
          '<div class="pill">' + escapeHtml(item._professionLabel || item.profession) + '</div>' +
          '<div class="pill">' + escapeHtml(item.layout || '') + '</div>' +
          '<h3 class="card-title">' + escapeHtml(item.title || item.id) + '</h3>' +
          '<div class="card-meta">' + escapeHtml(item.role || '') + '<br>' + escapeHtml(item.id) + '<br>' + escapeHtml(item.createdAt || '') + '</div>' +
          '<div class="card-actions">' +
            (state.tab === 'pending' ? '<button class="btn btn-primary" data-action="approve" data-id="' + escapeHtml(item.id) + '">Approve</button>' : '<button class="btn" data-action="unapprove" data-id="' + escapeHtml(item.id) + '">Move to Pending</button>') +
            '<button class="btn" data-action="edit" data-id="' + escapeHtml(item.id) + '">Edit</button>' +
            '<button class="btn btn-danger" data-action="delete" data-id="' + escapeHtml(item.id) + '">Delete</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function getItemById(category, id) {
    return state.data[category].find(function (x) { return x.id === id; }) || null;
  }

  async function getResumeJson(item) {
    if (state.source === 'github') {
      var res = await ghGetJson(item.data);
      return { resume: res.json, sha: res.sha };
    }
    var resume = await fetch('../' + item.data).then(function (r) { return r.json(); });
    return { resume: resume, sha: null };
  }

  async function openEdit(id) {
    try {
      var item = getItemById(state.tab, id);
      if (!item) return;
      setStatus('Loading resume data for edit...', '');
      var loaded = await getResumeJson(item);
      state.editing = { item: item, resume: loaded.resume, sha: loaded.sha };
      fillEditForm(loaded.resume, item);
      els.modal.classList.add('show');
      els.modal.setAttribute('aria-hidden', 'false');
      setStatus('Editing ' + item.id, 'ok');
    } catch (e) { console.error(e); setStatus(String(e.message || e), 'error'); }
  }

  function fillEditForm(resume, item) {
    els.editTitle.textContent = 'Edit Resume';
    els.editMeta.textContent = item.id + ' • ' + item._category + ' • ' + item.data;
    document.getElementById('fName').value = resume.profile.name || '';
    document.getElementById('fTitle').value = resume.profile.title || '';
    document.getElementById('fEmail').value = resume.profile.email || '';
    document.getElementById('fPhone').value = resume.profile.phone || '';
    document.getElementById('fLocation').value = resume.profile.location || '';
    document.getElementById('fLinkedin').value = resume.profile.linkedin || '';
    document.getElementById('fSummary').value = resume.profile.summary || '';
    document.getElementById('fAccent').value = (resume.palette && resume.palette.accent) || '#1F4B99';
    document.getElementById('fText').value = (resume.palette && resume.palette.text) || '#111827';
    document.getElementById('fBg').value = (resume.palette && resume.palette.bg) || '#FFFFFF';
    document.getElementById('fMuted').value = (resume.palette && resume.palette.muted) || '#6B7280';
    document.getElementById('fSkills').value = (resume.skills || []).join(', ');
    document.getElementById('fExperience').value = JSON.stringify(resume.experience || [], null, 2);
    document.getElementById('fEducation').value = JSON.stringify(resume.education || [], null, 2);
    document.getElementById('fProjects').value = JSON.stringify(resume.projects || [], null, 2);
    document.getElementById('fOrder').value = (resume.sectionsOrder || []).join(', ');
    document.getElementById('fVisible').value = JSON.stringify(resume.visibleSections || {}, null, 2);
    document.getElementById('fHeadings').value = JSON.stringify(resume.headings || {}, null, 2);
  }

  function readEditForm() {
    var r = JSON.parse(JSON.stringify(state.editing.resume));
    r.profile.name = document.getElementById('fName').value.trim();
    r.profile.title = document.getElementById('fTitle').value.trim();
    r.profile.email = document.getElementById('fEmail').value.trim();
    r.profile.phone = document.getElementById('fPhone').value.trim();
    r.profile.location = document.getElementById('fLocation').value.trim();
    r.profile.linkedin = document.getElementById('fLinkedin').value.trim();
    r.profile.summary = document.getElementById('fSummary').value.trim();
    r.palette = r.palette || {};
    r.palette.accent = document.getElementById('fAccent').value;
    r.palette.text = document.getElementById('fText').value;
    r.palette.bg = document.getElementById('fBg').value;
    r.palette.muted = document.getElementById('fMuted').value;
    r.skills = document.getElementById('fSkills').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    r.experience = JSON.parse(document.getElementById('fExperience').value || '[]');
    r.education = JSON.parse(document.getElementById('fEducation').value || '[]');
    r.projects = JSON.parse(document.getElementById('fProjects').value || '[]');
    r.sectionsOrder = document.getElementById('fOrder').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    r.visibleSections = JSON.parse(document.getElementById('fVisible').value || '{}');
    r.headings = JSON.parse(document.getElementById('fHeadings').value || '{}');
    return r;
  }

  function closeModal() {
    els.modal.classList.remove('show');
    els.modal.setAttribute('aria-hidden', 'true');
    state.editing = null;
  }

  async function saveEdit() {
    if (!state.editing) return;
    try {
      var item = state.editing.item;
      var updated = readEditForm();
      if (state.source !== 'github') {
        setStatus('Save to GitHub requires Source = GitHub API. Local mode is preview-only.', 'error');
        return;
      }
      setStatus('Saving resume JSON to GitHub...', '');
      updated.templateVersion = Number(updated.templateVersion || 1) + 1;
      updated.updatedAt = new Date().toISOString();
      updated.schemaVersion = updated.schemaVersion || 1;

      var sha = state.editing.sha;
      if (!sha) {
        var current = await ghGetJson(item.data);
        sha = current.sha;
      }
      await ghPutFile(item.data, JSON.stringify(updated, null, 2) + '\n', 'chore(admin): update resume ' + item.id, sha);

      setStatus('Regenerating SVG thumb...', '');
      var thumbSvg = buildThumbSVG(updated);
      try {
        var thumbFile = await ghGetSha(item.thumb);
        await ghPutFile(item.thumb, thumbSvg, 'chore(admin): regenerate thumb ' + item.id, thumbFile.sha);
      } catch (e) {
        await ghPutFile(item.thumb, thumbSvg, 'chore(admin): regenerate thumb ' + item.id);
      }

      setStatus('Updating manifest...', '');
      var mPath = item._category + '/manifests/' + item.profession + '.json';
      var mRes = await ghGetJson(mPath);
      var manifest = mRes.json;
      (manifest.items || []).forEach(function (it) {
        if (it.id === item.id) {
          it.templateVersion = updated.templateVersion;
          it.updatedAt = updated.updatedAt;
          it.title = (updated.profile && updated.profile.name) || it.title;
          it.role = (updated.profile && updated.profile.title) || it.role;
        }
      });
      manifest.updatedAt = new Date().toISOString();
      await ghPutFile(mPath, JSON.stringify(manifest, null, 2) + '\n', 'chore(admin): update manifest for ' + item.id, mRes.sha);

      var iPath = item._category + '/manifests/index.json';
      var iRes = await ghGetJson(iPath);
      iRes.json.updatedAt = new Date().toISOString();
      await ghPutFile(iPath, JSON.stringify(iRes.json, null, 2) + '\n', 'chore(admin): touch index for ' + item.id, iRes.sha);

      state.editing.sha = null;
      setStatus('Saved ' + item.id + ' (v' + updated.templateVersion + ') and regenerated thumb.', 'ok');
      closeModal();
      await refresh();
    } catch (e) {
      console.error(e);
      setStatus(String(e.message || e), 'error');
    }
  }

  async function removeFromManifest(category, professionId, itemId) {
    var mRes = await ghGetJson(category + '/manifests/' + professionId + '.json');
    var manifest = mRes.json;
    manifest.items = (manifest.items || []).filter(function (x) { return x.id !== itemId; });
    await ghPutFile(category + '/manifests/' + professionId + '.json', JSON.stringify(manifest, null, 2) + '\n', 'chore(admin): update ' + category + ' manifest ' + professionId, mRes.sha);

    var idxRes = await ghGetJson(category + '/manifests/index.json');
    var index = idxRes.json;
    var p = (index.professions || []).find(function (x) { return x.id === professionId; });
    if (p) p.count = manifest.items.length;
    index.professions = (index.professions || []).filter(function (x) { return x.count > 0; });
    await ghPutFile(category + '/manifests/index.json', JSON.stringify(index, null, 2) + '\n', 'chore(admin): update ' + category + ' index', idxRes.sha);
  }

  async function addToManifest(category, item, professionLabel) {
    var manifestPath = category + '/manifests/' + item.profession + '.json';
    var indexPath = category + '/manifests/index.json';
    var mRes, manifest;
  
    try {
      mRes = await ghGetJson(manifestPath);
      manifest = mRes.json;
    } catch (e) {
      manifest = { profession: item.profession, category: category, updatedAt: new Date().toISOString(), items: [] };
      mRes = { sha: null };
    }
    manifest.items = (manifest.items || []).filter(function (x) { return x.id !== item.id; });
    var moved = JSON.parse(JSON.stringify(item));
    moved.status = category;
    moved.data = category + '/data/' + item.profession + '/' + item.id + '.json';
    moved.thumb = category + '/thumbs/' + item.profession + '/' + item.id + '.svg';
    delete moved._category; delete moved._professionLabel;
    manifest.items.unshift(moved);
    await ghPutFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'chore(admin): add ' + item.id + ' to ' + category, mRes.sha);

    var idxRes = await ghGetJson(indexPath);
    var index = idxRes.json;
    var p = (index.professions || []).find(function (x) { return x.id === item.profession; });
    if (!p) { p = { id: item.profession, label: professionLabel || item.profession, count: 0, file: item.profession + '.json' }; index.professions.push(p); }
    p.count = manifest.items.length;
    p.label = professionLabel || p.label || item.profession;
    p.file = item.profession + '.json';
    index.professions.sort(function (a, b) { return (a.label || '').localeCompare(b.label || ''); });
    await ghPutFile(indexPath, JSON.stringify(index, null, 2) + '\n', 'chore(admin): update ' + category + ' index for ' + item.id, idxRes.sha);
  }

  async function moveItem(id, fromCategory, toCategory) {
    if (state.source !== 'github') { setStatus('Move requires Source = GitHub API.', 'error'); return; }
    var item = getItemById(fromCategory, id);
    if (!item) return;
    var ok = confirm('Move "' + item.id + '" from ' + fromCategory + ' to ' + toCategory + '?');
    if (!ok) return;
    try {
      setStatus('Moving ' + item.id + '...', '');
      var dataRes = await ghGetJson(item.data);
      var thumbRes = await ghGetText(item.thumb);
      var newDataPath = toCategory + '/data/' + item.profession + '/' + item.id + '.json';
      var newThumbPath = toCategory + '/thumbs/' + item.profession + '/' + item.id + '.svg';
      await ghPutFile(newDataPath, JSON.stringify(dataRes.json, null, 2) + '\n', 'chore(admin): move data ' + item.id + ' to ' + toCategory);
      await ghPutFile(newThumbPath, thumbRes.text, 'chore(admin): move thumb ' + item.id + ' to ' + toCategory);
      await addToManifest(toCategory, item, item._professionLabel);
      await removeFromManifest(fromCategory, item.profession, item.id);
      var oldData = await ghGetSha(item.data);
      await ghDeleteFile(item.data, oldData.sha, 'chore(admin): remove old data ' + item.id);
      var oldThumb = await ghGetSha(item.thumb);
      await ghDeleteFile(item.thumb, oldThumb.sha, 'chore(admin): remove old thumb ' + item.id);
      setStatus('Moved ' + item.id + ' to ' + toCategory + '.', 'ok');
      await refresh();
    } catch (e) { console.error(e); setStatus(String(e.message || e), 'error'); }
  }

  async function deleteItem(id, category) {
    if (state.source !== 'github') { setStatus('Delete requires Source = GitHub API.', 'error'); return; }
    var item = getItemById(category, id);
    if (!item) return;
    var ok = confirm('Delete "' + item.id + '" from ' + category + '? This removes data, thumb, and manifest entry.');
    if (!ok) return;
    try {
      setStatus('Deleting ' + item.id + '...', '');
      await removeFromManifest(category, item.profession, item.id);
      var oldData = await ghGetSha(item.data);
      await ghDeleteFile(item.data, oldData.sha, 'chore(admin): delete data ' + item.id);
      var oldThumb = await ghGetSha(item.thumb);
      await ghDeleteFile(item.thumb, oldThumb.sha, 'chore(admin): delete thumb ' + item.id);
      setStatus('Deleted ' + item.id + '.', 'ok');
      closeModal();
      await refresh();
    } catch (e) { console.error(e); setStatus(String(e.message || e), 'error'); }
  }

  function bind() {
    document.getElementById('saveCfgBtn').addEventListener('click', saveConfig);
    document.getElementById('clearTokenBtn').addEventListener('click', clearToken);
    document.getElementById('refreshBtn').addEventListener('click', refresh);
    els.source.addEventListener('change', function () { state.source = els.source.value; refresh(); });
    els.profession.addEventListener('change', function () { state.profession = els.profession.value; render(); });
    els.search.addEventListener('input', function () { state.search = els.search.value; render(); });
    document.querySelectorAll('.tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        state.tab = tab.getAttribute('data-tab');
        render();
      });
    });
    els.cards.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      var id = btn.getAttribute('data-id');
      if (action === 'edit') openEdit(id);
      if (action === 'approve') moveItem(id, 'pending', 'approved');
      if (action === 'unapprove') moveItem(id, 'approved', 'pending');
      if (action === 'delete') deleteItem(id, state.tab);
    });
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    document.getElementById('saveEditBtn').addEventListener('click', saveEdit);
    document.getElementById('deleteFromModalBtn').addEventListener('click', function () {
      if (state.editing) deleteItem(state.editing.item.id, state.editing.item._category);
    });
    els.modal.addEventListener('click', function (e) { if (e.target === els.modal) closeModal(); });
  }

  loadConfig();
  bind();
  refresh();
})();
