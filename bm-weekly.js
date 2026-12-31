// theme.js 先更新主題，再用週報自己的頁面色同步瀏覽器工具列。
function syncWeeklyColor() {
  const page = getComputedStyle(document.documentElement).getPropertyValue('--surface-page');
  document.querySelector('meta[name="theme-color"]').content = page.trim();
}
document.addEventListener('DOMContentLoaded', syncWeeklyColor);
window.addEventListener('bm-theme', syncWeeklyColor);

// 僅在同源週報 iframe 標記排版角色。保留原始文章、連結與寄信用 HTML。
function styleWeeklyFrame(frame) {
  const doc = frame.contentDocument;
  const root = doc.documentElement;
  root.lang = 'zh-Hant-TW';
  root.classList.add('bm-redesign');
  root.dataset.page = 'weekly-frame';
  const syncTheme = () => {
    const { theme, mkt } = document.documentElement.dataset;
    root.dataset.theme = theme;
    if (mkt) root.dataset.mkt = mkt;
  };
  syncTheme();
  window.addEventListener('bm-theme', syncTheme);

  const resize = () => { frame.style.height = doc.body.scrollHeight + 'px'; };
  for (const file of ['bm-tokens.css', 'bm-weekly.css']) {
    const link = doc.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL(file, document.baseURI).href;
    link.onload = resize;
    doc.head.append(link);
  }

  // CSSOM 分開讀取前景、背景，避免把 border 色誤認成字色。
  const probe = doc.createElement('span');
  function rgb(hex) {
    probe.style.color = '#' + hex;
    return probe.style.color;
  }
  const tones = new Map();
  for (const [tone, colors] of Object.entries({
    muted: ['56697a', '7b8a99', '6b7a8d'],
    secondary: ['94a3b8', '8a9bb0', '9fb2c6', 'aebccd'],
    accent: ['00f3ff'], positive: ['00ff9d'],
    negative: ['ff3b6b', 'ff0055', 'ff8fa8', 'ff5d5d'],
    warning: ['ffd000', 'ffe9a8', 'fff3c4']
  })) {
    for (const color of colors) tones.set(rgb(color), tone);
  }
  // 封存信件的背景色僅用來辨識卡片語意。
  const featured = rgb('0a1612');
  const report = doc.body.firstElementChild;
  report.classList.add('report');
  report.firstElementChild.classList.add('masthead');
  for (const el of doc.body.querySelectorAll('[style]')) {
    const { color, backgroundColor: bg, fontSize } = el.style;
    const size = parseFloat(fontSize);
    const value = el.textContent.trim();
    if (color && color !== 'inherit') {
      let tone = tones.get(color) || 'primary';
      if (/^[+−-]?\d[\d.,]*%$/.test(value)) {
        if (tone === 'positive') tone = 'up';
        if (tone === 'negative') tone = 'down';
      }
      el.dataset.tone = tone;
    }
    if (bg && bg !== 'transparent' && el !== report) {
      if (bg === rgb('00f3ff')) el.classList.add('filled');
      else if (bg === rgb('02020a')) el.classList.add('inset');
      else {
        el.classList.add('panel');
        if (bg === featured) el.classList.add('featured');
      }
    }
    if (/^(GENERATED |\/\/ \d{4}-W|1M 相對)/.test(value)) el.classList.add('data-label');
    if (size < 12) el.classList.add('small');
    if (/^[\x20-\x7e ·\s]+$/.test(value) && value.length < 120) el.classList.add('latin');
    if (el.matches('p, div, li, h4') && !el.closest('.masthead')) {
      const direct = Array.from(el.childNodes).filter(n => n.nodeType === 3).map(n => n.data).join('').trim();
      if (direct.startsWith('▎')) {
        el.classList.add(el.style.borderBottomWidth ? 'section-title' : 'sub-title');
      } else if (direct.startsWith('// 本期主題')) {
        el.classList.add('topic');
      } else if (el.matches('h4')) {
        el.classList.add('sub-title');
      } else if (!el.matches('.data-label') && /[\u3400-\u9fff]/.test(direct) && (direct.length > 42 || size >= 13)) {
        el.classList.add('prose');
      }
    }
  }

  const walker = doc.createTreeWalker(report, NodeFilter.SHOW_TEXT);
  const prefixes = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const match = node.data.match(/^\s*(?:▎|\/\/)\s*/);
    if (match && !node.parentElement.closest('.masthead, .topic')) prefixes.push([node, match[0]]);
  }
  for (const [node, prefix] of prefixes) {
    const mark = doc.createElement('span');
    if (node.parentElement.matches('.section-title')) mark.className = 'section-prefix';
    else mark.hidden = true;
    mark.textContent = prefix;
    node.splitText(prefix.length);
    node.replaceWith(mark);
  }

  // 將分隔點與前一個字或英文單字綁在一起，保留原始文字。
  for (const title of report.querySelectorAll('.section-title')) {
    for (const node of Array.from(title.childNodes)) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const parts = node.data.split(/([A-Za-z0-9]+\s*·|\S\s*·)/u);
      if (parts.length === 1) continue;
      node.replaceWith(...parts.map((text, i) => {
        if (i % 2 === 0) return text;
        const group = doc.createElement('span');
        group.className = 'keep-dot';
        group.textContent = text;
        return group;
      }));
    }
  }

  for (const table of report.querySelectorAll('table:not([role="presentation"])')) {
    const labels = Array.from(table.rows[0]?.cells || [], cell => cell.firstElementChild?.textContent.trim() || cell.textContent.trim());
    if (labels.includes('LAST') && labels.includes('RSI 14')) {
      table.classList.add('metrics');
    } else if (!table.matches('.quick-stats')) {
      const scroll = doc.createElement('div');
      scroll.className = 'table-scroll';
      table.before(scroll);
      scroll.append(table);
      for (const cell of table.querySelectorAll('td')) {
        if (/^[+$−-]?[\d,.]+%?$/.test(cell.textContent.trim())) cell.classList.add('number');
      }
    }
  }

  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(doc.body);
  window.addEventListener('resize', resize);
  doc.fonts?.ready.then(resize);
  for (const img of doc.images) {
    if (!img.complete) img.addEventListener('load', resize, { once: true });
  }
}
