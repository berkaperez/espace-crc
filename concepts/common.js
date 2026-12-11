/* Helpers shared by the three design concepts (content comes from ../js/data.js) */
(function () {
  const C = window.CRC_DATA;
  const all = [...C.services, ...C.unites];
  const H = {
    C,
    me: { nom: 'NKE LESSOUGA Armalle', prenom: 'Armalle', poste: 'Stagiaire en communication', photo: '../assets/img/profil-armalle.jpg' },
    P: id => C.people.find(p => p.id === id) || { nom: '—', poste: '' },
    sig: id => { const s = all.find(x => x.id === id) || {}; return s.sigle || s.nom || ''; },
    svc: id => { const s = all.find(x => x.id === id) || {}; return s.nom || ''; },
    d: (iso, o) => new Date(iso).toLocaleDateString('fr-FR', o),
    t: iso => { const d = new Date(iso); return d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0'); },
    ini: n => n.replace(/^Dr /, '').split(/[\s-]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase(),
    esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
    today: (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; })(),
  };
  H.upcoming = n => C.events.filter(e => new Date(e.date) >= H.today).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, n);
  H.unread = () => C.news.filter(x => !x.lu);
  H.ago = iso => { const m = Math.round((Date.now() - new Date(iso)) / 60000); if (m < 60) return 'il y a ' + Math.max(1, m) + ' min'; const h = Math.round(m / 60); if (h < 24) return 'il y a ' + h + ' h'; const j = Math.round(h / 24); return 'il y a ' + j + ' j'; };
  H.pollTotal = C.poll.options.reduce((a, o) => a + o.votes, 0);
  window.H = H;
})();
