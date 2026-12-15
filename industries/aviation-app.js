/* Aviation archive: collection views and permalink navigation. */
(function () {
  'use strict';
  const data = window.AVIATION_DATA;
  const labels = {history:'History',design:'Design',brands:'Brands'};
  const names = {history:'산업의 역사',design:'디자인 사례',brands:'브랜드 사례'};
  const descriptions = {
    history:'동력 비행이 시작된 때부터 오늘날까지, 비행기와 항공사, 공항이 어떻게 함께 바뀌었는지 살펴봐요.',
    design:'공항 표지판은 방향을 알려주고, 포스터는 아직 떠나지 않은 여행을 상상하게 해요. 한국 공항의 디자인도 살펴봐요.',
    brands:'항공사가 포스터와 서비스로 여행객에게 어떤 경험을 약속했는지 비교해요.'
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
  function shell(heading,active,recordTitle='') {
    const base='<a href="../index.html">홈</a><span>›</span><a href="../index.html?section=industries">산업의 역사와 디자인</a><span>›</span>';
    const category=labels[active]||({sources:'자료와 출처',search:'검색'}[active]||'');
    const trail=!category?'<strong>항공</strong>':`<a href="aviation.html" data-route>항공</a><span>›</span>${recordTitle?`<a href="${collectionUrl(active)}" data-route>${category}</a><span>›</span><strong>${esc(recordTitle)}</strong>`:`<strong>${category}</strong>`}`;
    return `<nav class="breadcrumb" aria-label="현재 위치">${base}${trail}</nav><h1 class="page-heading">${esc(heading)}</h1><nav class="page-tabs" aria-label="항공 산업 분야">${nav(active)}</nav>`;
  }
  function timelineFor(target,category) {
    if(!window.ArchiveTimeline)return;
    timeline=window.ArchiveTimeline.mount($(target),{
      items:data[category].map(item=>({...item,category,meta:[item.en,item.period].join(' · ')})),
      label:names[category],view,renderMedia:item=>ArchiveMedia.thumb(ArchiveMedia.entry(item.id)),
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

    $('recordPage').innerHTML=shell(record.title,record.category,record.title)+`<div class="record-back"><a data-route href="${collectionUrl(record.category)}">${names[record.category]} 목록으로</a></div><p class="record-sub">${esc(record.period)} · ${esc(record.en)} · ${names[record.category]}</p><div class="record-grid"><article class="record-text"><p class="record-intro">${esc(record.summary)}</p>${ArchiveMedia.figure(ArchiveMedia.entry(record.id))}${chapter('역사적 배경',record.history)}${chapter('사람과 경험',record.people)}${chapter('시각문화와 디자인',record.visual)}${chapter('기술과 매체',record.technology)}${chapter('디자인 해석',record.analysis)}<h2>자료와 원문</h2>${sources(record.sources)}<div id="studyRecord" data-study-record></div><nav class="record-nav" aria-label="이어지는 항공 기록">${prev?`<a data-route href="${recordUrl(prev.id)}">이전: ${esc(prev.title)}</a>`:''}${next?`<a data-route href="${recordUrl(next.id)}">다음: ${esc(next.title)}</a>`:''}</nav></article><aside class="record-info"><dl><dt>분류</dt><dd>${names[record.category]}</dd><dt>시기</dt><dd>${esc(record.period)}</dd><dt>핵심어</dt><dd>${record.tags.map(esc).join(' · ')}</dd></dl></aside></div>`;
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
      $('searchPage').innerHTML=shell('항공 검색 결과','search')+`<p class="lead">${esc(q)} · ${results.length}개 기록</p><div class="search-results">${results.map(item=>`<a class="search-row" data-route href="${recordUrl(item.id)}"><strong>${esc(item.title)}</strong><small>${names[item.category]} · ${esc(item.period)}</small><span>${esc(item.summary)}</span></a>`).join('')||'<p>일치하는 항공 기록이 없어요.</p>'}</div><p><a href="../index.html?section=styles&q=${encodeURIComponent(q)}">미술·디자인 기록에서 검색</a></p>`;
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
    $('overviewPage').innerHTML=shell('항공 산업의 역사와 디자인','overview')+unavailable+`<p class="lead">사람들은 언제부터 비행기를 타고 먼 곳에 다녔을까요? 비행기와 항공사, 공항 안내가 함께 바뀐 과정을 살펴봐요.</p><div class="hero-panel"><span class="hero-eyebrow">By Industry / Aviation</span><p>처음부터 누구나 비행기에 탈 수 있었던 건 아니에요. 비행기가 나른 우편, 공항에서 본 표지, 승객에게 건넨 안내문에도 여행의 역사가 남아 있어요.</p></div><div class="category-grid">${Object.keys(labels).map(key=>`<a class="category-card" href="${collectionUrl(key)}" data-route><b>${labels[key]}</b><small>${data[key].length}개 기록</small><span>${descriptions[key]}</span></a>`).join('')}</div><h2 class="section-heading">비교 읽기</h2>${caseLink()}<h2 class="section-heading">역사 미리보기</h2><p class="section-note">좌우로 밀어 시대를 옮겨 보세요. 위에서 아래로 읽고 싶으면 목록 보기를 고르세요.</p><div id="overviewTimeline"></div>`;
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
