// 台股頁大盤三態文字自檢：從 radar/index.html 取出 regimeText() 直接跑。只用假資料。
// 跑：node tests/radar_regime_text_test.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'radar', 'index.html'), 'utf8');
const src = html.match(/function regimeText\(g, now = Date\.now\(\)\) \{[\s\S]*?\n  \}/);
assert(src, '找不到 regimeText');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const regimeText = new Function('esc', src[0] + '; return regimeText;')(esc);

const NOW = Date.parse('2026-01-09T12:00:00Z');
const g = (state, q, s, extra = {}) => ({ state, as_of: '2026-01-08', stale_after_days: 5, reason: null,
  legs: { QQQ: { holding: q }, SPY: { holding: s } }, ...extra });

// 四種腿組合：符號 + 文字 + 各腿持有／空手 + 資料日
for (const [state, q, s, sym] of [['偏多', true, true, '▲'], ['觀望', true, false, '◆'], ['觀望', false, true, '◆'], ['偏空', false, false, '▼']]) {
  const t = regimeText(g(state, q, s), NOW);
  assert(t.includes(`${sym} ${state}`) && t.includes('2026-01-08'), t);
  assert(t.includes(`QQQ ${q ? '持有' : '空手'}`) && t.includes(`SPY ${s ? '持有' : '空手'}`), t);
  assert(!t.includes('未知'), t);
}
// 缺檔、unknown、過期 → 未知 + 原因，不顯示三態
assert(regimeText(null, NOW).includes('未知') && regimeText(null, NOW).includes('讀不到'));
const u = regimeText(g('unknown', true, null, { reason: '腿狀態缺漏：SPY' }), NOW);
assert(u.includes('未知') && u.includes('腿狀態缺漏：SPY') && !u.includes('▲'), u);
const old = regimeText(g('偏多', true, true, { as_of: '2025-12-20' }), NOW);
assert(old.includes('未知') && old.includes('資料過期') && !old.includes('▲'), old);
assert(regimeText(g('偏多', true, true, { as_of: null }), NOW).includes('未知'));
assert(regimeText({ state: '亂寫', as_of: '2026-01-08' }, NOW).includes('未知'));
// 原因字串要跳脫
assert(!regimeText(g('unknown', null, null, { reason: '<b>x</b>' }), NOW).includes('<b>x'));

// 文案：台股腿註記、閘門改名、規則依市場寫基準
assert(html.includes('台股腿為固定 1 倍抱 0050、不做擇時'));
assert(html.includes('SEPA 引擎閘門') && !html.includes('大盤擋') && !html.includes('大盤 盤整轉弱') && !html.includes('大盤轉弱不買'));
assert(html.includes("MKT === 'tw' ? '0050' : 'SPY'") && html.includes('<span class="bm">SPY</span> 20 日報酬'));
assert(!/border-left:\s*\d+px solid var\(--(warning|positive|negative|accent)/.test(html), '不用左側色條');
console.log('radar_regime_text_test OK');
