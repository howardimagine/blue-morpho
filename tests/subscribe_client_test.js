// 訂閱表單測試:node tests/subscribe_client_test.js
// 全部用假的 fetch 與假的 DOM,不連任何實際端點、不送出任何訂閱。
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const FAIL = '訂閱沒有完成，請稍後再試';

// 從頁面原始碼切出實際上線的處理函式(到下一個頂層宣告為止)
function cut(src, start, end) {
  const a = src.indexOf(start);
  const b = src.indexOf(end, a);
  assert(a >= 0 && b > a, 'cannot locate ' + start);
  return src.slice(a, b);
}
const indexHandler = cut(read('index.html'), 'async function handleSubscribe', 'function openSuccessModal');
const asideHandler = cut(read('stock.html'), 'async function handleSubAside', '</script>');

const CASES = {
  success:        async () => ({ ok: true,  status: 200, json: async () => ({ ok: true, message: '訂閱成功' }) }),
  non2xx:         async () => ({ ok: false, status: 500, json: async () => ({ error: 'boom' }) }),
  invalid422:     async () => ({ ok: false, status: 422, json: async () => ({ error: 'Invalid email' }) }),
  networkError:   async () => { throw new TypeError('Failed to fetch'); },
  bodySaysFailed: async () => ({ ok: true,  status: 200, json: async () => ({ ok: false, error: 'nope' }) }),
  bodyNotJson:    async () => ({ ok: true,  status: 200, json: async () => { throw new SyntaxError('Unexpected token <'); } }),
};

function makePage(fetchImpl) {
  const el = text => ({ style: { display: 'none' }, textContent: text, disabled: false, value: '' });
  const els = { 'hero-form-error': el('x'), 'aside-form-error': el('x') };
  const btn = el('立即訂閱');
  const inputs = { email: { value: ' a@example.com ' }, nickname: { value: 'Tester' } };
  const state = { calls: [], reset: 0, modal: null, btn, els };
  const form = {
    reset: () => { state.reset++; },
    querySelector: sel => sel.includes('button') ? btn : sel.includes('nickname') ? inputs.nickname : inputs.email,
  };
  const ctx = {
    fetch: (url, opts) => { state.calls.push([url, opts]); return fetchImpl(); },
    document: { getElementById: id => els[id] || null },
    openSuccessModal: name => { state.modal = name; },
  };
  vm.createContext(ctx);
  vm.runInContext(read('subscribe-client.js') + '\n' + indexHandler + '\n' + asideHandler, ctx);
  state.event = { preventDefault() {}, target: form };
  state.ctx = ctx;
  return state;
}

(async () => {
  let n = 0;
  for (const [name, impl] of Object.entries(CASES)) {
    const wantOk = name === 'success';

    // 首頁(hero 與 main 表單共用 handleSubscribe)
    let p = makePage(impl);
    await p.ctx.handleSubscribe(p.event, 'hero-form');
    assert.strictEqual(p.calls.length, 1, name + ': exactly one request');
    assert.strictEqual(p.calls[0][0], '/subscribe');
    assert.deepStrictEqual(JSON.parse(p.calls[0][1].body), { email: 'a@example.com', nickname: 'Tester' });
    assert.strictEqual(p.modal, wantOk ? 'Tester' : null, name + ': index success modal');
    assert.strictEqual(p.reset, wantOk ? 1 : 0, name + ': index form reset');
    assert.strictEqual(p.els['hero-form-error'].style.display, wantOk ? 'none' : 'block', name + ': index error shown');
    if (!wantOk) assert.strictEqual(p.els['hero-form-error'].textContent, FAIL);
    assert.strictEqual(p.btn.disabled, false);
    assert.strictEqual(p.btn.textContent, '立即訂閱');

    // 個股頁側欄
    p = makePage(impl);
    await p.ctx.handleSubAside(p.event);
    assert.strictEqual(p.calls.length, 1);
    assert.strictEqual(p.btn.textContent, wantOk ? '✓ 已加入名單' : '立即訂閱', name + ': aside button text');
    assert.strictEqual(p.reset, wantOk ? 1 : 0, name + ': aside form reset');
    assert.strictEqual(p.els['aside-form-error'].style.display, wantOk ? 'none' : 'block', name + ': aside error shown');
    if (!wantOk) {
      assert.strictEqual(p.els['aside-form-error'].textContent, FAIL);
      assert.strictEqual(p.btn.disabled, false, name + ': aside can retry');
    }
    console.log('ok  ' + name);
    n++;
  }

  // 靜態文案:失敗訊息逐字,舊文案與「遇錯當成功」的寫法不得殘留
  for (const f of ['index.html', 'stock.html', 'subscribe-client.js']) {
    const s = read(f);
    assert(!s.includes('送出失敗'), f + ': old failure copy remains');
    assert(!/catch\s*\{[^}]*ok\s*=\s*true/.test(s), f + ': error treated as success');
  }
  assert.strictEqual((read('index.html').match(/class="form-error"[^>]*>([^<]*)</g) || []).length, 2);
  for (const m of (read('index.html') + read('stock.html')).matchAll(/class="form-error"[^>]*>([^<]*)</g)) {
    assert.strictEqual(m[1], FAIL);
  }
  console.log('all passed: ' + n + ' cases x 2 pages');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
