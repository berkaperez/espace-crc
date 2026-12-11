/* Espace CRC — logique de la maquette (routeur par hash, données locales). */
(function () {
  const KEY = 'crc-state-v2';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nl2p = s => esc(s).split(/\n\n+/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');

  /* ---------- State ---------- */
  let S;
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) { S = JSON.parse(raw); return; } } catch (e) {}
    S = JSON.parse(JSON.stringify(window.CRC_DATA));
    S.me = { nom: 'NKE LESSOUGA Armalle', prenom: 'Armalle', poste: 'Stagiaire en communication', service: 'dcd', photo: 'assets/img/profil-armalle.jpg' };
    S.voted = null;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  load();

  const person = id => S.people.find(p => p.id === id) || { nom: id === 'me' ? S.me.nom : 'Inconnu', poste: '' };
  const service = id => S.services.find(s => s.id === id) || S.unites.find(u => u.id === id) || { sigle: '', nom: '' };
  const sigle = id => { const s = service(id); return s.sigle || s.nom; };
  const initials = n => n.replace(/^Dr\s+/, '').split(/[\s-]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const colors = ['#C8102E', '#1F5FAD', '#1F8A4C', '#B86E00', '#6B3FA0', '#0E7C86', '#4A4F5A'];
  const meAvatar = (cls = '') => S.me.photo ? `<img class="avatar ${cls}" src="${S.me.photo}" alt="${esc(S.me.nom)}" style="object-fit:cover">` : avatar(S.me.nom, cls);
  const avatar = (name, cls = '') => { let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; return `<span class="avatar ${cls}" style="background:${colors[h % colors.length]}">${esc(initials(name))}</span>`; };

  /* ---------- Dates ---------- */
  const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const MON = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const dayStart = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const dayDiff = d => Math.round((dayStart(d) - dayStart(new Date())) / 864e5);
  const hm = d => { d = new Date(d); return `${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`; };
  const fdate = d => { d = new Date(d); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
  function rel(d) {
    const n = dayDiff(d);
    if (n === 0) return `Aujourd’hui, ${hm(d)}`;
    if (n === -1) return `Hier, ${hm(d)}`;
    if (n === 1) return `Demain, ${hm(d)}`;
    if (n < 0 && n > -7) return `${DAYS[new Date(d).getDay()]} ${hm(d)}`;
    return `${new Date(d).getDate()} ${MON[new Date(d).getMonth()]}`;
  }
  function due(d) {
    const n = dayDiff(d);
    if (n < 0) return `<span class="tag red">En retard</span>`;
    if (n === 0) return `<span class="tag red">Aujourd’hui</span>`;
    if (n === 1) return `<span class="tag amber">Demain</span>`;
    return `<span class="tag">${new Date(d).getDate()} ${MON[new Date(d).getMonth()]}</span>`;
  }
  const dateBox = d => { d = new Date(d); return `<div class="date-box"><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small></div>`; };

  /* ---------- UI helpers ---------- */
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }
  function modal(title, html, wide) { $('#modalTitle').textContent = title; $('#modalBody').innerHTML = html; $('#modalBox').classList.toggle('wide', !!wide); $('#modal').classList.add('open'); }
  function closeModal() { $('#modal').classList.remove('open'); $('#modalBody').innerHTML = ''; }
  $('#modalClose').onclick = closeModal;
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeMenus(); } });

  const typeTag = t => ({ 'Note de service': 'red', 'Actualité': 'blue', 'RH': 'green', 'Communiqué': 'dark' }[t] || '');

  function counts() {
    return {
      news: S.news.filter(n => !n.lu).length,
      msg: S.conversations.reduce((a, c) => a + (c.nonlus || 0), 0),
      tasks: S.tasks.filter(t => t.statut !== 'termine').length,
      mail: S.courrier.filter(k => k.statut === 'Reçu').length,
      notif: S.notifications.filter(n => !n.lu).length,
    };
  }
  function refreshChrome() {
    const c = counts();
    $$('[data-badge]').forEach(b => { const v = c[b.dataset.badge]; b.textContent = v || ''; b.style.display = v ? '' : 'none'; });
    const nd = $('#notifDot'); nd.textContent = c.notif; nd.style.display = c.notif ? '' : 'none';
    const md = $('#msgDot'); md.textContent = c.msg; md.style.display = c.msg ? '' : 'none';
    $('#notifBtn').classList.toggle('has-alert', !!c.notif);
    md.parentElement.classList.toggle('has-alert', !!c.msg);
    $('#meAvatar').outerHTML = meAvatar().replace('class="avatar ', 'id="meAvatar" class="avatar ');
    $('#meName').textContent = S.me.nom; $('#meRole').textContent = S.me.poste;
  }

  /* ---------- Menus ---------- */
  function closeMenus() { $$('.dropdown').forEach(d => d.classList.remove('open')); $('#searchResults').classList.remove('open'); }
  function renderNotifMenu() {
    const items = S.notifications.slice(0, 5).map(n => `<a class="item" href="${n.lien}" data-notif="${n.id}">${n.lu ? '<span class="read-dot"></span>' : '<span class="unread-dot" style="margin-top:0"></span>'}<i class="fa-solid ${n.icon}" style="color:var(--red)"></i><span style="flex:1">${esc(n.texte)}<br><small class="muted">${rel(n.date)}</small></span></a>`).join('');
    $('#notifMenu').innerHTML = `<div class="head">Notifications <button id="markAll">Tout marquer comme lu</button></div>${items}<a class="foot" href="#/notifications">Voir toutes les notifications</a>`;
  }
  $('#notifBtn').onclick = e => { e.stopPropagation(); const m = $('#notifMenu'), open = !m.classList.contains('open'); closeMenus(); if (open) { renderNotifMenu(); m.classList.add('open'); } };
  $('#meBtn').onclick = e => { e.stopPropagation(); const m = $('#meMenu'), open = !m.classList.contains('open'); closeMenus(); if (open) m.classList.add('open'); };
  document.addEventListener('click', e => {
    const mk = e.target.closest('#markAll');
    if (mk) { e.stopPropagation(); S.notifications.forEach(n => n.lu = true); save(); refreshChrome(); renderNotifMenu(); if (route().name === 'notifications') render(); return; }
    const ni = e.target.closest('[data-notif]');
    if (ni) { const n = S.notifications.find(x => x.id === ni.dataset.notif); if (n) { n.lu = true; save(); refreshChrome(); } }
    if (!e.target.closest('.dropdown') && !e.target.closest('.search')) closeMenus();
  });
  $('#logoutBtn').onclick = e => { e.preventDefault(); try { sessionStorage.removeItem('crc-auth'); } catch (er) {} location.href = 'index.html'; };
  $('#menuBtn').onclick = () => { $('#sidebar').classList.add('open'); $('#scrim').classList.add('open'); };
  $('#scrim').onclick = () => { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('open'); };

  /* ---------- Search ---------- */
  $('#searchInput').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase(), box = $('#searchResults');
    if (q.length < 2) { box.classList.remove('open'); return; }
    const res = [];
    S.news.forEach(n => { if ((n.titre + n.resume).toLowerCase().includes(q)) res.push({ t: n.titre, s: n.type, h: `#/actualites/${n.id}` }); });
    S.documents.forEach(d => { if (d.titre.toLowerCase().includes(q)) res.push({ t: d.titre, s: 'Document · ' + d.cat, h: '#/documents' }); });
    S.people.forEach(p => { if ((p.nom + p.poste).toLowerCase().includes(q)) res.push({ t: p.nom, s: p.poste, h: '#/annuaire' }); });
    S.events.forEach(ev => { if (ev.titre.toLowerCase().includes(q)) res.push({ t: ev.titre, s: 'Agenda · ' + rel(ev.date), h: '#/agenda' }); });
    S.tasks.forEach(t => { if (t.titre.toLowerCase().includes(q)) res.push({ t: t.titre, s: 'Tâche', h: '#/taches' }); });
    box.innerHTML = res.length ? res.slice(0, 10).map(r => `<li><a href="${r.h}">${esc(r.t)}<small>${esc(r.s)}</small></a></li>`).join('') : '<li class="muted" style="padding:10px">Aucun résultat</li>';
    box.classList.add('open');
  });
  $('#searchResults').addEventListener('click', () => { $('#searchInput').value = ''; closeMenus(); });

  /* ---------- Router ---------- */
  const TITLES = {
    '': ['Tableau de bord', 'Votre espace de travail en un coup d’œil'],
    actualites: ['Actualités & notes de service', 'L’information officielle des services centraux'],
    bulletin: ['Bulletin CRC Infos', 'Le bulletin interne des services centraux'],
    agenda: ['Agenda', 'Événements et échéances des services'],
    forum: ['Forum des services', 'Espaces d’échange par thème'],
    messagerie: ['Messagerie', 'Échanges directs entre collègues'],
    reunions: ['Réunions', 'Réunions et visioconférences programmées'],
    idees: ['Boîte à idées & sondage', 'Votre avis compte'],
    taches: ['Tâches', 'Suivi des actions par service'],
    projets: ['Projets', 'Avancement des projets transversaux'],
    documents: ['Documents', 'Bibliothèque documentaire partagée'],
    courrier: ['Courrier interne', 'Suivi du courrier entre directions'],
    annuaire: ['Annuaire', 'Contacts des services centraux'],
    organigramme: ['Organigramme', 'Organisation des services centraux'],
    galerie: ['Galerie', 'Photos des activités'],
    notifications: ['Notifications', 'Tout ce qui vous concerne'],
    parametres: ['Paramètres', 'Votre profil et vos préférences'],
    apropos: ['À propos du projet', 'Contexte, objectifs et crédits'],
  };
  function route() { const parts = location.hash.replace(/^#\/?/, '').split('/'); return { name: parts[0] || '', arg: parts[1] ? decodeURIComponent(parts[1]) : null }; }
  function render() {
    const r = route(), view = VIEWS[r.name] || VIEWS[''];
    const [t, sub] = TITLES[r.name] || TITLES[''];
    $('#pageTitle').textContent = t; $('#pageSub').textContent = sub;
    document.title = `${t} — Espace CRC`;
    $$('#nav a').forEach(a => a.classList.toggle('active', a.dataset.route === r.name));
    const ICONS = { actualites: 'fa-newspaper', bulletin: 'fa-book-open', agenda: 'fa-calendar-days', forum: 'fa-people-group', messagerie: 'fa-comment-dots', reunions: 'fa-video', idees: 'fa-lightbulb', taches: 'fa-list-check', projets: 'fa-diagram-project', documents: 'fa-folder-open', courrier: 'fa-inbox', annuaire: 'fa-address-book', organigramme: 'fa-sitemap', galerie: 'fa-images', notifications: 'fa-bell', parametres: 'fa-gear', apropos: 'fa-circle-info' };
    let html = view(r.arg);
    if (r.name && !/class="page-head"/.test(html) && !(r.name === 'actualites' && r.arg)) html = `<div class="page-head"><div><h2>${esc(t)}</h2><p>${esc(sub)}</p></div></div>` + html;
    const v = $('#view'); v.dataset.route = r.name; v.innerHTML = html;
    const ph = $('#view .page-head');
    if (ph && ICONS[r.name]) { const first = ph.firstElementChild, wrap = document.createElement('div'); wrap.className = 'ph-left'; wrap.innerHTML = `<span class="ph-ic"><i class="fa-solid ${ICONS[r.name]}"></i></span>`; ph.insertBefore(wrap, first); wrap.appendChild(first); }
    if (view.after) view.after(r.arg);
    refreshChrome();
    $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('open');
  }
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });

  /* ---------- Views ---------- */
  const VIEWS = {};

  /* Dashboard */
  VIEWS[''] = () => {
    const c = counts();
    const first = S.me.prenom || S.me.nom.split(' ').slice(-1)[0];
    const upcoming = S.events.filter(e => dayDiff(e.date) >= 0).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 4);
    const myTasks = S.tasks.filter(t => t.statut !== 'termine').sort((a, b) => new Date(a.echeance) - new Date(b.echeance)).slice(0, 4);
    const todayMeet = S.meetings.filter(m => dayDiff(m.date) >= 0).sort((a, b) => new Date(a.date) - new Date(b.date))[0];
    return `
    <div class="stack">
      <div class="flash"><b>Info flash</b><div class="track"><span>${S.flash.map(esc).join(' &nbsp;•&nbsp; ')}</span></div></div>
      <div class="grid g-main">
        ${sliderHtml(first)}
        ${launcherHtml(c, todayMeet)}
      </div>
      <div class="grid g-4">
        <a class="card kpi" href="#/actualites"><span class="ic red"><i class="fa-solid fa-file-signature"></i></span><div><b>${c.news}</b><span>Informations non lues</span></div></a>
        <a class="card kpi" href="#/taches"><span class="ic amber"><i class="fa-solid fa-list-check"></i></span><div><b>${c.tasks}</b><span>Tâches en cours</span></div></a>
        <a class="card kpi" href="#/messagerie"><span class="ic blue"><i class="fa-solid fa-comment-dots"></i></span><div><b>${c.msg}</b><span>Messages non lus</span></div></a>
        <a class="card kpi" href="#/courrier"><span class="ic green"><i class="fa-solid fa-inbox"></i></span><div><b>${c.mail}</b><span>Courriers à traiter</span></div></a>
      </div>
      <div class="grid g-main">
        <div class="card">
          <div class="card-head"><h3>Dernières informations</h3><a href="#/actualites">Tout voir</a></div>
          <ul class="list">${S.news.slice(0, 5).map(newsRow).join('')}</ul>
        </div>
        <div class="stack">
          <div class="card principle"><span class="kicker">Principe du mois</span><b>Unité</b><span class="small">Il ne peut y avoir qu’une seule Société de la Croix-Rouge dans un même pays. Elle doit être ouverte à tous et étendre son action humanitaire à l’ensemble du territoire.</span></div>
          ${todayMeet ? `<div class="card card-pad"><span class="kicker">Prochaine réunion</span><h3 style="font-size:16px;margin-bottom:4px">${esc(todayMeet.titre)}</h3><div class="muted small">${rel(todayMeet.date)} · ${esc(todayMeet.duree)} · ${todayMeet.participants} participants</div><a class="btn btn-sm btn-primary mt" href="#/reunions"><i class="fa-solid fa-video"></i> Voir les réunions</a></div>` : ''}
          <div class="card">
            <div class="card-head"><h3>Agenda à venir</h3><a href="#/agenda">Agenda</a></div>
            <ul class="list">${upcoming.map(e => `<li><div class="item-row">${dateBox(e.date)}<div class="grow"><h4>${esc(e.titre)}</h4><div class="meta"><span><i class="fa-regular fa-clock"></i> ${hm(e.date)}${e.fin ? ' – ' + e.fin : ''}</span><span><i class="fa-solid fa-location-dot"></i> ${esc(e.lieu)}</span></div></div></div></li>`).join('')}</ul>
          </div>
          <div class="card">
            <div class="card-head"><h3>Tâches prioritaires</h3><a href="#/taches">Tâches</a></div>
            <ul class="list">${myTasks.map(t => `<li><div class="row between"><b style="font-size:14px">${esc(t.titre)}</b>${due(t.echeance)}</div><div class="meta"><span>${esc(sigle(t.service))}</span><span>${esc(person(t.resp).nom)}</span></div></li>`).join('')}</ul>
          </div>
        </div>
      </div>
      <div class="card nl-cover">
        <a class="nl-thumb" href="#/bulletin"><img src="newsletter/page-1.jpg" alt="Couverture de CRC Infos N°1"></a>
        <div>
          <span class="kicker">Nouveau · Bulletin interne</span>
          <h2 style="font-family:var(--serif);font-size:24px;margin-bottom:8px">CRC Infos N°1 est disponible</h2>
          <p class="muted" style="margin:0 0 14px">Dossier spécial sur la circulation de l’information, interview de la Secrétaire générale, point sur les opérations, portraits et agenda : 10 pages à lire en ligne ou à télécharger.</p>
          <div class="row wrap"><a class="btn btn-primary" href="#/bulletin"><i class="fa-solid fa-book-open"></i> Lire le bulletin</a><a class="btn" href="newsletter/crc-infos-n1.pdf" download><i class="fa-solid fa-download"></i> Télécharger le PDF</a></div>
        </div>
      </div>
    </div>`;
  };


  /* ---------- Dashboard launcher (« Mon espace de travail ») ---------- */
  const SHORTCUTS = [
    ['actualites', 'Notes', 'fa-newspaper'], ['documents', 'Documents', 'fa-folder-open'], ['agenda', 'Agenda', 'fa-calendar-days'],
    ['forum', 'Forum', 'fa-people-group'], ['annuaire', 'Annuaire', 'fa-address-book'], ['courrier', 'Courrier', 'fa-inbox'],
    ['messagerie', 'Messages', 'fa-comment-dots'], ['reunions', 'Réunions', 'fa-video'], ['taches', 'Tâches', 'fa-list-check'],
    ['projets', 'Projets', 'fa-diagram-project'], ['bulletin', 'CRC Infos', 'fa-book-open'], ['idees', 'Idées', 'fa-lightbulb'],
    ['organigramme', 'Organigramme', 'fa-sitemap'], ['galerie', 'Galerie', 'fa-images'], ['parametres', 'Paramètres', 'fa-gear'],
  ];
  const DEFAULT_FAV = ['actualites', 'documents', 'agenda', 'annuaire', 'courrier', 'bulletin'];
  const favs = () => (S.quickFav && S.quickFav.length ? S.quickFav : DEFAULT_FAV);
  const CREATE = [
    ['actualites', 'newNews', 'Publier', 'fa-pen'], ['courrier', 'newMail', 'Courrier', 'fa-envelope-circle-check'],
    ['taches', 'addTask', 'Tâche', 'fa-square-plus'], ['idees', 'ideaTxt', 'Idée', 'fa-lightbulb'],
  ];
  function launcherHtml(c, meet) {
    const urgent = S.courrier.filter(k => k.urgent && k.statut !== 'Traité').length;
    const mins = meet ? Math.round((new Date(meet.date) - Date.now()) / 60000) : null;
    const when = mins === null ? '—' : mins < 60 ? `${Math.max(mins, 0)} min` : mins < 1440 ? `${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, '0')}` : `${Math.round(mins / 1440)} j`;
    const todo = [
      ['#/actualites', 'red', 'fa-file-signature', c.news, 'notes à lire', 'Accusé de lecture demandé'],
      ['#/courrier', 'amber', 'fa-inbox', c.mail, 'courriers reçus', urgent ? `${urgent} urgent${urgent > 1 ? 's' : ''}` : 'Aucun urgent'],
      ['#/messagerie', 'blue', 'fa-comment-dots', c.msg, 'messages', 'Non lus'],
      ['#/reunions', 'teal', 'fa-video', when, 'avant réunion', meet ? esc(meet.titre) : 'Aucune réunion prévue'],
    ];
    return `<div class="card launcher">
      <div class="ln-head"><h3><i class="fa-solid fa-bolt"></i> Accès rapide</h3><button class="ln-edit" id="lnEdit" title="Personnaliser mes raccourcis"><i class="fa-solid fa-sliders"></i></button></div>
      <div class="ln-search"><i class="fa-solid fa-magnifying-glass"></i><input id="lnQ" type="search" autocomplete="off" placeholder="Chercher une note, un collègue…"><kbd>/</kbd><div class="ln-res" id="lnRes"></div></div>
      
      <div class="ln-todo">${todo.map(([h, col, ic, n, l, sub]) => `<a href="${h}" class="ln-t ${col}" title="${sub}"><span class="ln-ic"><i class="fa-solid ${ic}"></i></span><span class="ln-l"><b>${n}</b>${l}</span></a>`).join('')}</div>
      
      <div class="ln-create">${CREATE.map(([r, id, l, ic]) => `<button data-create="${r}|${id}" title="Créer : ${l}"><i class="fa-solid ${ic}"></i><span>+ ${l}</span></button>`).join('')}</div>
      <div class="ln-label">Mes raccourcis</div>
      <div class="ln-fav">${favs().map(r => { const s = SHORTCUTS.find(x => x[0] === r); return s ? `<a href="#/${s[0]}"><i class="fa-solid ${s[2]}"></i>${s[1]}</a>` : ''; }).join('')}<button class="ln-add" id="lnAdd" title="Ajouter un raccourci"><i class="fa-solid fa-plus"></i></button></div>
    </div>`;
  }
  const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function searchIndex() {
    return [
      ...SHORTCUTS.map(([r, l, ic]) => ({ l: (TITLES[r] || [l])[0], s: 'Rubrique', h: '#/' + r, ic })),
      ...S.news.map(n => ({ l: n.titre, s: n.type + ' · ' + sigle(n.service), h: '#/actualites/' + n.id, ic: 'fa-newspaper' })),
      ...S.documents.map(d => ({ l: d.titre, s: 'Document · ' + d.cat, h: '#/documents', ic: 'fa-file-lines' })),
      ...S.people.map(p => ({ l: p.nom, s: p.poste + ' · poste ' + p.tel, h: '#/annuaire', ic: 'fa-user' })),
      ...S.courrier.map(k => ({ l: k.objet, s: 'Courrier ' + k.ref, h: '#/courrier', ic: 'fa-inbox' })),
    ];
  }
  function bindLauncher() {
    const q = $('#lnQ'), res = $('#lnRes'); if (!q) return;
    let hits = [], sel = 0;
    const draw = () => {
      const v = fold(q.value.trim());
      if (!v) { res.classList.remove('open'); return; }
      hits = searchIndex().filter(x => fold(x.l + ' ' + x.s).includes(v)).slice(0, 7); sel = 0;
      res.innerHTML = hits.length ? hits.map((x, i) => `<a href="${x.h}" class="${i === sel ? 'on' : ''}"><i class="fa-solid ${x.ic}"></i><span><b>${esc(x.l)}</b><small>${esc(x.s)}</small></span></a>`).join('') : '<div class="ln-none">Aucun résultat</div>';
      res.classList.add('open');
    };
    q.oninput = draw;
    q.onkeydown = e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!hits.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; $$('#lnRes a').forEach((a, i) => a.classList.toggle('on', i === sel)); }
      if (e.key === 'Enter' && hits[sel]) location.hash = hits[sel].h;
      if (e.key === 'Escape') { q.value = ''; draw(); q.blur(); }
    };
    q.onblur = () => setTimeout(() => res.classList.remove('open'), 150);
    if (!document._lnSlash) { document._lnSlash = true; document.addEventListener('keydown', e => { const i = $('#lnQ'); if (e.key === '/' && i && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); i.focus(); } }); }
    $$('[data-create]').forEach(b => b.onclick = () => {
      const [r, id] = b.dataset.create.split('|');
      location.hash = '#/' + r;
      setTimeout(() => { const el = document.getElementById(id); if (!el) return; if (el.tagName === 'TEXTAREA') { el.focus(); el.scrollIntoView({ block: 'center' }); } else el.click(); }, 120);
    });
    const edit = () => {
      const f = favs();
      modal('Personnaliser mes raccourcis', `<p class="muted small" style="margin-top:0">Choisissez jusqu’à 8 rubriques à afficher dans votre espace de travail.</p>
        <div class="ln-pick">${SHORTCUTS.map(([r, l, ic]) => `<label><input type="checkbox" value="${r}" ${f.includes(r) ? 'checked' : ''}><i class="fa-solid ${ic}"></i>${l}</label>`).join('')}</div>
        <div class="row between mt"><button class="btn btn-sm" id="lnReset">Rétablir par défaut</button><button class="btn btn-primary btn-sm" id="lnSave"><i class="fa-solid fa-check"></i> Enregistrer</button></div>`);
      $('#lnSave').onclick = () => {
        const v = $$('.ln-pick input:checked').map(i => i.value);
        if (!v.length) { toast('Choisissez au moins un raccourci.'); return; }
        if (v.length > 8) { toast('8 raccourcis au maximum.'); return; }
        S.quickFav = v; save(); $('#modal').classList.remove('open'); toast('Raccourcis enregistrés.'); render();
      };
      $('#lnReset').onclick = () => { S.quickFav = null; save(); $('#modal').classList.remove('open'); toast('Raccourcis par défaut rétablis.'); render(); };
    };
    $('#lnEdit').onclick = edit; $('#lnAdd').onclick = edit;
  }

  /* ---------- Dashboard slideshow ---------- */
  const SLIDES = first => [
    { img: 'assets/img/crc-09.jpg', kicker: 'Bienvenue', title: `Bonjour ${esc(first)}, bienvenue sur Espace CRC.`, text: 'Notes de service, actualités, documents, agenda et échanges des services centraux, au même endroit.', href: '#/actualites', cta: 'Voir les nouveautés', icon: 'fa-newspaper' },
    { img: 'assets/img/crc-01.jpg', kicker: 'Nouveau · Bulletin interne', title: 'CRC Infos N°1 est en ligne', text: 'Dossier spécial sur la circulation de l’information, interview, portraits et agenda : 10 pages à lire ou à télécharger.', href: '#/bulletin', cta: 'Lire le bulletin', icon: 'fa-book-open' },
    { img: 'assets/img/crc-04.jpg', kicker: 'Gestion des catastrophes', title: 'Inondations : nos équipes mobilisées', text: 'Volontaires déployés dans trois départements. Point de coordination quotidien à 8 h 30 avec toutes les directions.', href: '#/actualites/n2', cta: 'Point de situation', icon: 'fa-house-flood-water' },
    { img: 'assets/img/crc-12.jpg', kicker: 'Santé et action sociale', title: '74 poches de sang recueillies au siège', text: 'Merci aux collègues et volontaires mobilisés. Prochaine collecte dans trois mois : inscrivez-vous via l’agenda.', href: '#/actualites/n5', cta: 'Lire l’article', icon: 'fa-droplet' },
    { img: 'assets/img/crc-16.jpg', kicker: 'Volontariat et formation', title: '24 nouveaux formateurs en premiers secours', text: 'Venus des dix régions, ils démultiplieront la formation dans leurs comités, au plus près des communautés.', href: '#/actualites/n7', cta: 'En savoir plus', icon: 'fa-kit-medical' },
    { img: 'assets/img/crc-14.jpg', kicker: 'Communication interne', title: 'Une information lue, c’est une information utile', text: 'Sur chaque note importante, cliquez sur « J’ai lu et compris » : votre accusé de lecture est enregistré.', href: '#/actualites/n1', cta: 'Note du jour', icon: 'fa-check-double' },
  ];
  function sliderHtml(first) {
    const sl = SLIDES(first);
    return `<div class="card slider" id="slider" aria-roledescription="carrousel">
      ${sl.map((x, i) => `<div class="slide ${i === 0 ? 'on' : ''}" aria-hidden="${i !== 0}">
        <div class="slide-bg" style="background-image:url('${x.img}')"></div>
        <div class="slide-text">
          <span class="kicker">${x.kicker}</span>
          <h2>${x.title}</h2>
          <p>${x.text}</p>
          <div class="row wrap"><a class="btn btn-primary" href="${x.href}"><i class="fa-solid ${x.icon}"></i> ${x.cta}</a>${i === 0 ? '<a class="btn" href="#/bulletin"><i class="fa-solid fa-book-open"></i> Lire CRC Infos</a>' : ''}</div>
        </div></div>`).join('')}
      <button class="slide-nav prev" aria-label="Diapositive précédente"><i class="fa-solid fa-chevron-left"></i></button>
      <button class="slide-nav next" aria-label="Diapositive suivante"><i class="fa-solid fa-chevron-right"></i></button>
      <div class="slide-dots">${sl.map((_, i) => `<button class="${i === 0 ? 'on' : ''}" data-dot="${i}" aria-label="Diapositive ${i + 1}"></button>`).join('')}</div>
      <div class="slide-progress"><span></span></div>
      <span class="slide-credit">Photos : Croix-Rouge camerounaise</span>
    </div>`;
  }
  let slideTimer = null;
  function startSlider() {
    clearInterval(slideTimer);
    const root = document.getElementById('slider'); if (!root) return;
    const slides = $$('.slide', root), dots = $$('[data-dot]', root), bar = $('.slide-progress span', root);
    let cur = 0;
    const go = n => {
      cur = (n + slides.length) % slides.length;
      slides.forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
      dots.forEach((d, i) => d.classList.toggle('on', i === cur));
      bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    };
    const restart = () => { clearInterval(slideTimer); slideTimer = setInterval(() => { if (!document.getElementById('slider')) return clearInterval(slideTimer); go(cur + 1); }, 6500); };
    $('.prev', root).onclick = () => { go(cur - 1); restart(); };
    $('.next', root).onclick = () => { go(cur + 1); restart(); };
    dots.forEach(d => d.onclick = () => { go(+d.dataset.dot); restart(); });
    let x0 = null;
    root.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); restart(); } x0 = null; });
    restart();
  }

  VIEWS[''].after = () => { startSlider(); bindLauncher(); countUp(); };
  // Count-up animation for dashboard figures
  function countUp() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    $$('#view .kpi b, #view .ln-l b').forEach(el => {
      const m = el.textContent.match(/^(\d+)(.*)$/); if (!m) return;
      const end = +m[1], rest = m[2]; if (!end) return;
      const t0 = performance.now(), dur = 900;
      const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(end * e) + rest; if (k < 1) requestAnimationFrame(step); };
      el.textContent = '0' + rest; requestAnimationFrame(step);
    });
  }

  function newsRow(n) {
    const a = person(n.auteur);
    return `<li class="clickable" onclick="location.hash='#/actualites/${n.id}'"><div class="item-row">${n.lu ? '<span class="read-dot"></span>' : '<span class="unread-dot"></span>'}<div class="grow">
      <div class="row wrap" style="gap:6px;margin-bottom:4px"><span class="tag ${typeTag(n.type)}">${esc(n.type)}</span>${n.important ? '<span class="tag red"><i class="fa-solid fa-circle-exclamation"></i> Important</span>' : ''}<span class="tag">${esc(sigle(n.service))}</span></div>
      <h4>${esc(n.titre)}</h4><p>${esc(n.resume)}</p>
      <div class="meta"><span>${esc(a.nom)}</span><span>${rel(n.date)}</span><span><i class="fa-solid fa-check-double"></i> ${n.accuses} accusés de lecture</span></div></div></div></li>`;
  }

  /* News */
  let newsFilter = 'Tous';
  VIEWS.actualites = arg => {
    if (arg) {
      const n = S.news.find(x => x.id === arg);
      if (!n) return `<div class="empty">Information introuvable.</div>`;
      const a = person(n.auteur);
      return `<a class="btn btn-sm btn-ghost" href="#/actualites"><i class="fa-solid fa-arrow-left"></i> Retour</a>
      <article class="card card-pad mt" style="max-width:820px">
        <div class="row wrap" style="gap:6px"><span class="tag ${typeTag(n.type)}">${esc(n.type)}</span>${n.important ? '<span class="tag red">Important</span>' : ''}<span class="tag">${esc(service(n.service).nom)}</span></div>
        <h2 style="font-family:var(--serif);font-size:26px;margin:12px 0 10px">${esc(n.titre)}</h2>
        <div class="row" style="margin-bottom:16px">${avatar(a.nom)}<div><b>${esc(a.nom)}</b><div class="muted small">${esc(a.poste)} · ${fdate(n.date)} à ${hm(n.date)}</div></div></div>
        <div style="font-size:15.5px">${nl2p(n.corps)}</div>
        <div class="card card-pad mt" style="background:var(--bg);box-shadow:none">
          <div class="row between wrap"><div><b>Accusé de lecture</b><div class="muted small">${n.accuses} collègues ont confirmé avoir lu cette information.</div></div>
          ${n.accuse ? '<span class="tag green"><i class="fa-solid fa-check"></i> Vous avez confirmé la lecture</span>' : `<button class="btn btn-primary" id="ackBtn"><i class="fa-solid fa-check-double"></i> J’ai lu et compris</button>`}</div>
        </div>
      </article>`;
    }
    const types = ['Tous', 'Note de service', 'Actualité', 'Communiqué', 'RH'];
    const list = S.news.filter(n => newsFilter === 'Tous' || n.type === newsFilter);
    return `<div class="page-head"><div><h2>Actualités &amp; notes de service</h2><p>Chaque information importante demande un accusé de lecture.</p></div><button class="btn btn-primary" id="newNews"><i class="fa-solid fa-pen"></i> Publier une information</button></div>
      <div class="chips" style="margin-bottom:14px">${types.map(t => `<button class="chip ${t === newsFilter ? 'active' : ''}" data-filter="${t}">${t}</button>`).join('')}</div>
      <div class="card"><ul class="list">${list.map(newsRow).join('') || '<li class="empty">Aucune information.</li>'}</ul></div>`;
  };
  VIEWS.actualites.after = arg => {
    if (arg) {
      const n = S.news.find(x => x.id === arg); if (!n) return;
      if (!n.lu) { n.lu = true; save(); }
      const b = $('#ackBtn'); if (b) b.onclick = () => { n.accuse = true; n.accuses++; save(); toast('Lecture confirmée. Merci !'); render(); };
      return;
    }
    $$('[data-filter]').forEach(b => b.onclick = () => { newsFilter = b.dataset.filter; render(); });
    $('#newNews').onclick = () => {
      modal('Publier une information', `
        <div class="field"><label>Type</label><select class="input" id="fType"><option>Note de service</option><option>Actualité</option><option>Communiqué</option><option>RH</option></select></div>
        <div class="field"><label>Titre</label><input class="input" id="fTitle" placeholder="Titre de l’information"></div>
        <div class="field"><label>Contenu</label><textarea class="input" id="fBody" rows="5" placeholder="Rédigez votre information…"></textarea></div>
        <label class="row small" style="margin-bottom:16px"><input type="checkbox" id="fImp" style="accent-color:var(--red)"> Marquer comme importante (accusé de lecture demandé)</label>
        <button class="btn btn-primary" id="fPub"><i class="fa-solid fa-paper-plane"></i> Publier</button>`);
      $('#fPub').onclick = () => {
        const titre = $('#fTitle').value.trim(), corps = $('#fBody').value.trim();
        if (!titre || !corps) { toast('Renseignez le titre et le contenu.'); return; }
        S.news.unshift({ id: 'n' + Date.now(), type: $('#fType').value, service: S.me.service, titre, resume: corps.slice(0, 140), corps, date: new Date().toISOString(), auteur: 'me', important: $('#fImp').checked, lu: true, accuses: 0 });
        S.notifications.unshift({ id: 'x' + Date.now(), icon: 'fa-newspaper', texte: 'Votre information « ' + titre + ' » a été publiée', date: new Date().toISOString(), lien: '#/actualites', lu: false });
        save(); closeModal(); toast('Information publiée.'); render();
      };
    };
  };

  /* Newsletter */
  VIEWS.bulletin = () => `
    <div class="card nl-cover">
      <a class="nl-thumb" href="newsletter/index.html" target="_blank" rel="noopener"><img src="newsletter/page-1.jpg" alt="Couverture de CRC Infos N°1"></a>
      <div>
        <span class="kicker">Bulletin interne mensuel · N°1</span>
        <h2 style="font-family:var(--serif);font-size:28px;margin-bottom:8px">CRC Infos — « Mieux s’informer pour mieux servir »</h2>
        <p class="muted" style="margin:0 0 6px">Le bulletin des services centraux de la Croix-Rouge camerounaise. 10 pages.</p>
        <ol class="toc">
          <li>Couverture</li><li>Éditorial et sommaire</li><li>Dossier : la circulation de l’information</li><li>Espace CRC : mode d’emploi</li><li>Interview de la Secrétaire générale</li><li>Sur le terrain : opérations et santé</li><li>Vie des directions</li><li>Portraits et volontariat</li><li>Agenda, bon à savoir et quiz</li>
        </ol>
        <div class="row wrap mt"><a class="btn btn-primary" href="newsletter/index.html" target="_blank" rel="noopener"><i class="fa-solid fa-up-right-from-square"></i> Ouvrir en plein écran</a><a class="btn" href="newsletter/crc-infos-n1.pdf" download><i class="fa-solid fa-download"></i> Télécharger le PDF</a></div>
      </div>
    </div>
    <div class="card mt" style="padding:10px"><iframe class="nl-reader" src="newsletter/index.html" title="CRC Infos N°1"></iframe></div>
    <div class="card card-pad mt"><div class="row between wrap"><div><b>Proposer un article pour le N°2</b><div class="muted small">Un événement, une réussite, un portrait ? Envoyez vos idées à la Direction de la communication.</div></div><a class="btn" href="#/idees"><i class="fa-solid fa-lightbulb"></i> Boîte à idées</a></div></div>`;

  /* Agenda */
  let calOffset = 0;
  VIEWS.agenda = () => {
    const now = new Date(), base = new Date(now.getFullYear(), now.getMonth() + calOffset, 1);
    const start = new Date(base); start.setDate(1 - ((base.getDay() + 6) % 7));
    let cells = '';
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const evs = S.events.filter(e => dayStart(e.date).getTime() === dayStart(d).getTime());
      if (i >= 35 && d.getMonth() !== base.getMonth()) break;
      cells += `<div class="day ${d.getMonth() !== base.getMonth() ? 'out' : ''} ${dayDiff(d) === 0 ? 'today' : ''}"><span class="num">${d.getDate()}</span>${evs.map(e => `<span class="ev ${e.type}" title="${esc(e.titre)}">${hm(e.date)} ${esc(e.titre)}</span>`).join('')}</div>`;
    }
    const list = S.events.filter(e => dayDiff(e.date) >= 0).sort((a, b) => new Date(a.date) - new Date(b.date));
    return `<div class="grid g-main">
      <div class="card card-pad">
        <div class="row between" style="margin-bottom:12px"><button class="icon-btn" id="calPrev" aria-label="Mois précédent"><i class="fa-solid fa-chevron-left"></i></button><h3 style="text-transform:capitalize">${MONTHS[base.getMonth()]} ${base.getFullYear()}</h3><button class="icon-btn" id="calNext" aria-label="Mois suivant"><i class="fa-solid fa-chevron-right"></i></button></div>
        <div class="cal">${['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => `<div class="dow">${d}</div>`).join('')}${cells}</div>
      </div>
      <div class="card"><div class="card-head"><h3>À venir</h3><button class="btn btn-sm btn-primary" id="addEv"><i class="fa-solid fa-plus"></i> Ajouter</button></div>
        <ul class="list">${list.map(e => `<li><div class="item-row">${dateBox(e.date)}<div class="grow"><h4>${esc(e.titre)}</h4><div class="meta"><span>${DAYS[new Date(e.date).getDay()]} ${hm(e.date)}${e.fin ? ' – ' + e.fin : ''}</span><span>${esc(e.lieu)}</span><span>${esc(sigle(e.service))}</span></div></div></div></li>`).join('')}</ul>
      </div></div>`;
  };
  VIEWS.agenda.after = () => {
    $('#calPrev').onclick = () => { calOffset--; render(); };
    $('#calNext').onclick = () => { calOffset++; render(); };
    $('#addEv').onclick = () => {
      const d = new Date(); d.setDate(d.getDate() + 1);
      modal('Ajouter un événement', `
        <div class="field"><label>Titre</label><input class="input" id="eT"></div>
        <div class="grid g-2"><div class="field"><label>Date</label><input class="input" type="date" id="eD" value="${d.toISOString().slice(0, 10)}"></div><div class="field"><label>Heure</label><input class="input" type="time" id="eH" value="10:00"></div></div>
        <div class="field"><label>Lieu</label><input class="input" id="eL" placeholder="Salle de conférence"></div>
        <button class="btn btn-primary" id="eSave">Enregistrer</button>`);
      $('#eSave').onclick = () => {
        const t = $('#eT').value.trim(); if (!t) { toast('Indiquez un titre.'); return; }
        const dt = new Date($('#eD').value + 'T' + ($('#eH').value || '10:00'));
        S.events.push({ id: 'e' + Date.now(), titre: t, date: dt.toISOString(), fin: '', lieu: $('#eL').value.trim() || 'À préciser', service: S.me.service, type: 'green' });
        save(); closeModal(); toast('Événement ajouté à l’agenda.'); render();
      };
    };
  };

  /* Forum */
  VIEWS.forum = arg => {
    const cur = arg || S.channels[0].id, ch = S.channels.find(c => c.id === cur) || S.channels[0];
    const posts = S.posts[ch.id] || [];
    return `<div class="card split ${arg ? 'show-main' : ''}">
      <div class="split-side">${S.channels.map(c => { const last = (S.posts[c.id] || []).slice(-1)[0]; return `<a href="#/forum/${c.id}" class="${c.id === ch.id ? 'active' : ''}"><span class="ic red" style="width:38px;height:38px;border-radius:10px;display:grid;place-items:center;flex:none"><i class="fa-solid ${c.icon}"></i></span><span class="grow"><b>${esc(c.nom)}</b><small>${last ? esc(person(last.auteur).nom.split(' ')[0] + ' : ' + last.texte) : esc(c.desc)}</small></span></a>`; }).join('')}</div>
      <div class="split-main">
        <div class="card-head"><div class="row"><a class="btn btn-sm btn-ghost back-btn" href="#/forum"><i class="fa-solid fa-arrow-left"></i></a><div><h3># ${esc(ch.nom)}</h3><div class="muted small">${esc(ch.desc)}</div></div></div></div>
        <div class="thread" id="thread">${posts.map(p => postHtml(p.auteur, p.texte, p.date)).join('')}</div>
        <form class="composer" id="postForm"><input class="input" id="postInput" placeholder="Écrire dans # ${esc(ch.nom)}…" autocomplete="off"><button class="btn btn-primary" aria-label="Envoyer"><i class="fa-solid fa-paper-plane"></i></button></form>
      </div></div>`;
  };
  function postHtml(who, texte, date) {
    const mine = who === 'me', name = mine ? S.me.nom : person(who).nom;
    return `<div class="post ${mine ? 'mine' : ''}">${mine ? meAvatar() : avatar(name)}<div class="bubble"><b>${esc(name)}</b> <span class="muted small">${rel(date)}</span><p>${esc(texte)}</p></div></div>`;
  }
  VIEWS.forum.after = arg => {
    const cur = arg || S.channels[0].id, th = $('#thread'); th.scrollTop = th.scrollHeight;
    $('#postForm').onsubmit = e => {
      e.preventDefault(); const v = $('#postInput').value.trim(); if (!v) return;
      (S.posts[cur] = S.posts[cur] || []).push({ auteur: 'me', date: new Date().toISOString(), texte: v }); save(); render();
    };
  };

  /* Messaging */
  const replies = ['Bien reçu, merci !', 'D’accord, je m’en occupe.', 'Merci pour l’information, je reviens vers vous rapidement.', 'Parfait, on en parle à la réunion.', 'Noté 👍'];
  VIEWS.messagerie = arg => {
    const convs = S.conversations.slice().sort((a, b) => new Date(b.messages.slice(-1)[0].date) - new Date(a.messages.slice(-1)[0].date));
    const cur = arg ? S.conversations.find(c => c.id === arg) : null;
    const side = convs.map(c => { const p = person(c.id), last = c.messages.slice(-1)[0]; return `<a href="#/messagerie/${c.id}" class="${cur && cur.id === c.id ? 'active' : ''}">${avatar(p.nom)}<span class="grow"><b>${esc(p.nom)}${c.nonlus ? ` <span class="tag red" style="margin-left:4px">${c.nonlus}</span>` : ''}</b><small>${last.from === 'me' ? 'Vous : ' : ''}${esc(last.texte)}</small></span></a>`; }).join('');
    let main;
    if (cur) {
      const p = person(cur.id);
      main = `<div class="card-head"><div class="row"><a class="btn btn-sm btn-ghost back-btn" href="#/messagerie"><i class="fa-solid fa-arrow-left"></i></a>${avatar(p.nom)}<div><h3>${esc(p.nom)}</h3><div class="muted small">${esc(p.poste)} · ${esc(p.statut)}</div></div></div></div>
        <div class="thread" id="thread">${cur.messages.map(m => postHtml(m.from === 'me' ? 'me' : cur.id, m.texte, m.date)).join('')}</div>
        <form class="composer" id="msgForm"><input class="input" id="msgInput" placeholder="Votre message…" autocomplete="off"><button class="btn btn-primary" aria-label="Envoyer"><i class="fa-solid fa-paper-plane"></i></button></form>`;
    } else main = `<div class="empty" style="margin:auto"><i class="fa-regular fa-comments"></i>Sélectionnez une conversation ou démarrez-en une nouvelle.</div>`;
    return `<div class="page-head"><div><h2>Messagerie</h2></div><button class="btn btn-primary" id="newConv"><i class="fa-solid fa-pen-to-square"></i> Nouveau message</button></div>
      <div class="card split ${cur ? 'show-main' : ''}"><div class="split-side">${side}</div><div class="split-main">${main}</div></div>`;
  };
  VIEWS.messagerie.after = arg => {
    $('#newConv').onclick = () => {
      modal('Nouveau message', `<div class="field"><label>Destinataire</label><select class="input" id="to">${S.people.map(p => `<option value="${p.id}">${esc(p.nom)} — ${esc(p.poste)}</option>`).join('')}</select></div><button class="btn btn-primary" id="goConv">Ouvrir la conversation</button>`);
      $('#goConv').onclick = () => { const id = $('#to').value; if (!S.conversations.find(c => c.id === id)) S.conversations.push({ id, messages: [{ from: 'me', date: new Date().toISOString(), texte: 'Bonjour !' }], nonlus: 0 }); save(); closeModal(); location.hash = '#/messagerie/' + id; };
    };
    if (!arg) return;
    const cur = S.conversations.find(c => c.id === arg); if (!cur) return;
    if (cur.nonlus) { cur.nonlus = 0; save(); refreshChrome(); }
    const th = $('#thread'); th.scrollTop = th.scrollHeight;
    $('#msgForm').onsubmit = e => {
      e.preventDefault(); const v = $('#msgInput').value.trim(); if (!v) return;
      cur.messages.push({ from: 'me', date: new Date().toISOString(), texte: v }); save(); render();
      setTimeout(() => { cur.messages.push({ from: cur.id, date: new Date().toISOString(), texte: replies[Math.floor(Math.random() * replies.length)] }); save(); if (route().name === 'messagerie' && route().arg === cur.id) render(); }, 1800);
    };
  };

  /* Meetings */
  VIEWS.reunions = () => {
    const list = S.meetings.slice().sort((a, b) => new Date(a.date) - new Date(b.date));
    return `<div class="page-head"><div><h2>Réunions</h2><p>Chaque réunion fait l’objet d’un compte rendu partagé sous 48 h.</p></div></div>
    <div class="grid g-2">${list.map(m => { const h = person(m.hote); return `<div class="card card-pad"><div class="item-row">${dateBox(m.date)}<div class="grow"><h4 style="font-size:16px">${esc(m.titre)}</h4><div class="meta"><span><i class="fa-regular fa-clock"></i> ${rel(m.date)} · ${esc(m.duree)}</span><span><i class="fa-solid fa-users"></i> ${m.participants} participants</span></div><div class="row mt" style="margin-top:12px">${avatar(h.nom)}<div class="small"><b>${esc(h.nom)}</b><div class="muted">Organisateur·rice</div></div></div></div></div>
      <div class="row wrap mt" style="margin-top:14px">${m.lien ? `<button class="btn btn-primary btn-sm" data-join="${m.id}"><i class="fa-solid fa-video"></i> Rejoindre la visio</button>` : '<span class="tag">Présentiel</span>'}<button class="btn btn-sm" data-cr="${m.id}"><i class="fa-solid fa-file-lines"></i> Ordre du jour</button></div></div>`; }).join('')}</div>`;
  };
  VIEWS.reunions.after = () => {
    $$('[data-join]').forEach(b => b.onclick = () => toast('Démonstration : la visioconférence s’ouvrirait ici.'));
    $$('[data-cr]').forEach(b => b.onclick = () => { const m = S.meetings.find(x => x.id === b.dataset.cr); modal('Ordre du jour', `<h3 style="margin-bottom:10px">${esc(m.titre)}</h3><p class="muted">${fdate(m.date)} à ${hm(m.date)} · ${esc(m.duree)}</p><ol><li>Mot d’ouverture</li><li>Suivi des décisions de la dernière réunion</li><li>Points d’information des directions</li><li>Questions diverses</li><li>Récapitulatif des décisions et responsables</li></ol><p class="small muted">Le compte rendu sera publié dans Documents › Comptes rendus dans les 48 heures.</p>`); });
  };

  /* Ideas & poll */
  VIEWS.idees = () => {
    const total = S.poll.options.reduce((a, o) => a + o.votes, 0);
    return `<div class="grid g-2">
      <div class="card card-pad"><span class="kicker">Sondage</span><h3 style="font-size:17px;margin-bottom:14px">${esc(S.poll.question)}</h3>
        ${S.poll.options.map((o, i) => { const pct = Math.round(o.votes / total * 100); return `<label class="poll-opt"><div class="row"><span>${S.voted === null ? `<input type="radio" name="poll" value="${i}">` : ''}${esc(o.label)}${S.voted === i ? ' <span class="tag green">Votre choix</span>' : ''}</span><b>${pct} %</b></div><div class="bar"><span style="width:${pct}%"></span></div></label>`; }).join('')}
        <div class="row between mt"><span class="muted small">${total} réponses</span>${S.voted === null ? '<button class="btn btn-primary btn-sm" id="vote">Voter</button>' : ''}</div>
      </div>
      <div class="card card-pad"><span class="kicker">Boîte à idées</span><h3 style="font-size:17px;margin-bottom:10px">Comment améliorer la circulation de l’information ?</h3>
        <textarea class="input" id="ideaTxt" placeholder="Votre suggestion…"></textarea>
        <label class="row small" style="margin:10px 0"><input type="checkbox" id="ideaAnon" style="accent-color:var(--red)"> Envoyer de façon anonyme</label>
        <button class="btn btn-primary btn-sm" id="ideaSend"><i class="fa-solid fa-paper-plane"></i> Envoyer</button>
      </div>
    </div>
    <div class="card mt"><div class="card-head"><h3>Suggestions des collègues</h3></div><ul class="list">${S.ideas.slice().sort((a, b) => b.votes - a.votes).map((x, i) => `<li><div class="item-row"><button class="btn btn-sm" data-up="${S.ideas.indexOf(x)}" ${x.up ? 'disabled' : ''}><i class="fa-solid fa-thumbs-up"></i> ${x.votes}</button><div class="grow"><p style="color:var(--ink);font-size:14.5px">${esc(x.texte)}</p><div class="meta"><span>${esc(x.auteur)}</span><span>${rel(x.date)}</span></div></div></div></li>`).join('')}</ul></div>`;
  };
  VIEWS.idees.after = () => {
    const v = $('#vote'); if (v) v.onclick = () => { const c = $('input[name=poll]:checked'); if (!c) { toast('Choisissez une réponse.'); return; } S.voted = +c.value; S.poll.options[S.voted].votes++; save(); toast('Merci pour votre vote !'); render(); };
    $('#ideaSend').onclick = () => { const t = $('#ideaTxt').value.trim(); if (!t) { toast('Écrivez votre suggestion.'); return; } S.ideas.push({ auteur: $('#ideaAnon').checked ? 'Anonyme' : S.me.nom, date: new Date().toISOString(), texte: t, votes: 0 }); save(); toast('Suggestion envoyée. Merci !'); render(); };
    $$('[data-up]').forEach(b => b.onclick = () => { const x = S.ideas[+b.dataset.up]; x.votes++; x.up = true; save(); render(); });
  };

  /* Tasks */
  VIEWS.taches = () => {
    const cols = [['afaire', 'À faire'], ['encours', 'En cours'], ['termine', 'Terminé']];
    const prio = { high: 'Haute', mid: 'Moyenne', low: 'Basse' };
    return `<div class="page-head"><div><h2>Tâches</h2><p>Qui fait quoi, pour quand : le suivi partagé des actions.</p></div><button class="btn btn-primary" id="addTask"><i class="fa-solid fa-plus"></i> Nouvelle tâche</button></div>
      <div class="kanban">${cols.map(([k, l]) => { const ts = S.tasks.filter(t => t.statut === k); return `<div class="col"><h4>${l}<span>${ts.length}</span></h4>${ts.map(t => `<div class="task ${t.prio}"><h5>${esc(t.titre)}</h5><div class="meta" style="margin-top:0"><span>${esc(sigle(t.service))}</span><span>${esc(person(t.resp).nom)}</span><span>Priorité ${prio[t.prio]}</span></div>${k === 'encours' ? `<div class="bar" style="margin-top:10px"><span style="width:${t.progres}%"></span></div>` : ''}<div class="row">${due(t.echeance)}${k !== 'termine' ? `<button class="btn btn-sm" data-next="${t.id}">${k === 'afaire' ? 'Démarrer' : 'Terminer'} <i class="fa-solid fa-arrow-right"></i></button>` : '<span class="tag green"><i class="fa-solid fa-check"></i> Fait</span>'}</div></div>`).join('')}</div>`; }).join('')}</div>`;
  };
  VIEWS.taches.after = () => {
    $$('[data-next]').forEach(b => b.onclick = () => { const t = S.tasks.find(x => x.id === b.dataset.next); if (t.statut === 'afaire') { t.statut = 'encours'; t.progres = 10; } else { t.statut = 'termine'; t.progres = 100; } save(); toast('Tâche mise à jour.'); render(); });
    $('#addTask').onclick = () => {
      const d = new Date(); d.setDate(d.getDate() + 7);
      modal('Nouvelle tâche', `<div class="field"><label>Intitulé</label><input class="input" id="tT"></div>
        <div class="grid g-2"><div class="field"><label>Responsable</label><select class="input" id="tR">${S.people.map(p => `<option value="${p.id}">${esc(p.nom)}</option>`).join('')}</select></div><div class="field"><label>Échéance</label><input class="input" type="date" id="tD" value="${d.toISOString().slice(0, 10)}"></div></div>
        <div class="field"><label>Priorité</label><select class="input" id="tP"><option value="high">Haute</option><option value="mid" selected>Moyenne</option><option value="low">Basse</option></select></div>
        <button class="btn btn-primary" id="tSave">Créer la tâche</button>`);
      $('#tSave').onclick = () => { const t = $('#tT').value.trim(); if (!t) { toast('Indiquez un intitulé.'); return; } const r = $('#tR').value; S.tasks.push({ id: 't' + Date.now(), titre: t, service: person(r).service, resp: r, echeance: new Date($('#tD').value + 'T09:00').toISOString(), prio: $('#tP').value, statut: 'afaire', progres: 0 }); save(); closeModal(); toast('Tâche créée et responsable notifié.'); render(); };
    };
  };

  /* Projects */
  VIEWS.projets = () => `<div class="page-head"><div><h2>Projets</h2><p>Avancement des projets transversaux des services centraux.</p></div></div>
    <div class="grid g-2">${S.projects.map(p => `<div class="card card-pad"><div class="row between"><span class="tag ${p.statut === 'Urgence' ? 'red' : 'blue'}">${esc(p.statut)}</span><span class="tag">${esc(sigle(p.service))}</span></div><h3 style="font-size:16.5px;margin:12px 0 4px">${esc(p.nom)}</h3><div class="muted small" style="margin-bottom:12px">Échéance : ${fdate(p.fin)}</div><div class="row between small" style="margin-bottom:6px"><span>Avancement</span><b>${p.progres} %</b></div><div class="bar ${p.progres >= 70 ? 'green' : ''}"><span style="width:${p.progres}%"></span></div></div>`).join('')}</div>`;

  /* Documents */
  let docCat = 'Tous', docQ = '';
  VIEWS.documents = () => {
    const cats = ['Tous', ...new Set(S.documents.map(d => d.cat))];
    const list = S.documents.filter(d => (docCat === 'Tous' || d.cat === docCat) && d.titre.toLowerCase().includes(docQ.toLowerCase()));
    const ico = { pdf: 'fa-file-pdf', doc: 'fa-file-word', xls: 'fa-file-excel', ppt: 'fa-file-powerpoint' };
    return `<div class="page-head"><div><h2>Documents</h2><p>Une seule version à jour de chaque document, accessible à tous.</p></div><div class="search" style="display:block"><i class="fa-solid fa-magnifying-glass"></i><input id="docQ" type="search" placeholder="Rechercher un document" value="${esc(docQ)}"></div></div>
      <div class="chips" style="margin-bottom:14px">${cats.map(c => `<button class="chip ${c === docCat ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <div class="card"><ul class="list">${list.map(d => `<li><div class="item-row" style="align-items:center"><span class="doc-ic ${d.type}"><i class="fa-solid ${ico[d.type]}"></i></span><div class="grow"><h4>${esc(d.titre)}</h4><div class="meta" style="margin-top:2px"><span>${esc(d.cat)}</span><span>${esc(sigle(d.service))}</span><span>${esc(d.taille)}</span><span>${rel(d.date)}</span></div></div>${d.href ? `<a class="btn btn-sm btn-primary" href="${d.href}" download><i class="fa-solid fa-download"></i><span class="sr-only">Télécharger</span></a>` : `<button class="btn btn-sm" data-doc="${d.id}" aria-label="Télécharger"><i class="fa-solid fa-download"></i></button>`}</div></li>`).join('') || '<li class="empty"><i class="fa-regular fa-folder-open"></i>Aucun document.</li>'}</ul></div>`;
  };
  VIEWS.documents.after = () => {
    $$('[data-cat]').forEach(b => b.onclick = () => { docCat = b.dataset.cat; render(); });
    const q = $('#docQ'); q.oninput = () => { docQ = q.value; render(); const n = $('#docQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
    $$('[data-doc]').forEach(b => b.onclick = () => toast('Document de démonstration : le téléchargement n’est pas disponible.'));
  };

  /* Mail */
  VIEWS.courrier = () => {
    const st = { 'Reçu': 'amber', 'En traitement': 'blue', 'Traité': 'green' };
    return `<div class="page-head"><div><h2>Courrier interne</h2><p>Chaque courrier est enregistré, affecté et suivi jusqu’à son traitement.</p></div><button class="btn btn-primary" id="newMail"><i class="fa-solid fa-plus"></i> Enregistrer un courrier</button></div>
      <div class="card"><ul class="list">${S.courrier.map(k => `<li><div class="item-row"><span class="doc-ic doc"><i class="fa-solid fa-envelope-open-text"></i></span><div class="grow"><div class="row wrap" style="gap:6px;margin-bottom:4px"><span class="tag">${esc(k.ref)}</span><span class="tag ${st[k.statut]}">${esc(k.statut)}</span>${k.urgent ? '<span class="tag red">Urgent</span>' : ''}</div><h4>${esc(k.objet)}</h4><div class="meta"><span>De : ${esc(sigle(k.de))}</span><span>À : ${esc(sigle(k.a))}</span><span>${rel(k.date)}</span></div></div>${k.statut !== 'Traité' ? `<button class="btn btn-sm" data-adv="${k.id}">${k.statut === 'Reçu' ? 'Prendre en charge' : 'Marquer traité'}</button>` : ''}</div></li>`).join('')}</ul></div>`;
  };
  VIEWS.courrier.after = () => {
    $$('[data-adv]').forEach(b => b.onclick = () => { const k = S.courrier.find(x => x.id === b.dataset.adv); k.statut = k.statut === 'Reçu' ? 'En traitement' : 'Traité'; save(); toast('Statut du courrier mis à jour.'); render(); });
    $('#newMail').onclick = () => {
      const opts = S.services.map(s => `<option value="${s.id}">${esc(s.sigle)} — ${esc(s.nom)}</option>`).join('');
      modal('Enregistrer un courrier', `<div class="field"><label>Objet</label><input class="input" id="kO"></div><div class="grid g-2"><div class="field"><label>Expéditeur</label><select class="input" id="kDe">${opts}</select></div><div class="field"><label>Destinataire</label><select class="input" id="kA">${opts}</select></div></div><label class="row small" style="margin-bottom:16px"><input type="checkbox" id="kU" style="accent-color:var(--red)"> Urgent</label><button class="btn btn-primary" id="kSave">Enregistrer</button>`);
      $('#kSave').onclick = () => { const o = $('#kO').value.trim(); if (!o) { toast('Indiquez l’objet.'); return; } const n = 413 + S.courrier.length; S.courrier.unshift({ id: 'k' + Date.now(), ref: `CI/${new Date().getFullYear()}/0${n}`, objet: o, de: $('#kDe').value, a: $('#kA').value, date: new Date().toISOString(), statut: 'Reçu', urgent: $('#kU').checked }); save(); closeModal(); toast('Courrier enregistré et destinataire notifié.'); render(); };
    };
  };

  /* Directory */
  let dirQ = '', dirS = '';
  VIEWS.annuaire = () => {
    const list = S.people.filter(p => (!dirS || p.service === dirS) && (p.nom + p.poste).toLowerCase().includes(dirQ.toLowerCase()));
    const stc = { 'en ligne': 'green', 'en réunion': 'amber', 'en mission': 'blue', 'absent': '' };
    return `<div class="page-head"><div><h2>Annuaire</h2><p>Trouvez rapidement le bon interlocuteur.</p></div><div class="row wrap"><div class="search" style="display:block"><i class="fa-solid fa-magnifying-glass"></i><input id="dirQ" type="search" placeholder="Nom ou fonction" value="${esc(dirQ)}"></div><select class="input" id="dirS" style="width:auto;height:40px"><option value="">Tous les services</option>${[...S.services, ...S.unites].map(s => `<option value="${s.id}" ${s.id === dirS ? 'selected' : ''}>${esc(s.sigle || s.nom)}</option>`).join('')}</select></div></div>
      <div class="grid g-3">${list.map(p => `<div class="card person">${avatar(p.nom, 'lg')}<div style="min-width:0"><b>${esc(p.nom)}</b><small>${esc(p.poste)}</small><div class="contact"><i class="fa-solid fa-phone"></i> Poste ${esc(p.tel)} · <span class="tag ${stc[p.statut]}">${esc(p.statut)}</span></div><div class="row" style="margin-top:8px;gap:6px"><a class="btn btn-sm" href="#/messagerie" data-dm="${p.id}"><i class="fa-solid fa-comment"></i> Message</a></div></div></div>`).join('') || '<div class="empty">Aucun contact.</div>'}</div>`;
  };
  VIEWS.annuaire.after = () => {
    const q = $('#dirQ'); q.oninput = () => { dirQ = q.value; render(); const n = $('#dirQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
    $('#dirS').onchange = e => { dirS = e.target.value; render(); };
    $$('[data-dm]').forEach(a => a.onclick = e => { e.preventDefault(); const id = a.dataset.dm; if (!S.conversations.find(c => c.id === id)) S.conversations.push({ id, messages: [{ from: 'me', date: new Date().toISOString(), texte: 'Bonjour !' }], nonlus: 0 }); save(); location.hash = '#/messagerie/' + id; });
  };

  /* Org chart */
  VIEWS.organigramme = () => {
    const dirs = S.services.filter(s => !['pres', 'sg'].includes(s.id));
    return `<div class="page-head"><div><h2>Organigramme des services centraux</h2><p>Schéma simplifié à des fins d’illustration.</p></div></div>
    <div class="card card-pad"><div class="org">
      <div class="node top"><b>Président national</b><small>Assemblée générale · Conseil de direction</small></div>
      <div class="vline"></div>
      <div class="side-units">${S.unites.map(u => `<div class="node"><b>${esc(u.nom)}</b><small>Rattaché au Président / SG</small></div>`).join('')}</div>
      <div class="vline"></div>
      <div class="node sg"><b>Secrétariat général</b><small>Coordination des services centraux</small></div>
      <div class="vline"></div>
      <div class="level">${dirs.map(d => `<div class="node"><b>${esc(d.sigle)}</b><small>${esc(d.nom)}</small>${d.cellules ? `<ul>${d.cellules.map(c => `<li>• ${esc(c)}</li>`).join('')}</ul>` : ''}</div>`).join('')}</div>
      <div class="vline"></div>
      <div class="node"><b>Comités régionaux (10)</b><small>Comités départementaux et locaux · volontaires</small></div>
    </div></div>`;
  };

  /* Gallery */
  VIEWS.galerie = () => `<div class="page-head"><div><h2>Galerie</h2><p>Photos des activités de la Croix-Rouge camerounaise.</p></div></div>
    <div class="gallery">${S.gallery.map((g, i) => `<figure data-img="${i}"><img src="${g.src}" alt="${esc(g.legende)}" loading="lazy"><figcaption>${esc(g.legende)}</figcaption></figure>`).join('')}</div>`;
  VIEWS.galerie.after = () => $$('[data-img]').forEach(f => f.onclick = () => { const g = S.gallery[+f.dataset.img]; modal(g.legende, `<div class="lightbox"><img src="${g.src}" alt="${esc(g.legende)}"></div><p class="small muted" style="margin-top:10px">Crédits et licences : voir « À propos du projet ».</p>`, true); });

  /* Notifications */
  VIEWS.notifications = () => `<div class="page-head"><div><h2>Notifications</h2></div><button class="btn" id="markAll2"><i class="fa-solid fa-check-double"></i> Tout marquer comme lu</button></div>
    <div class="card"><ul class="list">${S.notifications.map(n => `<li class="clickable" data-go="${n.id}"><div class="item-row">${n.lu ? '<span class="read-dot"></span>' : '<span class="unread-dot"></span>'}<span class="ic red" style="width:36px;height:36px;border-radius:10px;display:grid;place-items:center;flex:none"><i class="fa-solid ${n.icon}"></i></span><div class="grow"><h4 style="font-weight:${n.lu ? 600 : 800}">${esc(n.texte)}</h4><div class="meta" style="margin-top:2px">${rel(n.date)}</div></div></div></li>`).join('')}</ul></div>`;
  VIEWS.notifications.after = () => {
    $('#markAll2').onclick = () => { S.notifications.forEach(n => n.lu = true); save(); render(); };
    $$('[data-go]').forEach(li => li.onclick = () => { const n = S.notifications.find(x => x.id === li.dataset.go); n.lu = true; save(); location.hash = n.lien; });
  };

  /* Settings */
  VIEWS.parametres = () => `<div class="grid g-2">
    <div class="card card-pad"><h3 style="margin-bottom:14px">Mon profil</h3>
      <div class="row" style="margin-bottom:16px">${meAvatar('lg')}<div><b>${esc(S.me.nom)}</b><div class="muted small">${esc(S.me.poste)}</div></div></div>
      <div class="field"><label>Nom affiché</label><input class="input" id="sN" value="${esc(S.me.nom)}"></div>
      <div class="field"><label>Fonction</label><input class="input" id="sP" value="${esc(S.me.poste)}"></div>
      <div class="field"><label>Service</label><select class="input" id="sS">${[...S.services, ...S.unites].map(s => `<option value="${s.id}" ${s.id === S.me.service ? 'selected' : ''}>${esc(s.sigle ? s.sigle + ' — ' + s.nom : s.nom)}</option>`).join('')}</select></div>
      <button class="btn btn-primary" id="sSave">Enregistrer</button>
    </div>
    <div class="stack">
      <div class="card card-pad"><h3 style="margin-bottom:12px">Préférences de notification</h3>
        ${['Notes de service et informations importantes', 'Messages directs', 'Rappels de tâches et d’échéances', 'Nouveau numéro de CRC Infos'].map((l, i) => `<label class="row" style="margin-bottom:10px"><input type="checkbox" checked style="accent-color:var(--red)" data-pref="${i}"> ${l}</label>`).join('')}
      </div>
      <div class="card card-pad"><h3 style="margin-bottom:8px">Données de démonstration</h3><p class="muted small" style="margin:0 0 12px">Vos actions (messages, tâches, votes…) sont enregistrées uniquement dans ce navigateur.</p><button class="btn" id="reset"><i class="fa-solid fa-rotate-left"></i> Réinitialiser la démo</button></div>
    </div></div>`;
  VIEWS.parametres.after = () => {
    $('#sSave').onclick = () => { S.me.nom = $('#sN').value.trim() || S.me.nom; S.me.prenom = S.me.nom.split(' ').slice(-1)[0]; S.me.poste = $('#sP').value.trim(); S.me.service = $('#sS').value; save(); toast('Profil enregistré.'); render(); };
    $$('[data-pref]').forEach(c => c.onchange = () => toast('Préférence enregistrée.'));
    $('#reset').onclick = () => { localStorage.removeItem(KEY); load(); toast('Démo réinitialisée.'); render(); };
  };

  /* About */
  VIEWS.apropos = () => {
    const cr = window.CRC_CREDITS || {};
    return `<div class="grid g-main">
    <div class="card card-pad" style="font-size:15px">
      <span class="kicker">Projet de communication interne</span>
      <h2 style="font-family:var(--serif);font-size:24px;margin-bottom:12px">Améliorer la circulation de l’information au sein des services centraux de la Croix-Rouge camerounaise</h2>
      <p><b>Constat.</b> L’information circule surtout de manière informelle (bouche-à-oreille, groupes WhatsApp, courriers papier). Elle arrive tard, de façon incomplète, ou n’arrive pas à toutes les directions. Les documents existent en plusieurs versions et le suivi des décisions est difficile.</p>
      <p><b>Objectif général.</b> Mettre en place un dispositif de communication interne qui permette à chaque agent des services centraux de recevoir la bonne information, au bon moment, par le bon canal.</p>
      <p><b>Objectifs spécifiques.</b></p>
      <ul>
        <li>Centraliser l’information officielle (notes de service, communiqués) avec accusé de lecture ;</li>
        <li>Faciliter les échanges horizontaux entre directions (forum, messagerie) ;</li>
        <li>Rendre les documents de référence accessibles dans leur version à jour ;</li>
        <li>Suivre le courrier interne, les tâches et les décisions de réunion ;</li>
        <li>Donner la parole aux agents (boîte à idées, sondages) ;</li>
        <li>Publier un bulletin interne mensuel : <a href="#/bulletin">CRC Infos</a>.</li>
      </ul>
      <p><b>Indicateurs de suivi.</b> Taux de lecture des notes importantes, délai moyen de traitement du courrier, nombre de contributions au bulletin, satisfaction des agents (enquête semestrielle).</p>
      <p class="small muted">Prototype — plateforme de démonstration, ne constitue pas un service officiel de la Croix-Rouge camerounaise.</p>
    </div>
    <div class="card"><div class="card-head"><h3>Crédits photos</h3></div><ul class="list">${Object.entries(cr).map(([f, c]) => `<li class="small"><b>${esc(c.title)}</b><br>${esc(c.author)} · <a href="${esc(c.licenseUrl || c.page)}" target="_blank" rel="noopener">${esc(c.license)}</a> · <a href="${esc(c.page)}" target="_blank" rel="noopener">Wikimedia Commons</a></li>`).join('') || '<li class="muted small">Crédits indisponibles.</li>'}</ul></div>
    </div>`;
  };

  /* Credits (loaded once) */
  fetch('assets/img/credits.json').then(r => r.json()).then(j => { window.CRC_CREDITS = j; if (route().name === 'apropos') render(); }).catch(() => {});

  render();
})();
