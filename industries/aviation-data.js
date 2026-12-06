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
        '라이트 형제는 엔진 없는 비행기부터 시험했어요. 여러 번의 실험 끝에 1903년, 엔진을 달고 방향을 조종할 수 있는 비행에 성공했어요.',
        '두 형제는 먼저 엔진 없이 나는 글라이더를 시험했어요. 그다음 1903년 미국 키티호크에서 엔진으로 움직이는 비행기를 띄우고 조종하는 데 성공했어요.',
        '두 사람은 비행기를 직접 만들고 조종했어요. 기체를 바꿀 때마다 직접 날아보며 예상한 대로 움직이는지 확인했어요.',
        '글라이더와 초기 비행기의 사진을 나란히 봐요. 실험을 거치며 날개나 기체의 형태가 어떻게 달라졌는지 찾아볼 수 있어요.',
        '비행기를 앞으로 밀어 주는 힘이 필요했어요. 뜬 뒤에 자세와 방향을 조절하는 방법도 함께 풀어야 했어요.',
        '완성된 1903년 비행기부터 보면 처음에 무엇이 어려웠는지 놓치기 쉬워요. 이전 실험에서 안 되던 것과 다음에 바꾼 것을 한 가지씩 짝지어 보세요.',
        ['동력비행','글라이더','조종'],[source('Smithsonian · 1903 Wright Flyer 소장 기록','https://airandspace.si.edu/collection-objects/wright-1903-flyer/nasm_A19610048000')]),
      make('airmail','항공우편과 정기 노선','Airmail and Scheduled Services',1914,'1910~1920년대',
        '비행은 우편과 승객을 정해진 노선으로 나르면서 정기 서비스가 됐어요. 이제 사람들은 다음 비행편을 예상하고 이용할 수 있었어요.',
        '미국에서는 1914년 정해진 노선으로 승객을 나르는 서비스가 등장했어요. 1918년에는 우편을 비행기로 정기적으로 보내기 시작했어요.',
        '조종사는 날씨가 나쁘거나 앞이 잘 보이지 않아도 노선을 찾아야 했어요. 우편 당국과 민간 항공사는 비행이 일정하게 이어질 수 있도록 운송망을 만들었어요.',
        '노선표와 항공우편 봉투를 보면 비행기가 어디로 가고 우편물이 어디까지 닿았는지 알 수 있어요.',
        '지상 표지와 비행 경로를 표시하는 불빛은 조종사가 길을 찾도록 도왔어요. 이런 안내가 갖춰지면서 비행을 예정대로 운영하기 쉬워졌어요.',
        '우편을 한 번 빨리 보내는 것보다 다음 편도 일정대로 보낼 수 있는지가 중요했어요. 노선표를 보며 이용자가 출발과 도착을 얼마나 쉽게 예상할 수 있었는지 살펴보세요.',
        ['우편','노선','항로표지'],[source('Smithsonian · Air Mail','https://airandspace.si.edu/explore/stories/air-mail'),source('Smithsonian · Guiding Light: Airway Beacon Tower','https://airandspace.si.edu/stories/editorial/guiding-light-airway-beacon-tower'),source('Smithsonian · 상업 항공기 역사','https://airandspace.si.edu/explore/stories/evolution-commercial-airliner')]),
      make('flying-boats','수상비행정과 대양 횡단','Flying Boats and Ocean Crossings',1931,'1930~1940년대',
        '수상비행정은 물 위에서 뜨고 내리는 비행기예요. 팬암은 이 비행기로 태평양을 건너는 우편 노선을 열고, 뒤이어 승객도 태웠어요.',
        '팬암은 1935년 태평양 항공우편을 시작했어요. 이듬해인 1936년에는 태평양을 건너는 여객편도 운항하기 시작했어요.',
        '긴 항로를 운영하려면 조종사뿐 아니라 비행기를 점검하는 정비사도 필요했어요. 중간에 들르는 곳의 시설과 숙박을 맡은 사람들도 여행을 뒷받침했어요.',
        '팬암은 수상비행정에 클리퍼(Clipper)라는 이름을 붙였어요. 비행기 안에서 식사를 하고 침상에서 쉬는 경험도 대양을 건너는 여객선을 떠올리게 했어요.',
        '기체의 몸통이 물에 떠서 수면을 활주로로 쓸 수 있었어요. 중간에 머물 수 있는 곳이 여러 곳 마련돼야 먼 거리를 이어서 날 수 있었어요.',
        '수상비행정 자체는 낯설었지만, 식사나 침상은 여객선에서 익숙한 요소였어요. 잘 아는 여행 경험이 새로운 이동 수단을 이해하는 데 어떻게 도움이 됐는지 생각해 보세요.',
        ['플라잉 보트','태평양','장거리 노선'],[flying,source('Smithsonian · 팬암과 국제 민간 항공','https://airandspace.si.edu/explore/stories/pan-american-airways-international-commercial-aviation')],{
          related:[{title:'Pan Am의 클리퍼 포스터',url:'?record=pan-am',reason:'장거리 수상비행을 어떤 광고 이미지로 설명했는지 살펴봐요.'}]}),
      make('jet-age','제트 시대와 항공의 대중화','Jet Age and Mass Air Travel',1958,'1950년대 후반~20세기 말',
        '제트 여객기는 먼 곳까지 가는 시간을 줄였어요. 이후 노선이 늘고 요금 선택지가 달라지면서 더 많은 사람이 비행기를 탈 기회를 얻었어요.',
        '1950년대 후반 미국에서는 보잉 707과 더글러스 DC-8이 승객을 태우는 제트기 노선에 투입됐어요.',
        '여행객이 늘면서 항공편을 고르는 기준도 다양해졌어요. 빠른 도착을 우선할 수도, 요금이나 기내 서비스를 더 중요하게 볼 수도 있었어요.',
        '비행기 외관의 색과 무늬, 승무원 유니폼, 항공권, 광고를 나란히 보세요. 공항에서 기내까지 같은 항공사라는 인상을 어떻게 이어 갔는지 볼 수 있어요.',
        '제트 엔진은 비행시간을 바꿨어요. 공항에서는 더 많은 승객이 한꺼번에 오가기 시작하면서 사람을 맞이하고 탑승시키는 운영 방식도 달라졌어요.',
        '더 빠른 비행기가 생겼다고 곧바로 누구나 탈 수 있게 된 것은 아니에요. 목적지에 가는 노선이 있었는지, 감당할 만한 요금이었는지, 어떤 서비스를 이용할 수 있었는지도 함께 살펴보세요.',
        ['제트기','대중화','항공사 정체성'],[source('Smithsonian · 상업 비행 경험의 변화','https://airandspace.si.edu/explore/stories/evolution-commercial-flying-experience'),source('SFO Museum · Painted Wings','https://www.sfomuseum.org/about/press-releases/painted-wings-history-airline-identity-now-view-sfo')]),
      make('digital-airports','공항과 디지털 여정','Airports and Digital Passenger Journeys',2000,'2000년대~현재',
        '공항 안내는 표지판에서 끝나지 않아요. 출발 전 휴대폰으로 확인한 정보가 공항 전광판과 탑승구에서도 이어져야 해요.',
        '승객은 휴대폰으로 체크인하고 탑승권을 받을 수 있게 됐어요. 인천공항은 2023년에 얼굴을 인식해 본인을 확인하는 스마트패스를 도입했어요.',
        '승객은 앱과 공항 전광판을 오가며 출발 시간과 탑승구를 다시 확인해요. 공항 직원은 지연이 생기거나 얼굴 인식이 되지 않을 때도 승객을 안내해요.',
        '앱에 적힌 탑승구 이름과 번호가 공항 표지판, 전광판과 같아야 해요. 이름이 다르면 승객이 같은 곳을 가리키는지 다시 확인해야 해요.',
        '스마트패스는 인천공항에서 쓰는 본인 확인 서비스예요. 국제항공운송협회의 One ID는 여러 항공사와 공항이 같은 방식으로 승객의 신원을 확인할 수 있도록 하려는 별도의 구상이에요.',
        '개인정보를 어디에 쓰는지 먼저 알기 쉽게 설명해야 해요. 얼굴 인식에 동의하지 않거나 인식이 실패했을 때 어떻게 탑승할지도 처음부터 안내하는 게 중요해요.',
        ['공항','체크인','여객 UX'],[source('인천국제공항 · 스마트패스','https://business.airport.kr/ap_ko/888/subview.do'),source('IATA · One ID','https://www.iata.org/en/programs/passenger/one-id')],{related:[{title:'공항 사인과 여객 동선',url:'?record=airport-wayfinding',reason:'앱과 전광판 이전에 공간의 안내 체계가 풀던 문제를 비교해요.'}]})
    ],
    design:[
      make('airport-wayfinding','공항 사인과 여객 동선','Airport Wayfinding',1979,'1979년 SFO 사례 · 오늘날까지',
        '공항 표지판은 처음 온 사람도 다음에 어디로 가야 할지 알게 해줘요. 안내는 터미널 입구에서 탑승구까지 끊기지 않아야 해요.',
        '1979년 샌프란시스코 국제공항의 소장 사진을 보면 복도 위 표지판에 항공사 이름과 탑승구 번호가 함께 적혀 있어요.',
        '처음 공항에 온 승객은 체크인하는 곳, 보안 검색을 받는 곳, 비행기를 타는 곳을 차례로 찾아야 해요. 단계마다 필요한 정보가 달라요.',
        '화살표는 갈 방향을, 숫자는 탑승구를, 그림 기호는 화장실 같은 시설을 구별하게 해줘요. 표시 내용만큼 어느 위치에 붙이는지도 중요해요.',
        '표지판과 전광판, 휴대폰 앱이 같은 장소를 같은 이름으로 안내하면 서로 다른 곳에서 읽은 정보를 쉽게 연결할 수 있어요.',
        '갈림길 직전에 어디로 갈지 알려주나요? 방향을 틀고 나서도 맞게 왔는지 확인할 안내가 있는지 살펴보세요.',
        ['사인','픽토그램','공항'],[source('SFO Museum · 공항 사인 소장 사진','https://collection.sfomuseum.org/objects/1762832019/'),source('미국 연방항공청 · 공항 안내 표지 지침','https://www.faa.gov/airports/resources/advisory_circulars/index.cfm/go/document.information/documentNumber/150_5360-12F')],{related:[{title:'공항과 디지털 여정',url:'?record=digital-airports',reason:'고정된 공간 안내가 앱과 실시간 화면으로 확장되며 달라진 점을 살펴봐요.'}]}),
      make('korea-travel','해외여행 자유화와 한국의 공항 문화','Korean Overseas Travel Liberalization',1989,'1989년 전후',
        '1989년 이전 한국에서는 여권을 발급받고 해외로 나가는 데 제약이 많았어요. 그때의 종이 탑승권과 신고서를 보면 여행을 어떻게 준비했는지 알 수 있어요.',
        '국립항공박물관은 1989년 해외여행 자유화 이전에 여권 발급과 출국이 어떻게 제한됐는지 소개해요. 당시 사람들이 공항을 어떻게 이용했는지도 자료로 보여줘요.',
        '공항에 간 사람은 여행객만이 아니었어요. 배웅하러 온 가족이나 마중 나온 사람에게도 출발과 도착은 특별한 순간이었어요.',
        '탑승권, 봉투, 신고서와 김포공항 사진이 남아 있어요. 이런 물건과 사진을 보면 당시 공항 풍경과 여행을 준비한 사람들의 모습을 함께 읽을 수 있어요.',
        '종이 탑승권과 신고서에서 비행 날짜, 좌석, 노선 정보가 어디에 적혀 있는지 찾아보세요. 지금 휴대폰에서는 같은 정보가 어떤 화면에 나오는지 비교할 수 있어요.',
        '종이에 있던 정보가 모두 앱으로 옮겨간 건 아니에요. 화면에 남은 정보와 출국 절차가 바뀌면서 더는 요구하지 않는 정보를 나눠 보면 달라진 점이 보여요.',
        ['1989 해외여행 자유화','김포공항','탑승권'],[source('국립항공박물관 · 해외여행 자유화와 공항 문화','https://collection.aviation.or.kr/collection/collectionGroupDetail.do?id=9'),kavi],{related:[{title:'공항과 디지털 여정',url:'?record=digital-airports',reason:'종이 표와 모바일 여행 접점에서 같은 정보를 어떻게 보여주는지 비교해요.'}]})
    ],
    brands:[
      make('pan-am','Pan Am의 클리퍼 포스터','Pan Am’s Clipper Posters',1938,'1930년대 후반',
        '팬암의 하와이 포스터는 비행기를 낯선 기계보다 배처럼 친숙하게 보여줘요. 포스터 속 비행기는 하늘이 아니라 항구의 물 위에 있어요.',
        '팬암은 태평양 항공우편 노선을 승객을 태우는 노선으로 넓혔어요. 하와이 여행 포스터에는 열대 항구의 물 위에 떠 있는 호놀룰루 클리퍼가 등장해요.',
        '하와이에 가고 싶거나 바다를 건너는 새 여행 방식이 궁금한 사람이 눈여겨볼 만한 광고예요. 다만 포스터만으로 실제 승객이 누구였는지까지 알 수는 없어요.',
        '흰 비행기 옆에 작은 배가 있고 뒤로는 항구가 보여요. 그 위에 하와이라는 큰 글자를 놓아 낯선 비행기와 익숙한 항구 풍경을 한 장면으로 묶었어요.',
        '실제 여행에는 물에서 뜨고 내리는 비행기, 중간에 들르는 곳, 기내 식사와 쉴 공간이 필요했어요. 포스터는 그 경험 가운데 목적지와 물 위의 비행기를 앞세웠어요.',
        '포스터와 클리퍼라는 이름은 여객선을 떠올리게 해요. 실제로 기내에서 먹고 쉴 수 있었다는 점까지 함께 보면, 광고가 그린 여행을 항공사가 어떻게 뒷받침했는지 보여요.',
        ['팬암','Pan Am','대양 여행','포스터'],[loc,flying],{asset:panAsset,related:[{title:'수상비행정과 대양 횡단',url:'?record=flying-boats',reason:'포스터가 약속한 여행을 가능하게 한 기체와 노선의 구조를 읽어요.'}]})
    ]
  };
})();
