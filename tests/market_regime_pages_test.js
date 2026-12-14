// 首頁、個股頁、台股頁讀同一份大盤三態檔，文字一致；缺檔、unknown、過期、壞資料都不丟錯。只用假資料。
// 跑：node tests/market_regime_pages_test.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const text = require('../market-regime.js');

// 台股頁的 regimeText()（HTML 版）拿來對照：去掉標籤後應與共用版逐字相同
const radar = read('radar/index.html');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const regimeText = new Function('esc', radar.match(/function regimeText\(g, now = Date\.now\(\)\) \{[\s\S]*?\n  \}/)[0] + '; return regimeText;')(esc);
const strip = h => h.replace(/<[^>]+>/g, '');

const NOW = Date.parse('2026-01-09T12:00:00Z');
const g = (state, q, s, extra = {}) => ({ state, as_of: '2026-01-08', stale_after_days: 5, reason: null,
  legs: { QQQ: { holding: q }, SPY: { holding: s } }, ...extra });
const cases = [
  g('偏多', true, true), g('觀望', true, false), g('觀望', false, true), g('偏空', false, false),   // 四種腿組合
  null,                                                         // 缺檔
  g('unknown', true, null, { reason: '腿狀態缺漏：SPY' }),       // 產生器判 unknown
  g('偏多', true, true, { as_of: '2025-12-20' }),                // 過期
  g('偏多', true, true, { as_of: null }), { state: '亂寫', as_of: '2026-01-08' }, {},              // 壞資料
];
for (const c of cases) assert.strictEqual(text(c, NOW), strip(regimeText(c, NOW)), JSON.stringify(c));

// 規則：兩腿＝偏多、一腿＝觀望、無腿＝偏空；其餘一律「未知」加原因
assert(text(cases[0], NOW).includes('▲ 偏多') && text(cases[1], NOW).includes('◆ 觀望') && text(cases[3], NOW).includes('▼ 偏空'));
assert.strictEqual(text(null, NOW), '大盤三態 ？ 未知 — 讀不到 market_regime.json');
for (const c of cases.slice(4)) assert(text(c, NOW).includes('未知') && !/[▲◆▼]/.test(text(c, NOW)), JSON.stringify(c));
assert(text(cases[6], NOW).includes('資料過期(資料日 2025-12-20)'));

// 三頁都讀 /data/market_regime.json；首頁、個股頁掛共用腳本與一個容器；台股腿註記只在台股頁
for (const f of ['index.html', 'stock.html']) {
  const h = read(f);
  assert(h.includes('<script src="/market-regime.js') && (h.match(/data-market-regime/g) || []).length === 1, f);
  assert(!h.includes('台股腿'), f);
  // 2026-12-12 Howard:沒驗證過的總經標籤不對外,大盤判讀只留 Ridewell 三態這一個
  assert(!h.includes('regimeBadge') && !h.includes('data-rule-badges'), f + ' 不該再有總經標籤或未驗證徽章');
}
assert(read('market-regime.js').includes("'/data/market_regime.json'") && radar.includes("fetch('/data/market_regime.json'"));
assert(radar.includes('台股腿為固定 1 倍抱 0050、不做擇時'));
assert(!read('market-regime.js').includes('innerHTML'), '只寫純文字');
console.log('market_regime_pages_test OK');
