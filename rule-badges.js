/* 規則驗證徽章(B11,2026-12-09)。資料:/rule_validation.json(stock-radar/config/rule_validation.json 的副本)。
   用法:<div data-rule-badges="six_factor,macro_regime"></div> 對外頁,只掛「未驗證」徽章加一句說明;
        <div data-rule-badges="all"></div> 副駕,列出全部規則的狀態。
   符號加文字、淡背景加細框;不放任何績效數字。資料抓不到就什麼都不顯示。 */
(function () {
  var TONE = { validated: 'positive', partial: 'warning', unvalidated: 'negative' }; // 其餘用中性框
  var css = '.rv{margin:16px 0;font-family:var(--font-text);font-size:.8rem;line-height:1.6;color:var(--text-secondary)}'
    + '.rv-b{display:inline-block;margin:2px 8px 2px 0;padding:2px 8px;border:1px solid var(--border);border-radius:4px;background:var(--bg-card);color:var(--text-primary);font-family:var(--font-mono);font-size:.72rem;white-space:nowrap}'
    + ['positive', 'warning', 'negative'].map(function (t) {
      return '.rv-' + t + '{background:var(--' + t + '-dim);border-color:color-mix(in srgb,var(--' + t + ') 45%,transparent)}';
    }).join('')
    + '.rv-t{margin:0 0 8px;font-family:var(--font-mono);font-size:.7rem;letter-spacing:.14em;color:var(--text-secondary)}'
    + '.rv-r{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;padding:8px 0;border-top:1px solid var(--border)}'
    + '.rv-n{color:var(--text-primary);min-width:11em}';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function badge(d, status, extra) {
    var s = d.statuses[status];
    return el('span', 'rv-b' + (TONE[status] ? ' rv-' + TONE[status] : ''), s.symbol + ' ' + s.label + (extra ? ' · ' + extra : ''));
  }
  var hosts = document.querySelectorAll('[data-rule-badges]');
  if (!hosts.length) return;
  fetch('/rule_validation.json').then(function (r) { return r.json(); }).then(function (d) {
    document.head.appendChild(el('style', '', css));
    var all = d.rules.concat(d.extras || []);
    hosts.forEach(function (h) {
      h.classList.add('rv');
      if (h.dataset.ruleBadges === 'all') {
        h.appendChild(el('p', 'rv-t', '規則驗證狀態 · ' + d.as_of));
        all.forEach(function (r) {
          var row = el('div', 'rv-r');
          row.appendChild(badge(d, r.status));
          row.appendChild(el('span', 'rv-n', r.name));
          row.appendChild(el('span', '', r.note + (r.public ? '(對外頁有用到)' : '')));
          h.appendChild(row);
        });
        return;
      }
      var ids = h.dataset.ruleBadges.split(',');
      var rules = all.filter(function (r) { return r.public_badge && ids.indexOf(r.id) >= 0; });
      rules.forEach(function (r) { h.appendChild(badge(d, r.public_badge, r.name)); });
      if (rules.length) h.appendChild(el('span', '', rules.length > 1 ? d.public_note.replace('此規則', '這些規則') : d.public_note));
    });
  }).catch(function () {});
})();
