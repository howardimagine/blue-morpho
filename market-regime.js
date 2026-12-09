/* 大盤三態一行字(首頁、個股頁用;2026-12-10)。資料:/data/market_regime.json(stock-radar/scripts/market_regime.py 每日產生)。
   用法:<p data-market-regime></p>。只放純文字(符號加文字,不靠顏色、不加 CSS)。
   讀不到、unknown、過期一律顯示「未知」加原因,不猜、不丟錯。
   文字與 radar/index.html 的 regimeText() 相同(tests/market_regime_pages_test.js 會比對兩邊輸出)。 */
function marketRegimeText(g, now) {
  var SYM = { '偏多': '▲', '觀望': '◆', '偏空': '▼' };
  var age = g && g.as_of ? ((now || Date.now()) - Date.parse(g.as_of)) / 864e5 : NaN;
  var why = !g ? '讀不到 market_regime.json' : !SYM[g.state] ? (g.reason || '狀態未知')
    : !(age <= (g.stale_after_days || 5) + 1) ? '資料過期(資料日 ' + g.as_of + ')' : '';
  if (why) return '大盤三態 ？ 未知 — ' + why;
  var leg = function (m) { return m + ' ' + (((g.legs || {})[m] || {}).holding ? '持有' : '空手'); };
  return '大盤三態 ' + SYM[g.state] + ' ' + g.state + '(Ridewell:' + leg('QQQ') + '、' + leg('SPY') + ' · 資料日 ' + g.as_of + ')';
}
if (typeof module !== 'undefined') module.exports = marketRegimeText;
if (typeof document !== 'undefined') (function () {
  var hosts = document.querySelectorAll('[data-market-regime]');
  if (!hosts.length) return;
  fetch('/data/market_regime.json', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .catch(function () { return null; })
    .then(function (g) {
      var t = marketRegimeText(g && typeof g === 'object' ? g : null);
      hosts.forEach(function (h) { h.textContent = t; });
    });
})();
