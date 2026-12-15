/* Maritime collection UI. Individual articles have query-string permalinks. */
(function () {
  'use strict';
  const DATA = window.MARITIME_DATA;
  const labels = {history:'History',design:'Design',brands:'Brands'};
  const names = {history:'산업의 역사',design:'디자인의 역사',brands:'브랜드 사례'};
  const descriptions = {
    history:'사람들이 배를 타고 바다를 건너기 시작한 때부터 오늘날까지, 선박과 항구가 어떻게 바뀌었는지 살펴봐요.',
    design:'항해 지도, 선사의 깃발, 여행 포스터, 디지털 운영 화면은 각각 어떤 정보를 전했을까요?',
    brands:'여객선, 해운사, 항만 운영사, 해양 소프트웨어 기업을 비교해요. 각 브랜드가 누구에게 무슨 일을 알렸는지 살펴봐요.'
  };
  const pages = ['overviewPage','collectionPage','recordPage','sourcesPage','searchPage'];
  const state = {page:'overview',category:'history',record:null,returnPage:'collection',returnScroll:0,view:'timeline'};
  let timeline = null;
  const $ = selector => document.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const allRecords = [...DATA.history,...DATA.design,...DATA.brands];
  const byId = new Map(allRecords.map(item => [item.id,item]));
  function media(record) { return ArchiveMedia.thumb(ArchiveMedia.entry(record.id)); }
  function breadcrumb(parts) {
    return `<nav class="breadcrumb" aria-label="현재 위치"><a href="../index.html">홈</a><span>›</span><a href="../index.html?section=industries">산업의 역사와 디자인</a>${parts.map(part => `<span>›</span>${part}`).join('')}</nav>`;
  }
  function tabs(active) {
    return `<div class="page-tabs" role="group" aria-label="해양 산업 분야"><button type="button" data-nav="overview" class="${active==='overview'?'active':''}" aria-pressed="${active==='overview'}">개요</button>${['history','design','brands'].map(category => `<button type="button" data-nav="${category}" class="${active===category?'active':''}" aria-pressed="${active===category}">${labels[category]}</button>`).join('')}<button type="button" data-nav="sources" class="${active==='sources'?'active':''}" aria-pressed="${active==='sources'}">Sources</button></div>`;
  }
  function renderToc() {
    const active = state.page === 'collection' || state.page === 'record' ? state.category : state.page;
    $('#tocList').innerHTML = [['overview','개요'],['history','산업의 역사'],['design','디자인의 역사'],['brands','브랜드 사례'],['sources','자료와 출처']].map(([key,name]) => `<button type="button" data-nav="${key}" class="${active===key?'active':''}">${name}</button>`).join('');
    $('#tocRecords').innerHTML = ['collection','record'].includes(state.page) ? DATA[state.category].map(item => `<button type="button" data-open-record="${item.id}" class="${state.record===item.id?'active':''}">${esc(item.title)}</button>`).join('') : '';
  }
  function showPage(page) {
    state.page = page;
    pages.forEach(id => $('#'+id).hidden = id !== page+'Page');
    renderToc();
    window.scrollTo({top:0,behavior:'auto'});
    const heading = $('#'+page+'Page h1');
    if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); }
  }
  function mountTimeline(selector,records,label) {
    timeline?.destroy();
    timeline = window.ArchiveTimeline.mount($(selector),{
      items:records.map(item => ({...item,meta:[item.en,item.period].filter(Boolean).join(' · ')})),
      label,view:state.view,renderMedia:media,
      onOpen:item => showRecord(item.id),
      onViewChange:view => {state.view=view;}
    });
  }
  function showOverview(preserveView=false) {
    if (!preserveView) state.view='timeline';
    state.record=null;
    $('#overviewPage').innerHTML=`${breadcrumb(['Maritime'])}<h1 class="page-heading">해양 산업의 역사와 디자인</h1>${tabs('overview')}<p class="lead">사람과 짐이 바다를 건너는 방식은 어떻게 바뀌었을까요? 배와 항구의 역사, 그 변화를 보여주는 디자인을 함께 읽어요.</p><div class="hero-panel"><span class="hero-eyebrow">By Industry / Maritime</span><p>항해 지도부터 컨테이너 부두를 관리하는 화면까지 살펴보세요. 역사·디자인·브랜드 중 궁금한 곳에서 시작해도 좋아요.</p><div class="hero-stats"><span><strong>${DATA.history.length}</strong>역사 장</span><span><strong>8</strong>디자인 시대</span><span><strong>13</strong>브랜드 사례</span></div></div><h2 class="section-heading">산업 아카이브</h2><div class="category-grid">${['history','design','brands'].map(category => `<button type="button" class="category-card" data-nav="${category}"><b>${labels[category]}</b><small>${DATA[category].length}개 기록</small><span>${esc(descriptions[category])}</span><span class="arrow" aria-hidden="true">→</span></button>`).join('')}</div><h2 class="section-heading">비교 읽기</h2><a class="case-link" href="liners-to-clippers.html"><b>배처럼 팔린 비행기</b><span>Cunard의 안내책자와 Pan Am의 포스터를 나란히 읽어요.</span></a><h2 class="section-heading">역사 미리보기</h2><p class="section-note">좌우로 밀어 다른 연도로 이동하세요. 글을 차례로 읽고 싶으면 목록 보기로 바꿀 수 있어요.</p><div id="overviewTimeline"></div><div class="notice">더 알아보고 싶은 내용은 각 기록 아래의 원문과 출처에서 확인할 수 있어요.</div>`;
    showPage('overview');
    mountTimeline('#overviewTimeline',DATA.history,'해양 산업 역사');
  }
  function showCollection(category,preserveView=false) {
    if (!DATA[category]) return;
    if (!preserveView) state.view='timeline';
    state.category=category;state.record=null;
    $('#collectionPage').innerHTML=`${breadcrumb([`<button type="button" data-nav="overview">Maritime</button>`,`<b>${labels[category]}</b>`])}<h1 class="page-heading">${names[category]}</h1>${tabs(category)}<p class="lead">${descriptions[category]}</p><p class="section-note">${DATA[category].length}개 기록 · Timeline / List 전환 · 카드를 누르면 상세 기록을 볼 수 있습니다.</p><div id="collectionTimeline"></div><div class="notice">유물·사진·로고가 어떤 시기의 자료인지 상세 기록에 표시합니다. 재사용 조건이 불명확한 자료는 원본으로 연결합니다.</div>`;
    showPage('collection');
    mountTimeline('#collectionTimeline',DATA[category],names[category]);
  }
  function sourceList(links) {
    if (!links.length) return '<p>연결된 외부 자료가 없습니다.</p>';
    return `<ul class="source-list">${links.map(link => `<li><a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.title || link.url)} ↗</a><small>${esc(new URL(link.url).hostname)}</small></li>`).join('')}</ul>`;
  }
  function section(title,text) { return text ? `<h2>${title}</h2><p>${esc(text)}</p>` : ''; }
  const relatedMaritime = {
    brand02:[['배처럼 팔린 비행기','liners-to-clippers.html','비슷한 디자인 문제 · 긴 여정의 기대를 어떻게 전달했나'],['Pan Am, 배처럼 팔린 비행기','aviation.html?record=pan-am','산업 간 비교 · 대양 여객선과 수상비행정']],
    ch08:[['인상주의','../index.html?record=impressionism','동시대 산업 변화 · 그림 속 르아브르 항구와 나란히 읽기']],
    vis05:[['아르데코','../index.html?record=art-deco','같은 양식 · 기하학적 시각 언어의 출처']],
    ch15:[['컨테이너 혁명과 현대 물류의 탄생','?record=ch11','기술과 장소 · 표준화가 항만에 바꿔놓은 일'],['PSA International','?record=brand08','운영 비교 · 부산과 싱가포르의 항만 사례']]
  };
  function setRoute(page, value='', push=true) {
    const url=new URL(location.href);
    for(const key of ['record','collection','q'])url.searchParams.delete(key);
    if(page==='record')url.searchParams.set('record',value);
    else if(page==='collection'||page==='sources')url.searchParams.set('collection',page==='sources'?'sources':value);
    else if(page==='search')url.searchParams.set('q',value);
    if(url.href===location.href)return;
    history[push?'pushState':'replaceState']({},'',url);
  }
  function showRecord(id, updateUrl=true) {
    const item=byId.get(id);if (!item) return;
    if(updateUrl) setRoute('record',id);
    state.returnPage=!updateUrl?'collection':state.page==='overview'?'overview':state.page==='search'?'search':'collection';
    state.returnScroll=window.scrollY;
    state.category=item.category;state.record=id;
    timeline?.destroy();timeline=null;
    const group=DATA[item.category],index=group.findIndex(x=>x.id===id),prev=group[index-1],next=group[index+1];
    $('#recordPage').innerHTML=`${breadcrumb([`<button type="button" data-nav="overview">Maritime</button>`,`<button type="button" data-nav="${item.category}">${labels[item.category]}</button>`,`<b>${esc(item.title)}</b>`])}<button type="button" class="record-back" data-back="true">← ${state.returnPage==='overview'?'개요로':'목록으로'} 돌아가기</button><h1 class="page-heading">${esc(item.title)}</h1>${tabs(item.category)}<p class="record-sub">${esc(item.period)}${item.en?' · '+esc(item.en):''} · ${names[item.category]}</p><div class="record-grid"><article class="record-text"><p class="record-intro"><b>${esc(item.title)}</b> — ${esc(item.summary)}</p>${ArchiveMedia.figure(ArchiveMedia.entry(item.id))}${section('역사적 배경',item.history)}${section('디자인에서 볼 점',item.visual)}${section('사람과 경험',item.people)}${section('사용한 기술과 재료',item.technology)} ${section('왜 이런 디자인이 나왔을까요?',item.analysis)}${section('쇼츠 소재',item.shortTopic)}<div id="maritimeStudyRecord"></div><h2>자료와 원문</h2><p class="section-note">자료를 만든 기관과 자세한 연대는 아래 링크에서 확인할 수 있어요.</p>${sourceList(item.sources)}<div class="record-nav"><button type="button" ${prev?`data-open-record="${prev.id}"`: 'disabled'}>← 이전 기록</button><button type="button" data-nav="${item.category}">${labels[item.category]} 전체 보기</button><button type="button" ${next?`data-open-record="${next.id}"`: 'disabled'}>다음 기록 →</button></div></article><aside class="record-info"><dl><dt>분류</dt><dd>${esc(item.type || names[item.category])}</dd><dt>시기</dt><dd>${esc(item.period)}</dd><dt>기록 번호</dt><dd>${esc(item.id.toUpperCase())}</dd>${item.tags.length?`<dt>핵심어</dt><dd>${item.tags.map(esc).join(' · ')}</dd>`:''}</dl></aside></div>`;
    showPage('record');
    const links=relatedMaritime[id] || [prev,next].filter(Boolean).map(x=>[x.title,'?record='+x.id,'같은 컬렉션 · 연대로 이어 읽기']);
    window.ArchiveStudy?.mountRecord($('#maritimeStudyRecord'),{id:'maritime:'+id,title:item.title,url:'?record='+id,type:item.type || ('해양 · '+names[item.category]),related:links.map(([title,url,reason])=>({title,url,reason}))});
  }
  function showSources() {
    timeline?.destroy();timeline=null;
    $('#sourcesPage').innerHTML=`${breadcrumb([`<button type="button" data-nav="overview">Maritime</button>`,'<b>Sources</b>'])}<h1 class="page-heading">자료와 출처</h1>${tabs('sources')}<p class="lead">박물관·국제기구·산업 표준 기관·기업 원문을 각 기록에 연결했습니다. 아래는 자료 라이브러리에서 추린 주요 출처입니다.</p>${sourceList(DATA.library)}<div class="notice">자료 목록은 원문에서 선별했습니다. 모든 개별 사실을 독립적으로 재검증한 목록은 아닙니다.</div>`;
    showPage('sources');
  }
  function showSearch(query) {
    timeline?.destroy();timeline=null;
    const term=query.trim().toLocaleLowerCase();
    const result=allRecords.filter(item => [item.title,item.en,item.summary,item.history,item.visual,item.technology,...item.tags].join(' ').toLocaleLowerCase().includes(term));
    $('#searchPage').innerHTML=`${breadcrumb([`<button type="button" data-nav="overview">Maritime</button>`,'<b>검색</b>'])}<h1 class="page-heading">검색 결과</h1>${tabs('search')}<p class="lead">“${esc(query)}” · ${result.length}개 기록</p><div class="search-results">${result.length?result.map(item=>`<button type="button" class="search-row" data-open-record="${item.id}"><strong>${esc(item.title)}</strong><small>${labels[item.category]} · ${esc(item.period)}</small><span>${esc(item.summary)}</span></button>`).join(''):'<p>일치하는 기록이 없습니다. 다른 단어로 검색해 보세요.</p>'}</div>`;
    showPage('search');
  }
  function backToPrevious() {
    const page=state.returnPage,category=state.category,scroll=state.returnScroll;
    setRoute(page,page==='collection'?category:page==='search'?$('#searchInput').value:'');
    if(page==='overview')showOverview(true);else if(page==='search')showSearch($('#searchInput').value);else showCollection(category,true);
    window.scrollTo({top:scroll,behavior:'auto'});
  }
  document.addEventListener('click',event => {
    const record=event.target.closest('[data-open-record]');if(record){showRecord(record.dataset.openRecord);return;}
    if(event.target.closest('[data-back]')){backToPrevious();return;}
    const nav=event.target.closest('[data-nav]');if(!nav)return;
    const target=nav.dataset.nav;
    setRoute(target==='sources'?'sources':target==='overview'?'overview':'collection',target);
    if(target==='overview')showOverview();else if(target==='sources')showSources();else if(DATA[target])showCollection(target);
  });
  $('#searchForm').addEventListener('submit',event => {event.preventDefault();const query=$('#searchInput').value.trim();if(query){setRoute('search',query);showSearch(query);}});
  function syncLocation() {
    const params=new URL(location.href).searchParams,id=params.get('record'),collection=params.get('collection'),query=params.get('q');
    if(byId.has(id))showRecord(id,false);
    else if(query!==null){$('#searchInput').value=query;showSearch(query)}
    else if(collection==='sources')showSources();
    else if(DATA[collection])showCollection(collection,true);
    else showOverview(true);
  }
  addEventListener('popstate',syncLocation);
  syncLocation();
})();
