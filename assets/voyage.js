(() => {
  'use strict';
  const eras=window.VOYAGE_ERAS;
  if(!eras?.length)return;
  const $=id=>document.getElementById(id);
  const canvas=$('scene'),viewport=$('viewport'),gates=$('gates'),route=$('route-list'),deck=$('era-deck'),tabs=$('lens-tabs'),panel=$('lens-panel');
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const last=eras.length-1;
  const clamp=(v,min=0,max=last)=>Math.max(min,Math.min(max,v));
  const enc=encodeURIComponent;
  const periodLink=(id,base)=>base+'?record='+enc(id);
  const style=[...(window.VOYAGE_ART_INDEX||[]),...(window.ARCHIVE_ADDITIONS||[])].map(r=>({...r,kind:'미술·디자인',url:periodLink(r.id,'index.html')}));
  const buildIndex=(source,base,labels)=>Object.entries(labels).flatMap(([category,kind])=>(source?.[category]||[]).map(r=>({...r,kind,url:periodLink(r.id,base)})));
  const maritime=buildIndex(window.MARITIME_DATA,'industries/maritime.html',{history:'해양 역사',design:'해양 디자인',brands:'해양 브랜드'});
  const aviation=buildIndex(window.AVIATION_DATA,'industries/aviation.html',{history:'항공 역사',design:'항공 디자인',brands:'항공 브랜드'});
  const byId=new Map([...style,...maritime,...aviation].map(r=>[r.id,r]));
  const order=(a,b)=>a.start-b.start;
  const within=(records,e)=>records.filter(r=>r.start>=e.from&&r.start<=e.to).sort(order);
  const lookup=ids=>ids.map(id=>byId.get(id)).filter(Boolean);
  const mainTabs=[['world','인류의 목표 · 세계 이슈'],['design','디자인 사조'],['sailing','항해의 역사'],['port','항만 산업']];
  const media=window.ARCHIVE_IMAGES||{};
  const motionPref=window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced=motionPref.matches;
  try{const pref=localStorage.getItem('voyage-motion');if(pref!==null)reduced=pref==='reduced';}catch{}
  let scene=null, mode='fallback';
  try{scene=window.VoyageScene?.create(canvas)||null;}catch(e){console.warn('3D 초기화가 되지 않아 경량 항로를 표시합니다.',e);}
  if(scene)mode='3d';
  let frameId=0, position=0, target=0, pitch=0, pitchTarget=0, index=0, selected=-1, activeTab='world', selectedRegion=-1, previousFocus=null, drag=null;
  let drawLoopEnabled=true, lastTick=0, lastSeen=-1, modeSeen='', frameTime=0;
  const goButtons=[], gateButtons=[];
  function domButton(name,className,callback){const b=document.createElement('button');b.type='button';b.className=className;b.textContent=name;b.addEventListener('click',callback);return b;}
  eras.forEach((e,i)=>{
    const s=domButton('', 'stop',()=>dock(i,true,true));s.innerHTML='<small>'+esc(e.tick)+'</small><b>'+esc(e.short)+'</b>';
    s.setAttribute('aria-label',e.date+' '+e.title+'에 입항');route.append(s);goButtons.push(s);
    const b=domButton(e.short,'gate',()=>dock(i,true,true));b.hidden=true;b.setAttribute('aria-label',e.date+' '+e.title+'에 입항');gates.append(b);gateButtons.push(b);
  });
  const n=v=>String(v).padStart(2,'0');
  function setTheme(era){
    const root=document.documentElement;root.dataset.motif=era.motif;
    root.style.setProperty('--a',era.color);root.style.setProperty('--ac',era.accent);root.style.setProperty('--sky',era.sky);
  }
  function actualNear(nextIndex,force=false){
    if(!force&&nextIndex===lastSeen)return;
    lastSeen=nextIndex;const e=eras[nextIndex];setTheme(e);
    $('near-date').textContent=e.date;$('near-title').textContent=e.title;
    $('position-number').textContent=n(nextIndex+1)+' / '+n(eras.length);
    $('previous').disabled=!nextIndex;$('next').disabled=nextIndex===last;
    for(let i=0;i<eras.length;i++){
      goButtons[i].setAttribute('aria-current',String(i===nextIndex));gateButtons[i].setAttribute('aria-current',String(i===nextIndex));
    }
    const current=goButtons[nextIndex];const left=current.offsetLeft-route.offsetLeft;
    if(left<route.scrollLeft||left+current.offsetWidth>route.scrollLeft+route.clientWidth)route.scrollLeft=left-route.clientWidth*.26;
  }
  function paintGates(){
    const positions=(mode==='3d'?scene?.getGateCoordinates?.():null)||[];
    const byNumber=new Map(positions.map(v=>[v.index,v]));
    for(let i=0;i<gateButtons.length;i++){
      const near=Math.round(position), b=gateButtons[i], v=byNumber.get(i);
      const visible=mode==='3d'?(v?.visible && Math.abs(near-i)<=(viewport.clientWidth<620?1:2)):(i>=near&&i<=near+2);
      b.hidden=!visible;
      if(!visible)continue;
      const x=mode==='3d'?clamp(v.x+(i-near)*61,55,viewport.clientWidth-55):viewport.clientWidth*(.56+(i-near)*.10);
      const y=mode==='3d'?clamp(v.y+(i===near?28:(i-near)*-2),95,viewport.clientHeight-163):viewport.clientHeight*(.50-(i-position)*.095);
      b.style.left=x+'px';b.style.top=y+'px';b.style.opacity=i===near?'1':'.66';
    }
  }
  function switchMode(next){
    if(modeSeen===next)return;modeSeen=next;mode=next;canvas.hidden=mode!=='3d';
    $('view-mode').textContent=mode==='3d'?'3D 항해':'경량 항해';
  }
  function paint(now){
    frameId=0;
    if(!drawLoopEnabled)return;
    const delta=lastTick?Math.min(100,now-lastTick):16;lastTick=now;
    if(!reduced)frameTime+=delta;
    const factor=reduced?1:1-Math.exp(-delta/86);
    position+= (target-position)*factor; pitch+=(pitchTarget-pitch)*factor;
    if(Math.abs(target-position)<.002)position=target;
    if(Math.abs(pitchTarget-pitch)<.002)pitch=pitchTarget;
    const nowIndex=Math.round(position);
    actualNear(nowIndex);
    if(scene){try{switchMode(scene.render({position,pitch,time:frameTime,era:eras[nowIndex],count:eras.length,reducedMotion:reduced})?'3d':'fallback');}catch(e){console.warn('3D render fallback',e);scene?.destroy?.();scene=null;switchMode('fallback');}}
    else switchMode('fallback');
    paintGates();
    if((!reduced&&mode==='3d')||position!==target||pitch!==pitchTarget)requestPaint();
  }
  function requestPaint(){if(drawLoopEnabled&&!frameId)frameId=requestAnimationFrame(paint);}
  function setTarget(x){target=clamp(x);index=Math.round(target);if(reduced)position=target;requestPaint();}
  function move(step){const i=clamp(index+step);if(i===index)return;leave(false,true);setTarget(i);announce(eras[i].date+' '+eras[i].title+' 앞입니다. Enter 키나 입항 버튼으로 들어갈 수 있어요.');}
  const announce=str=>{$('announcer').textContent=str;};
  function writeUrl(i,tab,mode='push'){
    const url=new URL(location.href);if(i<0){url.searchParams.delete('era');url.searchParams.delete('view');}
    else{url.searchParams.set('era',eras[i].id);if(tab==='world')url.searchParams.delete('view');else url.searchParams.set('view',tab);}
    if(url.href!==location.href){try{history[mode+'State']({},'',url);}catch{}}
  }
  function dock(i,focus=true,push=false){
    previousFocus=document.activeElement;
    setTarget(i); selected=i;selectedRegion=-1;activeTab='world';deck.hidden=false;
    document.body.dataset.docked='true';setTheme(eras[i]);renderDeck();if(push)writeUrl(i,activeTab);
    if(focus){$('deck-title').focus({preventScroll:true});if(window.innerWidth<=850)deck.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});}
    announce(eras[i].date+' '+eras[i].title+'에 입항했습니다.');
  }
  function leave(focus=true,save=true){
    if(selected<0)return;
    const lastButton=goButtons[selected];selected=-1;deck.hidden=true;delete document.body.dataset.docked;
    if(save)writeUrl(-1,'world','replace');
    if(focus){
      const use=previousFocus?.isConnected&&!deck.contains(previousFocus)?previousFocus:lastButton;
      use?.focus({preventScroll:true});viewport.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
    }
  }
  function restoreUrl(isInit=false){
    const p=new URL(location.href).searchParams,id=p.get('era'),i=eras.findIndex(e=>e.id===id),view=p.get('view');
    if(i<0){leave(false,false);requestPaint();return;}
    if(isInit){position=i;target=i;index=i;}
    dock(i,false,false);
    if(mainTabs.some(([id])=>id===view)){activeTab=view;renderDeck();}
  }
  function renderDeck(){
    const e=eras[selected];if(!e)return;
    $('deck-date').textContent=n(selected+1)+'번 기항지 · '+e.date;
    $('deck-title').textContent=e.title;$('deck-question').textContent=e.question;
    tabs.replaceChildren(...mainTabs.map(([key,name])=>{
      const b=domButton(name,'lens',()=>setTab(key));
      b.id='tab-'+key;b.role='tab';b.setAttribute('aria-controls','lens-panel');
      b.setAttribute('aria-selected',String(activeTab===key));b.tabIndex=activeTab===key?0:-1;return b;
    }));
    updatePanel();
  }
  tabs.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const at=mainTabs.findIndex(x=>x[0]===activeTab);
    const next=e.key==='Home'?0:e.key==='End'?mainTabs.length-1:(at+(e.key==='ArrowLeft'?-1:1)+mainTabs.length)%mainTabs.length;
    setTab(mainTabs[next][0]);$('tab-'+activeTab)?.focus();
  });
  function setTab(key){
    activeTab=key;
    for(const b of tabs.children){const on=b.id==='tab-'+key;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;}
    updatePanel();writeUrl(selected,key,'replace');
  }
  const desc=text=>'<p class="panel-intro">'+esc(text)+'</p>';
  function photo(record, img){
    if(!img?.image)return '';
    const src=img.image.startsWith('http')?img.image:'assets/'+img.image;
    return '<a class="thumb" href="'+esc(img.source||record.url)+'"><img loading="lazy" decoding="async" class="'+(img.kind==='object'||img.kind==='logo'?'is-object':'')+'" src="'+esc(src)+'" alt="'+esc(img.caption)+'"></a>';
  }
  function artifactCard(record,imgId){
    if(!record)return '';
    const img=media[imgId||record.id];
    const source=img?.image?'<p class="card-source">'+esc(img.caption)+'<br>'+esc(img.creator)+' · '+(img.licenseUrl?'<a href="'+esc(img.licenseUrl)+'">'+esc(img.license)+'</a>':esc(img.license))+'</p>':'';
    return '<article class="knowledge-card">'+photo(record,img)+'<div class="copy"><small>'+esc(record.kind)+' · '+esc(record.period||record.date)+'</small><h3>'+esc(record.title)+'</h3><p>'+esc(record.summary)+'</p>'+source+'<a href="'+esc(record.url)+'">위키 기록 열기 ↗</a></div></article>';
  }
  function listing(title,rows){
    if(!rows.length)return '';
    return '<details class="catalogue"><summary>'+esc(title)+' '+rows.length+'개</summary><ul class="archive-links">'+rows.map(r=>'<li><a href="'+esc(r.url)+'">'+esc(r.title)+'</a> <small>'+esc(r.kind)+'</small></li>').join('')+'</ul></details>';
  }
  function previews(ids,primary){
    const records=lookup(ids).slice(0,3);
    return '<div class="card-grid">'+records.map((r,i)=>artifactCard(r,i===0&&!media[r.id]?.image?primary:null)).join('')+'</div>';
  }
  function regionGrid(e){
    const filter=[['모두',-1],...e.regions.map((x,i)=>[x[0],i])];
    const view=selectedRegion<0?e.regions:e.regions.slice(selectedRegion,selectedRegion+1);
    return '<div class="region-picker" aria-label="국가·지역 필터">'+filter.map(([title,i])=>'<button type="button" data-region="'+i+'" aria-pressed="'+(selectedRegion===i)+'">'+esc(title)+'</button>').join('')+'</div><div class="card-grid">'+view.map(([place,title,body,source])=>'<article class="knowledge-card"><div class="copy"><small>'+esc(place)+'</small><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><a href="'+esc(source)+'">기관 자료 열기 ↗</a></div></article>').join('')+'</div><p class="subtle">대표 지역을 고른 것이며, 세계 전체를 망라하거나 관련 국가의 중요도를 매긴 목록은 아니에요.</p>';
  }
  function updatePanel(){
    const e=eras[selected];if(!e)return;
    panel.setAttribute('aria-labelledby','tab-'+activeTab);
    const designIndex=within([...style,...maritime.filter(x=>x.kind==='해양 디자인')],e);
    const sailingIndex=within(maritime.filter(x=>x.kind!=='해양 디자인'),e);
    const aviationIndex=within(aviation,e);
    if(activeTab==='world')panel.innerHTML=desc(e.human)+regionGrid(e);
    if(activeTab==='design')panel.innerHTML='<p class="overline">'+esc(e.designName)+'</p>'+desc(e.design)+previews(e.art,e.image)+listing('이 시대에 시작된 디자인 기록',designIndex);
    if(activeTab==='sailing')panel.innerHTML=desc(e.sailing)+previews(e.sea,e.image)+listing('이 시대의 항해·선사 기록',sailingIndex)+(aviationIndex.length?listing('같은 시대의 항공 기록',aviationIndex):'')+(e.id==='mass-mobility'?'<p><a class="text-link" href="industries/liners-to-clippers.html">여객선과 비행기를 나란히 읽기 ↗</a></p>':'');
    if(activeTab==='port')panel.innerHTML=desc(e.port)+previews(e.ports,e.image)+listing('이 시대의 항만을 함께 보는 해양 기록',sailingIndex);
    panel.addEventListener('error',hideImage,true);
  }
  function hideImage(e){if(e.target instanceof HTMLImageElement)e.target.hidden=true;}
  panel.addEventListener('click',e=>{
    const b=e.target.closest('[data-region]');if(!b)return;selectedRegion=+b.dataset.region;
    updatePanel();panel.querySelector('[data-region="'+selectedRegion+'"]')?.focus();
  });
  function onDown(e){
    if(e.button!==0||e.target.closest('button,a'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,position:target,pitch:pitchTarget,moved:false};
    try{viewport.setPointerCapture(e.pointerId);}catch{}
  }
  function onMove(e){
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.abs(dx)<8)return;
    if(!drag.moved&&e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx)*1.4)return;
    if(!drag.moved){drag.moved=true;leave(false,true);previousFocus=viewport;viewport.classList.add('is-dragging');}
    const width=Math.max(145,Math.min(330,viewport.clientWidth*.29));
    setTarget(drag.position-dx/width);
    if(e.pointerType!=='touch')pitchTarget=clamp(drag.pitch-dy/viewport.clientHeight*1.4,-.4,.4);
    if(reduced)pitch=0;requestPaint();
  }
  function onUp(e){
    if(!drag||drag.id!==e.pointerId)return;
    const moved=drag.moved;drag=null;viewport.classList.remove('is-dragging');
    if(!moved)return;
    setTarget(Math.round(target));pitchTarget=0;requestPaint();announce(eras[index].date+' '+eras[index].title+' 앞입니다.');
  }
  viewport.addEventListener('pointerdown',onDown);viewport.addEventListener('pointermove',onMove);viewport.addEventListener('pointerup',onUp);viewport.addEventListener('pointercancel',onUp);viewport.addEventListener('lostpointercapture',onUp);
  viewport.addEventListener('keydown',e=>{
    if(e.target!==viewport)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();dock(index,true,true);}
    if(e.key==='Home'||e.key==='End'){e.preventDefault();leave(false,true);setTarget(e.key==='Home'?0:last);}
  });
  $('enter-era').addEventListener('click',()=>dock(index,true,true));
  $('previous').addEventListener('click',()=>move(-1));$('next').addEventListener('click',()=>move(1));
  $('back-to-voyage').addEventListener('click',()=>leave(true,true));
  deck.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();leave(true,true);}});
  function showMotion(){const b=$('motion');b.setAttribute('aria-pressed',String(reduced));b.textContent=reduced?'동작 줄임 켜짐':'동작 줄이기';}
  $('motion').addEventListener('click',()=>{reduced=!reduced;if(reduced){pitch=0;pitchTarget=0;}try{localStorage.setItem('voyage-motion',reduced?'reduced':'full');}catch{}showMotion();requestPaint();});
  motionPref.addEventListener?.('change',e=>{reduced=e.matches;showMotion();requestPaint();});
  window.addEventListener('popstate',()=>restoreUrl());
  window.addEventListener('resize',requestPaint);
  if(typeof IntersectionObserver!=='undefined'){
    new IntersectionObserver(items=>{drawLoopEnabled=items[0]?.isIntersecting!==false;if(drawLoopEnabled){lastTick=0;requestPaint();}}, {threshold:0.01}).observe(viewport);
  }
  showMotion();actualNear(0,true);restoreUrl(true);requestPaint();
})();
