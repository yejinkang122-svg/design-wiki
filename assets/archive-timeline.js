/*
 * Shared timeline for the archive landing and every industry collection.
 * Data shape: {id,start,date,title,period,meta,summary}; renderMedia(item) returns
 * trusted local HTML. Internal records open through onOpen(item), not hash links.
 */
(function () {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function mount(root, options) {
    if (!root) throw new Error('ArchiveTimeline: root is required');
    const records = [...options.items].sort((a, b) => a.start - b.start);
    const abort = new AbortController();
    const signal = abort.signal;
    const media = item => options.renderMedia ? options.renderMedia(item) : '';
    root.classList.add('archive-timeline');
    root.innerHTML = `<div class="timeline-toolbar"><div class="portal-view-toggle" role="group" aria-label="보기 방식"><button type="button" data-view="timeline" aria-pressed="true">Timeline</button><button type="button" data-view="list" aria-pressed="false">List</button></div><div class="timeline-controls"><span>드래그 또는 좌우 스크롤 · 연도 간격 반영</span><button type="button" data-scroll="prev" aria-label="타임라인 왼쪽으로 이동">←</button><button type="button" data-scroll="next" aria-label="타임라인 오른쪽으로 이동">→</button></div></div><div class="timeline-viewport" tabindex="0" role="region" aria-label="${esc(options.label || '역사 타임라인')}, 좌우로 스크롤하거나 드래그하여 탐색"><div class="timeline-track"></div></div><div class="portal-list" role="region" aria-label="${esc(options.label || '역사 타임라인')} 목록" hidden></div>`;
    const viewport = root.querySelector('.timeline-viewport');
    const track = root.querySelector('.timeline-track');
    const list = root.querySelector('.portal-list');
    const controls = root.querySelector('.timeline-controls');
    const buttons = [...root.querySelectorAll('[data-view]')];
    let x = 110, previous = null;
    track.innerHTML = records.map((item, index) => {
      if (previous) {
        const difference = Math.max(0, item.start - previous.start);
        x += 90 + Math.min(270, difference * .35);
      }
      previous = item;
      return `<article class="timeline-item" style="left:${Math.round(x - 85)}px"><div class="timeline-node" aria-hidden="true"></div><button type="button" class="timeline-event" data-record="${index}" aria-label="${esc(item.title)} ${esc(item.period)} 상세 기록 보기"><span class="timeline-media" ${item.mediaAttribute || ''}>${media(item)}</span><span class="timeline-date">${esc(item.date)}</span><span class="timeline-title">${esc(item.title)}</span><span class="timeline-period">${esc(item.period)}</span></button></article>`;
    }).join('');
    track.style.width = `${Math.ceil(x + 115)}px`;
    list.innerHTML = records.map((item, index) => `<button type="button" class="portal-list-row" data-record="${index}" aria-label="${esc(item.title)} ${esc(item.period)} 상세 기록 보기"><span class="portal-list-date">${esc(item.date)}</span><span class="portal-list-media" ${item.listMediaAttribute || ''}>${media(item)}</span><span class="portal-list-copy"><span class="portal-list-title">${esc(item.title)}</span><span class="portal-list-meta">${esc(item.meta || item.period)}</span><span class="portal-list-summary">${esc(item.summary)}</span></span></button>`).join('');

    function updateNav() {
      root.querySelector('[data-scroll="prev"]').disabled = viewport.scrollLeft < 3;
      root.querySelector('[data-scroll="next"]').disabled = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 3;
    }
    function setView(view) {
      const timeline = view !== 'list';
      viewport.hidden = !timeline;
      controls.hidden = !timeline;
      list.hidden = timeline;
      buttons.forEach(button => {
        const active = button.dataset.view === (timeline ? 'timeline' : 'list');
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      if (timeline) updateNav();
      options.onViewChange?.(timeline ? 'timeline' : 'list');
    }
    root.addEventListener('click', event => {
      const record = event.target.closest('[data-record]');
      if (record) options.onOpen?.(records[Number(record.dataset.record)]);
      const view = event.target.closest('[data-view]');
      if (view) setView(view.dataset.view);
      const scroll = event.target.closest('[data-scroll]');
      if (scroll) viewport.scrollBy({left:(scroll.dataset.scroll === 'prev' ? -1 : 1) * Math.max(300, viewport.clientWidth * .8), behavior:'smooth'});
    }, {signal});
    viewport.addEventListener('scroll', updateNav, {passive:true, signal});
    viewport.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        viewport.scrollBy({left:event.key === 'ArrowLeft' ? -150 : 150, behavior:'smooth'});
        event.preventDefault();
      }
    }, {signal});
    window.addEventListener('resize', updateNav, {signal});
    let active = false, moved = false, startX = 0, startScroll = 0, pointerId = null, suppressClick = false;
    viewport.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch' || event.button !== 0) return;
      active = true; moved = false; pointerId = event.pointerId;
      startX = event.clientX; startScroll = viewport.scrollLeft;
    }, {signal});
    viewport.addEventListener('pointermove', event => {
      if (!active || event.pointerId !== pointerId) return;
      const delta = event.clientX - startX;
      if (!moved && Math.abs(delta) > 6) {
        moved = true; viewport.classList.add('is-dragging');
        viewport.setPointerCapture?.(pointerId);
      }
      if (moved) { viewport.scrollLeft = startScroll - delta; event.preventDefault(); }
    }, {signal});
    function finish(event) {
      if (!active || event.pointerId !== pointerId) return;
      active = false; viewport.classList.remove('is-dragging');
      if (viewport.hasPointerCapture?.(pointerId)) viewport.releasePointerCapture(pointerId);
      if (moved) { suppressClick = true; setTimeout(() => { suppressClick = false; }, 0); }
      pointerId = null;
    }
    viewport.addEventListener('pointerup', finish, {signal});
    viewport.addEventListener('pointercancel', finish, {signal});
    viewport.addEventListener('pointerleave', () => {
      if (active && !moved) { active = false; pointerId = null; }
    }, {signal});
    viewport.addEventListener('click', event => {
      if (suppressClick) { event.preventDefault(); event.stopPropagation(); suppressClick = false; }
    }, {capture:true, signal});
    viewport.addEventListener('dragstart', event => event.preventDefault(), {signal});
    setView(options.view || 'timeline');
    return {setView, destroy() {abort.abort();root.replaceChildren();}};
  }
  window.ArchiveTimeline = {mount};
})();
