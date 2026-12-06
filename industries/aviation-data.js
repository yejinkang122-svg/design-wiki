/* Sources are item records and institutional histories; analysis is editorial. */
(function(){
  'use strict';
  function source(title,url){ return {title,url}; }
  function make(id,title,en,start,period,summary,history,people,visual,technology,analysis,tags,sources,extra={}){
    return {id,title,en,start,date:start+'년',period,summary,history,people,visual,technology,analysis,tags,sources,...extra};
  }
  const loc=source('미국 의회도서관 · Hawaii by flying clipper', 'https://www.loc.gov/resource/cph.3g03307/');
  const flying=source('Smithsonian · Luxury Liners of the Air','https://airandspace.si.edu/air-and-space-quarterly/issue-11/flying-boats-history');
  const kavi=source('국립항공박물관 · 디지털 컬렉션','https://collection.aviation.or.kr/main.do');
  const panAsset={image:'https://tile.loc.gov/storage-services/service/pnp/ds/13900/13935v.jpg',url:loc.url,alt:'하와이 항구로 물 위를 이동하는 팬암 수상비행정의 색채 포스터',caption:'《Hawaii by flying clipper》, 약 1938년. Library of Congress, Prints & Photographs Division. 공개에 알려진 제한 없음(소장처 표기).'};
  window.AVIATION_DATA={
    history:[
      make('early-powered-flight','초기 동력비행과 실험','Early Powered Flight',1903,'1900년대 초',
        '비행은 한 번의 발명이 아니라 반복 실험으로 가능해졌다.',
        '라이트 형제는 글라이더를 시험한 뒤 1903년 미국 키티호크에서 조종 가능한 동력비행에 성공했다.',
        '제작자이자 조종사였던 두 사람은 직접 비행하며 설계 가정을 검증했다.',
        '글라이더와 기록 사진을 비교해 실험의 과정이 어떻게 기록됐는지 살펴본다.',
        '움직일 힘을 확보하는 것과 기체를 제어하는 것을 함께 해결하는 일이 핵심이었다.',
        '완성품만 보기보다 이전 버전이 풀지 못했던 제약을 찾아보자.',
        ['동력비행','글라이더','조종'],[source('Smithsonian · 1903 Wright Flyer 소장 기록','https://airandspace.si.edu/collection-objects/wright-1903-flyer/nasm_A19610048000')]),
      make('airmail','항공우편과 정기 노선','Airmail and Scheduled Services',1914,'1910~1920년대',
        '비행이 특별한 사건에서 반복 가능한 서비스로 바뀌었다.',
        '미국에서는 1914년 정기 여객 서비스 사례가 등장했고, 1918년 정기 항공우편이 시작됐다.',
        '조종사는 날씨와 시야 제약 속에서 노선을 익혔고, 우편 당국과 민간 운항사는 정기 운송망을 구축했다.',
        '노선 안내와 항공우편 봉투는 새 운송 서비스가 어디까지 닿는지 전달했다.',
        '지상 표지와 항로 표지등은 불확실한 비행을 정기 운항에 가깝게 만들었다.',
        '가장 빠른 비행보다 다음 편도 예측할 수 있는가를 기준으로 읽어볼 수 있다.',
        ['우편','노선','항로표지'],[source('Smithsonian · Air Mail','https://airandspace.si.edu/explore/stories/air-mail'),source('Smithsonian · Guiding Light: Airway Beacon Tower','https://airandspace.si.edu/stories/editorial/guiding-light-airway-beacon-tower'),source('Smithsonian · 상업 항공기 역사','https://airandspace.si.edu/explore/stories/evolution-commercial-airliner')]),
      make('flying-boats','수상비행정과 대양 횡단','Flying Boats and Ocean Crossings',1931,'1930~1940년대',
        '물 위에서 뜨고 내리는 비행기가 대륙 사이 노선을 열었다.',
        '팬암은 태평양 항공우편을 1935년에, 여객 서비스를 1936년에 시작했다.',
        '조종·정비 인력과 경유지 시설, 숙박 인력이 장거리 여정을 지탱했다.',
        'Clipper라는 이름과 식사·침상은 대양 여객선에 익숙한 여행 언어를 빌렸다.',
        '물에 뜨는 동체와 중간 기착지 네트워크가 핵심이었다.',
        '새 이동 수단을 설명할 때 익숙한 서비스 경험을 빌리면 어떻게 달라질까?',
        ['플라잉 보트','태평양','장거리 노선'],[flying,source('Smithsonian · 팬암과 국제 민간 항공','https://airandspace.si.edu/explore/stories/pan-american-airways-international-commercial-aviation')],{
          related:[{title:'Pan Am의 클리퍼 포스터',url:'?record=pan-am',reason:'장거리 수상비행을 어떤 광고 이미지로 설명했는지 살펴봐요.'}]}),
      make('jet-age','제트 시대와 항공의 대중화','Jet Age and Mass Air Travel',1958,'1950년대 후반~20세기 말',
        '제트 여객기는 장거리 이동을 빠르게 바꿨고, 이후 노선과 운임 모델이 여행 기회를 넓혔다.',
        '미국에서 1950년대 후반 Boeing 707과 Douglas DC-8이 제트 여객 운항에 도입됐다.',
        '여객층이 넓어지면서 이동 속도, 운임, 기내 서비스 중 무엇을 우선할지 선택지가 달라졌다.',
        '기체 도장과 유니폼, 표, 광고를 비교하면 지상과 기내에서 같은 브랜드 인상을 어떻게 만들었는지 볼 수 있다.',
        '제트 추진은 비행을, 더 많은 승객을 처리하는 터미널 운영은 지상 경험을 바꿨다.',
        '기술 단독으로 대중화를 설명하기보다 운임과 노선, 서비스 변화와 함께 보자.',
        ['제트기','대중화','항공사 정체성'],[source('Smithsonian · 상업 비행 경험의 변화','https://airandspace.si.edu/explore/stories/evolution-commercial-flying-experience'),source('SFO Museum · Painted Wings','https://www.sfomuseum.org/about/press-releases/painted-wings-history-airline-identity-now-view-sfo')]),
      make('digital-airports','공항과 디지털 여정','Airports and Digital Passenger Journeys',2000,'2000년대~현재',
        '공항의 안내가 표지판에서 화면과 사전 준비까지 이어진다.',
        '모바일 체크인과 탑승권에 더해 인천공항은 2023년 안면인식 기반 스마트패스를 도입했다.',
        '승객은 여러 접점에서 같은 여행 정보가 맞는지 확인하고, 직원은 지연과 인증 실패 같은 예외에 대응한다.',
        '탑승구 번호, 표지판, 앱, 전광판의 표현이 일치해야 다음 행동을 알아볼 수 있다.',
        '인천공항의 스마트패스와 업계 상호운용을 목표로 하는 IATA One ID는 동일한 시스템이 아니다.',
        '개인정보를 어떻게 쓰는지, 동의하지 않거나 인증이 실패했을 때 어떤 선택지가 있는지도 여정에 포함하자.',
        ['공항','체크인','여객 UX'],[source('인천국제공항 · 스마트패스','https://business.airport.kr/ap_ko/888/subview.do'),source('IATA · One ID','https://www.iata.org/en/programs/passenger/one-id')],{related:[{title:'공항 사인과 여객 동선',url:'?record=airport-wayfinding',reason:'앱과 전광판 이전에 공간의 안내 체계가 풀던 문제를 비교해요.'}]})
    ],
    design:[
      make('airport-wayfinding','공항 사인과 여객 동선','Airport Wayfinding',1979,'1979년 SFO 사례 · 오늘날까지',
        '표지판은 따로 놓인 그림이 아니라 다음 행동을 안내하는 시스템이다.',
        '샌프란시스코 국제공항의 1979년 소장 사진에는 복도 상부 표지에 항공사 이름과 게이트 번호가 함께 보인다.',
        '처음 온 승객은 체크인, 보안 검색, 탑승구까지 공간을 여러 단계에 걸쳐 이해해야 한다.',
        '방향 화살표, 번호, 픽토그램, 글자, 공간에 설치되는 위치의 관계를 살펴본다.',
        '물리 표지와 전광판, 앱에 같은 목적지 이름을 적용하면 서로 다른 접점을 연결할 수 있다.',
        '갈림길 전에 어디로 갈지 알려주고, 갈림길을 지난 뒤에는 맞게 왔는지 확인해 주는가?',
        ['사인','픽토그램','공항'],[source('SFO Museum · 공항 사인 소장 사진','https://collection.sfomuseum.org/objects/1762832019/'),source('미국 연방항공청 · 공항 안내 표지 지침','https://www.faa.gov/airports/resources/advisory_circulars/index.cfm/go/document.information/documentNumber/150_5360-12F')],{related:[{title:'공항과 디지털 여정',url:'?record=digital-airports',reason:'고정된 공간 안내가 앱과 실시간 화면으로 확장되며 달라진 점을 살펴봐요.'}]}),
      make('korea-travel','해외여행 자유화와 한국의 공항 문화','Korean Overseas Travel Liberalization',1989,'1989년 전후',
        '종이 탑승권과 신고서는 한국에서 해외여행이 어떤 경험이었는지 보여준다.',
        '국립항공박물관 디지털 컬렉션은 1989년 해외여행 자유화 이전의 여권 발급과 해외 출국 제약, 당시 공항 문화를 소개한다.',
        '공항에서 여행자뿐 아니라 배웅과 마중을 나온 사람들의 경험도 살펴볼 수 있다.',
        '탑승권, 봉투, 신고서, 김포공항 사진은 여행이 개인과 가족에게 어떤 사건이었는지 보여주는 단서다.',
        '종이 표와 신고서에 흩어진 날짜·좌석·노선 정보를 오늘날 모바일 여정의 표시 방식과 비교해 보자.',
        '어떤 정보가 화면으로 옮겨졌고, 어떤 정보는 제도의 변화로 사라졌는가?',
        ['1989 해외여행 자유화','김포공항','탑승권'],[source('국립항공박물관 · 해외여행 자유화와 공항 문화','https://collection.aviation.or.kr/collection/collectionGroupDetail.do?id=9'),kavi],{related:[{title:'공항과 디지털 여정',url:'?record=digital-airports',reason:'종이 표와 모바일 여행 접점에서 같은 정보를 어떻게 보여주는지 비교해요.'}]})
    ],
    brands:[
      make('pan-am','Pan Am의 클리퍼 포스터','Pan Am’s Clipper Posters',1938,'1930년대 후반',
        '수상비행정을 낯선 기계가 아니라 바다를 건너는 익숙한 여행처럼 보여주었다.',
        '팬암은 태평양의 항공우편 노선을 여객 서비스로 넓혔다. 하와이 광고 포스터는 Honolulu Clipper를 열대 항구의 수면 위에 배치한다.',
        '포스터는 목적지와 이동 경험에 관심을 가진 잠재 여행객에게 읽힐 수 있다. 광고만으로 실제 여행객 구성 전체를 알 수는 없다.',
        '흰색 기체, 작은 배, 항구와 하와이라는 큰 지명이 한 화면에서 새로운 교통수단과 익숙한 풍경을 이어준다.',
        '물에서 이착륙하는 기체와 경유지, 기내 식사와 휴식 공간이 포스터 밖의 실제 여정을 구성했다.',
        '로고뿐 아니라 이름, 광고, 실제 서비스가 같은 약속을 전달하는지 비교해 보자.',
        ['팬암','Pan Am','대양 여행','포스터'],[loc,flying],{asset:panAsset,related:[{title:'수상비행정과 대양 횡단',url:'?record=flying-boats',reason:'포스터가 약속한 여행을 가능하게 한 기체와 노선의 구조를 읽어요.'}]})
    ]
  };
})();
