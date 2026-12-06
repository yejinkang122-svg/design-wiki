// Documentary image rendering. Original item, image license, and creator are distinct.
(() => {
  'use strict';
  const origin = new URL(document.currentScript?.src || document.querySelector('script[src$="archive-media.js"]')?.src || location.href);
  const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const map = window.ARCHIVE_IMAGES || {};
  const toUrl = value => {
    if(!value)return '';
    try {const url = new URL(value,origin);return ['https:','http:','file:'].includes(url.protocol)?url.href:'';} catch {return '';}
  };
  const entry = name => map[name];
  const blank = text => `<span class="archive-media-empty">${esc(text)}</span>`;
  function thumb(item,{kind='photo',label=true}={}) {
    const img=toUrl(item?.image);
    if(!img)return blank(item?.source?'원본 자료 링크 제공':'이미지 자료 없음');
    return `<img class="archive-media-img archive-media-${esc(item.kind||kind)}" src="${esc(img)}" alt="${esc(item.alt||item.caption)}" loading="lazy" decoding="async" data-archive-image${item.fallback?` data-alt-src="${esc(toUrl(item.fallback))}"`:''}>${label?`<span class="archive-media-state" hidden>이미지를 불러오지 못했어요</span>`:''}`;
  }
  function credit(item) {
    if(!item)return '';
    const page=toUrl(item.source),terms=toUrl(item.licenseUrl);
    const lic=item.license ? (terms?`<a href="${esc(terms)}">${esc(item.license)}</a>`:esc(item.license)):'';
    const mark=item.kind==='logo'?'상표는 식별 목적으로 표시':'';
    const resize=item.image?.startsWith('media/')?'웹 표시용 크기 조정':'';
    return `<small class="archive-media-credit">${[item.creator?esc(item.creator):'',lic,mark,resize,page?`<a href="${esc(page)}">원본·출처</a>`:''].filter(Boolean).join(' · ')}</small>`;
  }
  function figure(item) {
    if(!item)return '';
    const page=toUrl(item.source);
    if(!item.image)return page?`<p class="archive-media-source"><strong>이미지 원본:</strong> <a href="${esc(page)}">${esc(item.caption)}</a> · 사이트 안에는 재게시하지 않았어요.</p>`:'';
    const image=thumb(item);
    return `<figure class="archive-media-figure"><button type="button" class="archive-media-frame archive-media-trigger" data-archive-view aria-label="이미지 크게 보기: ${esc(item.caption)}">${image}<span class="archive-media-enlarge">크게 보기</span></button><figcaption>${esc(item.caption)}${credit(item)}</figcaption></figure>`;
  }
  let viewer=null, opener=null;
  function getViewer(){
    if(viewer)return viewer;
    viewer=document.createElement('dialog');viewer.className='archive-image-viewer';
    viewer.setAttribute('aria-labelledby','archive-viewer-heading');
    viewer.innerHTML='<div class="archive-viewer-bar"><h2 id="archive-viewer-heading">자료 이미지</h2><button type="button" autofocus>닫기</button></div><figure><img alt=""><figcaption></figcaption></figure>';
    viewer.querySelector('button').onclick=()=>viewer.close();
    viewer.addEventListener('click',ev=>{if(ev.target===viewer)viewer.close();});
    viewer.addEventListener('close',()=>{
      viewer.querySelector('img').removeAttribute('src');
      if(opener?.isConnected)opener.focus({preventScroll:true});
      opener=null;
    });
    document.body.append(viewer);return viewer;
  }
  document.addEventListener('click',ev=>{
    const button=ev.target?.closest?.('[data-archive-view]');
    const src=button?.querySelector('img[data-archive-image]:not([hidden])');
    if(!src||!src.complete||!src.naturalWidth)return;
    const d=getViewer();opener=button;
    const img=d.querySelector('img');img.src=src.currentSrc||src.src;img.alt=src.alt;
    const caption=button.closest('figure')?.querySelector('figcaption');
    d.querySelector('figcaption').replaceChildren(...(caption?[...caption.childNodes].map(n=>n.cloneNode(true)):[]));
    if(!d.open)d.showModal();
  });
  document.addEventListener('error',event=>{
    const el=event.target;
    if(!el?.matches?.('[data-archive-image]'))return;
    if(el.dataset.altSrc){
      const next=el.dataset.altSrc;delete el.dataset.altSrc;
      if(next!==el.src){el.src=next;return;}
    }
    el.hidden=true;
    let notice=el.parentElement.querySelector('.archive-media-state');
    if(!notice){notice=document.createElement('span');notice.className='archive-media-state';notice.textContent='이미지를 불러오지 못했어요';el.after(notice);}
    notice.hidden=false;
  },true);
  window.ArchiveMedia={entry,thumb,credit,figure};
})();
