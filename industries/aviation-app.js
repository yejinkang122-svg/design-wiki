/* Aviation archive: collection views and permalink navigation. */
(function () {
  'use strict';
  const data = window.AVIATION_DATA;
  const labels = {history:'History',design:'Design',brands:'Brands'};
  const names = {history:'산업의 역사',design:'디자인 사례',brands:'브랜드 사례'};
  const descriptions = {
    history:'초기 비행부터 디지털 공항까지, 비행기·항공사·공항이 함께 변해온 흐름.',
    design:'여객을 안내하는 표지와 여행을 기억하게 하는 그래픽, 한국의 공항 문화.',
    brands:'인쇄물과 서비스가 항공 여행의 약속을 만드는 방식.'
  };
  const sections = ['overview','collection','record','sources','search'];
  const all = Object.keys(labels).flatMap(category => data[category].map(item => ({...item,category})));
  const byId = new Map(all.map(item => [item.id,item]));
  const compare = {title:'배처럼 팔린 비행기',url:'liners-to-clippers.html',reason:'큐나드 안내책자와 팬암 포스터로 장거리 여행의 약속을 비교해요.'};
  let timeline,view='timeline';
  const $ = id => document.getElementById(id);
  const esc = x => String(x ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fold = x => String(x ?? '').normalize('NFKC').toLocaleLowerCase();
  const recordUrl = id => '?record='+encodeURIComponent(id);
  const collectionUrl = cat => '?collection='+encodeURIComponent(cat);
  function go(href) {
    const url = new URL(href,location.href);
    if(url.href!==location.href){
      try { history.pushState(null,'',url); }
      catch { location.assign(url.href);return; }
    }
    render();
  }
  function show(page,focus) {
    sections.forEach(section => {$(section+'Page').hidden=section!==page;});
    window.scrollTo({top:0,left:0,behavior:'instant'});
    const h=$(page+'Page').querySelector('h1');
    if(h && focus){h.tabIndex=-1;h.focus({preventScroll:true});}
    document.title=(h?.textContent || 'Aviation')+' | Design Style Archive';
  }
  function nav(active) {
    return [['overview','개요','aviation.html'], ...Object.entries(labels).map(([key,title])=>[key,title,collectionUrl(key)]),['sources','Sources',collectionUrl('sources')]]
      .map(([key,title,url])=>`<a href="${url}" data-route class="${key===active?'active':''}"${key===active?' aria-current="page"':''}>${title}</a>`).join('');
  }
  function shell(heading,active) {
    return `<div class="breadcrumb"><a href="../index.html">아카이브</a><span>›</span><a href="aviation.html" data-route>Aviation</a></div><h1 class="page-heading">${esc(heading)}</h1><nav class="page-tabs" aria-label="항공 산업 분야">${nav(active)}</nav>`;
  }
  function graphic(item) {
    const path = item.category==='history' ? 'M14 62h92M31 61l16-7 28-25 7 2-14 22 23 2 8-6 4 2-6 9-35 3-20-2z' :
      item.category==='brands' ? 'M19 27h82v48H19zM25 66l25-24 15 11 15-13 15 16' : 'M20 26h80v48H20zM35 50h49m-16-12 14 12-14 12';
    return `<svg viewBox="0 0 120 94" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="120" height="94" fill="#f8f9fa"/><path d="${path}" stroke="#36c" stroke-width="2.3" fill="none" stroke-linejoin="round"/></svg>`;
  }
  function timelineFor(target,category) {
    if(!window.ArchiveTimeline)return;
    timeline=window.ArchiveTimeline.mount($(target),{
      items:data[category].map(item=>({...item,category,meta:[item.en,item.period].join(' · ')})),
      label:names[category],view,renderMedia:item=>graphic(item)+'<span class="media-label">개념 도해</span>',
      onOpen:item=>go(recordUrl(item.id)),onViewChange:mode=>{view=mode;}
    });
  }
  function sources(links) {
    return '<ul class="source-list">'+links.map(link=>`<li><a href="${esc(link.url)}">${esc(link.title)}</a></li>`).join('')+'</ul>';
  }
  function chapter(title,copy) {return copy?`<h2>${title}</h2><p>${esc(copy)}</p>`:'';}
  function caseLink() {return `<a class="case-link" href="${compare.url}"><b>비교 읽기 · ${compare.title}</b><span>${compare.reason}</span></a>`;}
  function showRecord(record,focus) {
    const nearest=all.filter(x=>x.category===record.category), idx=nearest.findIndex(x=>x.id===record.id);
    const prev=nearest[idx-1],next=nearest[idx+1];
    const related=[...(record.related??[])];
    if(record.id==='pan-am' || record.id==='flying-boats')related.push(compare);
    if(!related.length){
      const pair=next??prev;
      if(pair)related.push({title:pair.title,url:recordUrl(pair.id),reason:'이 항공 컬렉션에서 이어서 읽을 기록이에요.'});
    }
    const article=record.asset;
    $('recordPage').innerHTML=shell(record.title,record.category)+`<div class="record-back"><a data-route href="${collectionUrl(record.category)}">${names[record.category]} 목록으로</a></div><p class="record-sub">${esc(record.period)} · ${esc(record.en)} · ${names[record.category]}</p><div class="record-grid"><article class="record-text"><p class="record-intro">${esc(record.summary)}</p>${article?`<figure class="record-asset"><a href="${esc(article.url)}"><img src="${esc(article.image)}" alt="${esc(article.alt)}" loading="lazy"></a><figcaption>${esc(article.caption)}</figcaption></figure>`:''}${chapter('역사적 배경',record.history)}${chapter('사람과 경험',record.people)}${chapter('시각문화와 디자인',record.visual)}${chapter('기술과 매체',record.technology)}${chapter('디자인 해석',record.analysis)}<h2>자료와 원문</h2>${sources(record.sources)}<div id="studyRecord" data-study-record></div><nav class="record-nav" aria-label="이어지는 항공 기록">${prev?`<a data-route href="${recordUrl(prev.id)}">이전: ${esc(prev.title)}</a>`:''}${next?`<a data-route href="${recordUrl(next.id)}">다음: ${esc(next.title)}</a>`:''}</nav></article><aside class="record-info"><figure>${graphic(record)}</figure><figcaption>항공 개념 도해 · 실제 유물이나 로고 아님</figcaption><dl><dt>분류</dt><dd>${names[record.category]}</dd><dt>시기</dt><dd>${esc(record.period)}</dd><dt>핵심어</dt><dd>${record.tags.map(esc).join(' · ')}</dd></dl></aside></div>`;
    const meta={id:record.id,title:record.title,url:location.pathname+recordUrl(record.id),type:'항공 · '+names[record.category],related};
    if(window.ArchiveStudy?.mountRecord)window.ArchiveStudy.mountRecord($('studyRecord'),meta);
    else $('studyRecord').innerHTML='<h2>관련 기록</h2><ul>'+related.map(item=>`<li><a href="${esc(item.url)}">${esc(item.title)}</a>: ${esc(item.reason)}</li>`).join('')+'</ul>';
    show('record',focus);
  }
  function render(focus=true) {
    timeline?.destroy();timeline=null;
    const params=new URLSearchParams(location.search),id=params.get('record'),category=params.get('collection'),q=params.get('q');
    const record=byId.get(id),active=record?.category || category || 'overview';
    $('tocList').innerHTML=nav(active);
    $('tocRecords').innerHTML=labels[active]?all.filter(x=>x.category===active).map(x=>`<a data-route href="${recordUrl(x.id)}"${x.id===id?' aria-current="page"':''}>${esc(x.title)}</a>`).join(''):'';
    $('aviation-count').textContent=all.length;
    if(record){showRecord(record,focus);return;}
    if(q!=null){
      $('searchInput').value=q;
      const terms=fold(q).trim().split(/\s+/).filter(Boolean);
      const results=all.filter(item=>terms.every(t=>fold([item.title,item.en,item.summary,item.history,item.people,item.visual,item.technology,item.analysis,...item.tags].join(' ')).includes(t)));
      $('searchPage').innerHTML=shell('항공 검색 결과')+`<p class="lead">${esc(q)} · ${results.length}개 기록</p><div class="search-results">${results.map(item=>`<a class="search-row" data-route href="${recordUrl(item.id)}"><strong>${esc(item.title)}</strong><small>${names[item.category]} · ${esc(item.period)}</small><span>${esc(item.summary)}</span></a>`).join('')||'<p>일치하는 항공 기록이 없어요.</p>'}</div><p><a href="../index.html?q=${encodeURIComponent(q)}">전체 아카이브에서 검색</a></p>`;
      show('search',focus);return;
    }
    if(category==='sources'){
      $('sourcesPage').innerHTML=shell('자료와 출처','sources')+'<p class="lead">공식 소장 기록과 기관 자료를 모았어요. 이미지 이용 조건은 개별 소장 기록을 확인하세요.</p>'+sources([...new Map(all.flatMap(x=>x.sources).map(x=>[x.url,x])).values()]);
      show('sources',focus);return;
    }
    if(labels[category]){
      $('collectionPage').innerHTML=shell(names[category],category)+`<p class="lead">${descriptions[category]}</p><div id="collectionTimeline"></div>`+caseLink();
      show('collection',focus);timelineFor('collectionTimeline',category);return;
    }
    const unavailable=id || category ? '<p class="notice">이 주소의 기록을 찾지 못했어요. 아래 목록에서 찾아보세요.</p>' : '';
    $('overviewPage').innerHTML=shell('항공 산업의 역사와 디자인','overview')+unavailable+`<p class="lead">비행기에서 공항까지, 사람들이 하늘을 오가는 방식과 그 경험을 설계해 온 역사를 살펴봅니다.</p><div class="hero-panel"><span class="hero-eyebrow">By Industry / Aviation</span><p>누가 비행할 수 있었고, 그들은 무엇을 기대했을까요? 항공기뿐 아니라 우편, 서비스, 안내 표지, 광고도 함께 읽습니다.</p></div><div class="category-grid">${Object.keys(labels).map(key=>`<a class="category-card" href="${collectionUrl(key)}" data-route><b>${labels[key]}</b><small>${data[key].length}개 기록</small><span>${descriptions[key]}</span></a>`).join('')}</div>${caseLink()}<h2 class="section-heading">History timeline</h2><p class="section-note">가로 타임라인 또는 세로 목록으로 살펴보세요.</p><div id="overviewTimeline"></div>`;
    show('overview',focus);timelineFor('overviewTimeline','history');
  }
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[data-route]');
    if(link && !event.defaultPrevented && event.button===0 && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && location.protocol!=='file:'){event.preventDefault();go(link.href);}
  });
  $('searchForm').addEventListener('submit',event=>{event.preventDefault();const q=$('searchInput').value.trim();if(q)go('?q='+encodeURIComponent(q));});
  window.addEventListener('popstate',()=>render());
  render(false);
})();
