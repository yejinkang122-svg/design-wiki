/* Maritime collection UI. Individual articles have query-string permalinks. */
(function () {
  'use strict';
  const DATA = window.MARITIME_DATA;
  const labels = {history:'History',design:'Design',brands:'Brands'};
  const names = {history:'산업의 역사',design:'디자인의 역사',brands:'브랜드 사례'};
  const descriptions = {
    history:'인류 최초의 항해에서 지능형 해양 산업까지, 선박·교역·항만·물류의 변화를 살펴봅니다.',
    design:'상징과 항해 정보에서 기업 식별, 여행 광고, 디지털 서비스 디자인까지 시각 언어의 변화를 읽습니다.',
    brands:'여객선·해운사·항만 운영사·해양 IT 기업을 비교하며 디자인이 사업과 만나는 방식을 살펴봅니다.'
  };
  const pages = ['overviewPage','collectionPage','recordPage','sourcesPage','searchPage'];
  const state = {page:'overview',category:'history',record:null,returnPage:'collection',returnScroll:0,view:'timeline'};
  let timeline = null;
  const $ = selector => document.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const allRecords = [...DATA.history,...DATA.design,...DATA.brands];
  const byId = new Map(allRecords.map(item => [item.id,item]));
  function graphic(record) {
    const category = record.category;
    const number = Number(record.id.replace(/\D/g,''));
    const motif = category === 'brands' ? 3 : category === 'design' ? [0,1,2,4,1,3,4,2][(number-1)%8] : number <= 2 ? 0 : number <= 6 ? 1 : number <= 10 ? 2 : number <= 12 ? 3 : 4;
    const pieces = [
      '<path d="M14 68h92l-14 12H27L14 68Z" fill="#eaecf0" stroke="#54595d" stroke-width="2"/><path d="M39 68V47l27-16 18 16v21M66 31V14" stroke="#54595d" stroke-width="2"/><path d="M13 85c6-4 12-4 18 0s12 4 18 0 12-4 18 0 12 4 18 0 12-4 18 0" stroke="#36c" stroke-width="2"/>',
      '<circle cx="60" cy="46" r="27" stroke="#a2a9b1" stroke-width="2"/><path d="M60 8v76M22 46h76M46 32l30 30M75 30L45 64" stroke="#c8ccd1" stroke-width="2"/><path d="m60 22 7 24-7 24-7-24 7-24Z" fill="#36c" fill-opacity=".25" stroke="#36c" stroke-width="2"/>',
      '<path d="M12 67h96l-13 13H29L12 67Z" fill="#eaecf0" stroke="#54595d" stroke-width="2"/><path d="M30 67V49h61v18M43 49V36h34v13M52 36V18h8v18M68 36V25h8v11" stroke="#54595d" stroke-width="2"/><path d="M16 86h88" stroke="#36c" stroke-width="3"/>',
      '<path d="M16 64h90L93 79H29L16 64Z" fill="#eaecf0" stroke="#54595d" stroke-width="2"/><path d="M29 46h62v18H29zM34 28h19v18H34zM56 28h19v18H56zM78 28h12v18H78z" fill="#fff" stroke="#54595d" stroke-width="2"/><path d="M11 86h98" stroke="#36c" stroke-width="3"/>',
      '<path d="M18 70h84M20 44h80M28 19h15v22H28zM50 29h15v12H50zM73 12h15v29H73z" fill="#eaecf0" stroke="#54595d" stroke-width="2"/><circle cx="35" cy="58" r="5" fill="#36c"/><circle cx="60" cy="58" r="5" fill="#36c"/><circle cx="85" cy="58" r="5" fill="#36c"/><path d="M35 58h50" stroke="#36c" stroke-width="2"/>'
    ];
    return `<svg viewBox="0 0 120 94" fill="none" role="img" aria-label="${esc(record.title)} 관련 개념 도해" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="94" fill="#f8f9fa"/>${pieces[motif]}</svg>`;
  }
  function media(record) {
    return `${graphic(record)}<span class="media-label">${record.category === 'brands' ? '식별용 도해 · 로고 아님' : '시대별 개념 도해'}</span>`;
  }
  function breadcrumb(parts) {
    return `<div class="breadcrumb"><button type="button" data-nav="overview">By Industry</button>${parts.map(part => `<span>›</span>${part}`).join('')}</div>`;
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
    $('#overviewPage').innerHTML=`${breadcrumb(['Maritime'])}<h1 class="page-heading">해양 산업의 역사와 디자인</h1>${tabs('overview')}<p class="lead">선박·해운·항만·해양 IT가 어떻게 발전했고, 그 변화가 시각문화와 브랜드에 어떻게 나타났는지 함께 읽습니다.</p><div class="hero-panel"><span class="hero-eyebrow">By Industry / Maritime</span><p>항해의 도구에서 글로벌 공급망과 디지털 운영까지. 역사적 변화, 디자인의 역할, 기업 사례를 하나의 아카이브에서 연결합니다.</p><div class="hero-stats"><span><strong>${DATA.history.length}</strong>역사 장</span><span><strong>8</strong>디자인 시대</span><span><strong>13</strong>브랜드 사례</span></div></div><h2 class="section-heading">산업 아카이브</h2><div class="category-grid">${['history','design','brands'].map(category => `<button type="button" class="category-card" data-nav="${category}"><b>${labels[category]}</b><small>${DATA[category].length}개 기록</small><span>${esc(descriptions[category])}</span><span class="arrow" aria-hidden="true">→</span></button>`).join('')}</div><h2 class="section-heading">History timeline</h2><p class="section-note">연도 간격을 반영한 타임라인입니다. 드래그·가로 스크롤 또는 List 보기로 탐색하세요.</p><div id="overviewTimeline"></div><div class="notice">이 페이지는 사용자가 제공한 연구 문서를 편집한 아카이브입니다. 각 기록의 연대와 주장은 연결된 원문 자료와 함께 확인하세요.</div>`;
    showPage('overview');
    mountTimeline('#overviewTimeline',DATA.history,'해양 산업 역사');
  }
  function showCollection(category,preserveView=false) {
    if (!DATA[category]) return;
    if (!preserveView) state.view='timeline';
    state.category=category;state.record=null;
    $('#collectionPage').innerHTML=`${breadcrumb([`<button type="button" data-nav="overview">Maritime</button>`,`<b>${labels[category]}</b>`])}<h1 class="page-heading">${names[category]}</h1>${tabs(category)}<p class="lead">${descriptions[category]}</p><p class="section-note">${DATA[category].length}개 기록 · Timeline / List 전환 · 카드를 누르면 상세 기록을 볼 수 있습니다.</p><div id="collectionTimeline"></div><div class="notice">시각 자료는 시대별 개념 도해입니다. 실제 유물 사진이나 기업 로고가 아닙니다. 각 상세 기록에 원문 자료 링크를 제공합니다.</div>`;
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
  function changeRecordUrl(id, push=false) {
    const url=new URL(location.href);
    if (id===url.searchParams.get('record') || (!id && !url.searchParams.has('record'))) return;
    if (id) url.searchParams.set('record',id);else url.searchParams.delete('record');
    history[push?'pushState':'replaceState']({},'',url);
  }
  function showRecord(id, updateUrl=true) {
    const item=byId.get(id);if (!item) return;
    if(updateUrl) changeRecordUrl(id,true);
    state.returnPage=state.page==='overview'?'overview':state.page==='search'?'search':'collection';
    state.returnScroll=window.scrollY;
    state.category=item.category;state.record=id;
    timeline?.destroy();timeline=null;
    const group=DATA[item.category],index=group.findIndex(x=>x.id===id),prev=group[index-1],next=group[index+1];
    $('#recordPage').innerHTML=`${breadcrumb([`<button type="button" data-nav="overview">Maritime</button>`,`<button type="button" data-nav="${item.category}">${labels[item.category]}</button>`,`<b>${esc(item.title)}</b>`])}<button type="button" class="record-back" data-back="true">← ${state.returnPage==='overview'?'개요로':'목록으로'} 돌아가기</button><h1 class="page-heading">${esc(item.title)}</h1>${tabs(item.category)}<p class="record-sub">${esc(item.period)}${item.en?' · '+esc(item.en):''} · ${names[item.category]}</p><div class="record-grid"><article class="record-text"><p class="record-intro"><b>${esc(item.title)}</b> — ${esc(item.summary)}</p>${section('역사적 배경',item.history)}${section('시각문화와 디자인 특성',item.visual)}${section('사람과 경험',item.people)}${section('기술과 매체',item.technology)} ${section('디자인 해석',item.analysis)}${section('쇼츠 소재',item.shortTopic)}<div id="maritimeStudyRecord"></div><h2>자료와 원문</h2><p class="section-note">원문이 연결한 자료입니다. 링크에서 제작 기관과 개별 사실을 확인할 수 있습니다.</p>${sourceList(item.sources)}<div class="record-nav"><button type="button" ${prev?`data-open-record="${prev.id}"`: 'disabled'}>← 이전 기록</button><button type="button" data-nav="${item.category}">${labels[item.category]} 전체 보기</button><button type="button" ${next?`data-open-record="${next.id}"`: 'disabled'}>다음 기록 →</button></div></article><aside class="record-info"><figure>${graphic(item)}</figure><figcaption>${item.category==='brands'?'브랜드 식별용 개념 도해 · 실제 로고 아님':'시대별 개념 도해 · 실제 유물 사진 아님'}</figcaption><dl><dt>분류</dt><dd>${esc(item.type || names[item.category])}</dd><dt>시기</dt><dd>${esc(item.period)}</dd><dt>기록 번호</dt><dd>${esc(item.id.toUpperCase())}</dd>${item.tags.length?`<dt>핵심어</dt><dd>${item.tags.map(esc).join(' · ')}</dd>`:''}</dl></aside></div>`;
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
    changeRecordUrl(null);
    const page=state.returnPage,category=state.category,scroll=state.returnScroll;
    if(page==='overview')showOverview(true);else if(page==='search')showSearch($('#searchInput').value);else showCollection(category,true);
    window.scrollTo({top:scroll,behavior:'auto'});
  }
  document.addEventListener('click',event => {
    const record=event.target.closest('[data-open-record]');if(record){showRecord(record.dataset.openRecord);return;}
    if(event.target.closest('[data-back]')){backToPrevious();return;}
    const nav=event.target.closest('[data-nav]');if(!nav)return;
    const target=nav.dataset.nav;changeRecordUrl(null);
    if(target==='overview')showOverview();else if(target==='sources')showSources();else if(DATA[target])showCollection(target);
  });
  $('#searchForm').addEventListener('submit',event => {event.preventDefault();const query=$('#searchInput').value.trim();if(query){changeRecordUrl(null);showSearch(query);}});
  showOverview();
  function syncLocation() {
    const id=new URL(location.href).searchParams.get('record');
    if(byId.has(id)) showRecord(id,false);
    else if(state.page==='record') showOverview(true);
  }
  addEventListener('popstate',syncLocation);
  syncLocation();
})();
