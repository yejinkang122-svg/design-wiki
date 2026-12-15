/* Browser-local reading library. No account, tracking, or server storage. */
(() => {
  'use strict';
  const KEY = 'design-wiki-reading-v1';
  let shelf = {};
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (saved && !Array.isArray(saved) && typeof saved === 'object') shelf = saved;
  } catch {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(shelf)); } catch {} }
  const statusLabels = { reading:'읽는 중', review:'다시 볼 기록', read:'읽음' };
  const safeUrl = input => {
    const url = new URL(input, location.href);
    if (url.origin !== location.origin || !['http:','https:','file:'].includes(url.protocol)) return null;
    return url.href;
  };
  function node(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function anchor(text, url) {
    const href = safeUrl(url);
    if (!href) return null;
    const el = node('a', text);el.href = href;return el;
  }
  function mark(record) {
    const url = safeUrl(record.url);
    if (!url) return '';
    const old = shelf[record.id];
    shelf[record.id] = {title:record.title, type:record.type, url, status:old?.status || '', seen:Date.now()};
    save();
    return shelf[record.id].status;
  }
  function mountRecord(container, record) {
    if (!container) return;
    const current = mark(record);
    container.replaceChildren();
    container.classList.add('study-panel');
    const heading = node('h2','학습 상태');
    container.append(heading);
    const label = node('label','이 기록의 상태 ');
    const select = node('select');
    for (const [value, title] of Object.entries({'':'미지정', ...statusLabels})) {
      const option = node('option',title);option.value=value;select.append(option);
    }
    select.value=current;
    select.addEventListener('change', () => {
      if (!shelf[record.id]) return;
      shelf[record.id].status=select.value;save();
    });
    label.append(select);
    const permalink = anchor('이 기록의 고유 링크',record.url);
    const controls = node('div','','study-controls');
    controls.append(label);
    if (permalink) controls.append(permalink);
    container.append(controls);
    const related = record.related || [];
    if (!related.length) return;
    container.append(node('h2','관련 기록'));
    const list=node('ul','','study-links');
    for (const item of related) {
      const link=anchor(item.title,item.url);
      if (!link) continue;
      const row=node('li');row.append(link,node('small',item.reason));list.append(row);
    }
    container.append(list);
  }
  window.ArchiveStudy = { mark, mountRecord };
})();
