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
  function mountHome(container) {
    if (!container) return;
    container.replaceChildren();
    const list = Object.values(shelf).filter(x=>x && x.url && x.title).sort((a,b)=>b.seen-a.seen);
    const sections = [[ '최근 본 기록', list ], [ statusLabels.reading, list.filter(x=>x.status==='reading') ], [ statusLabels.review,list.filter(x=>x.status==='review') ]];
    for (const [heading, records] of sections) {
      const column=node('section','','study-shelf-column');column.append(node('h3',heading));
      const ul=node('ul','','study-links');
      for (const item of records.slice(0,5)) {
        const link=anchor(item.title,item.url);
        if (!link) continue;
        const li=node('li');li.append(link,node('small',item.type));ul.append(li);
      }
      column.append(ul.children.length?ul:node('p','아직 기록이 없어요.'));
      container.append(column);
    }
  }
  function mountSearch(form, target, getRecords) {
    if (!form || !target) return;
    const input = form.querySelector('input');
    const render = () => {
      const query = input.value.trim();
      target.hidden = !query;
      target.replaceChildren();
      if (!query) return;
      const terms = query.toLocaleLowerCase().split(/\s+/u);
      const score = item => {
        const title = item.title.toLocaleLowerCase();
        const corpus = [title, item.en, item.type, item.summary, item.keywords].join(' ').toLocaleLowerCase();
        return terms.every(t=>corpus.includes(t)) ? 1 + terms.filter(t=>title.includes(t)).length : 0;
      };
      const matches = getRecords().map(r=>[r,score(r)]).filter(([,n])=>n).sort((a,b)=>b[1]-a[1]);
      target.append(node('h3',`검색 결과 ${matches.length}개`));
      if (!matches.length) { target.append(node('p','일치하는 기록이 없어요. 검색어를 바꿔 보세요.'));return; }
      const list=node('ul','','study-links');
      for (const [item] of matches.slice(0,25)) {
        const link=anchor(item.title,item.url); if (!link) continue;
        const li=node('li');li.append(link,node('small',item.type));list.append(li);
      }
      target.append(list);
      if (matches.length>25) target.append(node('p','관련도 순 상위 25개예요. 검색어를 추가하면 범위를 좁힐 수 있어요.'));
    };
    form.addEventListener('submit', e=>{e.preventDefault();render();});
    input.addEventListener('input',render);
  }
  window.ArchiveStudy = { mark, mountRecord, mountHome, mountSearch };
})();
