/* 목차 지도. 위쪽 목차를 누르면 그 목차에 무엇이 있는지 한눈에 펼친다. 스크립트가 없거나 새 탭으로 열면 전처럼 그 쪽으로 간다. */
(function(){'use strict';
var R='https://radar.wmm-hoa.com';
var M=[
['WMM 홈','WMM home','/','WMM이 하는 일과 회사를 한곳에서 봅니다.','What WMM does and who we are, in one place.',[
 ['/#services','모든 서비스','All services','찾기, 준비, 제작, 나눔','Find, prepare, build, give back'],
 ['/#start','어떤 도움이 필요하세요?','What do you need?','상황에 맞는 곳으로 안내','Start from your situation'],
 ['/#network','온라인·오프라인 네트워크','Our network','서울과 런던, 세계로 잇는 길','Seoul, London and beyond'],
 ['/#future','다음 해와 위기 준비','Preparing ahead','내년 일정과 해외 위험','Next year and overseas risks'],
 ['/#letter','대표 인사말','A letter from the CEO','이덕영 대표가 드리는 말씀','From Lee Duk Young'],
 ['/#gcsme','GCSME 한국지사','GCSME Korea','영국 본사의 공식 한국지사','Official Korean branch'],
 ['/projects/','WMM + 컨소시엄','WMM + consortium','WMM이 직접 추진하는 사업','Projects WMM leads'],
 ['/foundation/','월드미라클메이커스','World Miracle Makers','준비 중인 공익 재단','A foundation in preparation'],
 ['/start/','처음 시작하기','First steps','하고 싶은 일 하나부터','Begin with one idea']]],
['한국 정부지원사업','Korean government support','/home','공고 찾기부터 서류, 발표, 정산까지 이어집니다.','From finding a notice to documents, pitch and settlement.',[
 ['/home#support-search','지금 신청할 수 있는 공고','Open notices','대상·지역·분야로 찾기','Search by region and field'],
 ['/support-map/','지역별 지원사업 지도','Support map','전국 17개 지역','17 regions of Korea'],
 ['/support-map/notices/','원문 대조 공고 목록','Checked notices','공식 원문으로 확인한 공고','Checked against the source'],
 ['/home#documents','심사위원이 읽는 순서','How reviewers read','문제·해결·성장·팀','Problem, solution, growth, team'],
 ['/home#preparation','무료 점검표와 초안','Free checklist and draft','로그인 없이 바로 쓰기','No sign-in needed'],
 ['/home#pitch','발표와 질의응답','Pitch and questions','발표 10분, 질문 5분','10 minutes, 5 of questions'],
 ['/home#budget','지원금 쓰는 곳','Using the grant','쓸 수 있는 것과 없는 것','What is allowed'],
 ['/home#next','선정 다음 단계','After selection','2차·3차 사업으로 잇기','Second and third programmes'],
 ['/home#global','해외 지원사업','Overseas programmes','수출바우처, 유럽, 국제기구','Vouchers, Europe, agencies'],
 ['/home#process','상담부터 정산까지','How we work','진행 순서','Step by step'],
 ['/home#membership','비용과 견적 비교','Cost','필요한 만큼만','Only what you need'],
 ['/home#request','상담 신청','Contact us','준비 중인 공고를 알려 주세요','Tell us your target']]],
['회사소개서','Company profile','/home-details','월드메이킹멤버스 주식회사를 소개합니다.','About World Making Members Co., Ltd.',[
 ['/home-details#overview','회사 개요','Overview','미션과 비전, 회사 정보','Mission, vision, facts'],
 ['/home-details#business','사업 영역','Business areas','네 가지 사업','Four areas'],
 ['/home-details#solutions','해외진출 서비스','Going overseas','진단, 영문 서류, 시장 검증','Assessment, papers, testing'],
 ['/home-details#services','프로젝트 분야','Project fields','에너지부터 콘텐츠까지','Energy to content'],
 ['/home-details#delivery','진행 방식','How we deliver','의뢰부터 성과 관리까지','Brief to follow-up'],
 ['/home-details#membership','멤버십과 파트너','Members and partners','WMM과 GCSME','WMM and GCSME'],
 ['/home-details#resources','자료 받기','Downloads','회사소개서와 절차 PDF','Company PDF files'],
 ['/home-details#request','문의','Enquiry','우리 기업에 맞는 범위부터','Start with your scope']]],
['비즈니스 스튜디오','Business Studio','/business-studio/','제안서, 웹사이트, 업무자동화를 만들어 드립니다.','Proposals, websites and automation, made for you.',[
 ['/business-studio/#services','만드는 것','What we make','기획, 제안서·PPT, 웹, 자동화','Plans, decks, web, automation'],
 ['/business-studio/#process','진행 과정','How it runs','진단부터 운영 개선까지','Assessment to improvement'],
 ['/business-studio/#contact','프로젝트 상담','Start a project','개선하고 싶은 업무 하나','One task to improve'],
 ['/projects/','WMM 본사 프로젝트','WMM projects','함께할 파트너 모집','Looking for partners']]],
['멤버십','Membership','/membership/','무료 M0부터 전략 파트너 M5까지 이어집니다.','From free M0 to strategic partner M5.',[
 ['/membership/#tiers','등급과 요금','Tiers and fees','M0부터 M5까지','M0 to M5'],
 ['/membership/#join','가입 방법','How to join','가입과 입금, 등급 열림','Sign up, pay, start'],
 ['/membership/#kit','멤버 카드와 태그','Member card and tag','멤버라는 표시','A sign of membership'],
 ['/membership/#give','이웃을 돕는 힘','Giving back','어띠즘 피아노 지원 계획','Autism piano plan'],
 ['/membership/#faq','자주 묻는 질문','Questions','가입 전에 확인','Before you join'],
 ['/membership/#apply','멤버십 가입 신청','Apply','메일로 바로 신청','Apply by email']]],
['GOV RADAR','GOV RADAR','/radar-entry/','193개국 정부 사업과 입찰을 한눈에 봅니다.','Government projects and tenders in 193 countries.',[
 [R+'/ko/','나라 찾기','Find a country','193개국 정부 사업','193 countries'],
 [R+'/ko/mdb/','입찰·마감 보드','Tenders and deadlines','각국 정부와 개발은행','Governments and banks'],
 [R+'/start/','맞춤 입찰 찾기','Tender finder','내 업종에 맞는 공고','Matched to your sector'],
 [R+'/ko/win/','입찰 수주 센터','Tender win centre','공고 전부터 낙찰까지','Pre-tender to award'],
 [R+'/live/','실시간 세계 상황판','Live world board','분쟁, 재난, 감염병','Conflict, disaster, disease'],
 [R+'/ko/ready/','재난 대비센터','Preparedness','우리 집과 단체의 준비','Home and organisation'],
 [R+'/ko/pricing/','요금과 회원','Pricing','회원 등급과 주문','Membership and orders'],
 [R+'/ko/about/','GOV RADAR 소개','About GOV RADAR','어떻게 모으고 확인하나','How we collect and check']]],
['걸어온 길','Our history','/#wmm-global-history','2018년 설립부터 오늘까지의 기록입니다.','Our record since 2018.',[
 ['/#wmm-history-2018','2018','2018','서울에서 설립','Founded in Seoul'],
 ['/#wmm-history-2020','2020','2020','국제 기술·교육 협력','Technology and training'],
 ['/#wmm-history-2021','2021','2021','주식회사로 변경','Became a corporation'],
 ['/#wmm-history-2024','2024','2024','통신판매업 신고','Online business registered'],
 ['/#wmm-history-2025','2025','2025','스마트워터 산업 조사','Smart water research'],
 ['/#wmm-history-2026','2026','2026','GCSME 한국지사, GOV RADAR','GCSME Korea, GOV RADAR'],
 ['/global-network/','상세 연혁','Full history','국제협력과 산업 제안','Cooperation and proposals']]]];
var D=document,en=(D.documentElement.lang||'').indexOf('en')===0||/[?&]lang=en\b/.test(location.search),box,cur=-1,from,pushed=false,then;
function T(a,i){return a[en?i+1:i]}
function url(h){if(!en){return h.replace(/^\/home-details/,'/home-details?lang=ko')}
 if(h.indexOf(R)===0)return h.replace(R+'/ko/',R+'/en/').replace(/\/(start|live)\/$/,'/$1/en/');
 var p=h.split('#'),t=p[0]==='/business-studio/'?'/business-studio/en.html':p[0]==='/radar-entry/'?'/radar-entry/en/':/^\/(support-map|start|global-network)\//.test(p[0])?p[0]:p[0]+'?lang=en';return t+(p[1]?'#'+p[1]:'')}
function E(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function plain(p){return p.replace(/(index)?\.html$/,'').replace(/\/$/,'')||'/'}
function build(){box=E('dialog','wm');box.setAttribute('aria-label',en?'Menu map':'목차 지도');var top=E('div','wm-top'),tabs=E('div','wm-tabs'),x=E('button','wm-x',en?'Close':'닫기');tabs.setAttribute('role','tablist');x.type='button';x.onclick=function(){close()};
 M.forEach(function(m,i){var b=E('button','',T(m,0));b.type='button';b.setAttribute('role','tab');b.onclick=function(){show(i)};tabs.append(b)});
 top.append(tabs,x);var body=E('div','wm-body');body.setAttribute('role','tabpanel');box.append(top,body);D.body.append(box);
 box.addEventListener('cancel',function(e){e.preventDefault();close()});
 tabs.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();show((cur+d+M.length)%M.length);tabs.children[cur].focus()}});
 body.addEventListener('click',function(e){var a=e.target.closest('a');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;var u=new URL(a.href);
  if(u.origin===location.origin&&plain(u.pathname)===plain(location.pathname)){e.preventDefault();var id=u.hash.slice(1);close(function(){var t=id&&D.getElementById(id);if(t){var d=t.closest('details');if(d)d.open=true;history.pushState(null,'','#'+id);t.scrollIntoView()}else scrollTo(0,0)})}});
 addEventListener('resize',lines);if(D.fonts&&D.fonts.ready)D.fonts.ready.then(lines)}
function show(i){cur=i;var m=M[i],body=box.querySelector('.wm-body'),n=m[5].length,half=Math.ceil(n/2);body.textContent='';body.scrollTop=0;
 [].forEach.call(box.querySelectorAll('.wm-tabs button'),function(b,k){b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1;if(k===i){var p=b.parentNode;p.scrollLeft=b.offsetLeft-p.offsetLeft-(p.clientWidth-b.offsetWidth)/2}});
 var hub=E('div','wm-hub'),g=E('img');g.src='/media/earth/globe-map-720.webp';g.width=760;g.height=568;g.alt='';g.onload=lines;var go=E('a','wm-go',en?'Open this page':'이 쪽으로 가기');go.href=url(m[2]);var say=E('div','wm-say');say.append(E('h2','',T(m,0)),E('p','',T(m,3)),go);hub.append(g,say);
 var road=E('div','wm-road'),sides=[E('ul','wm-side a'),E('ul','wm-side b')];
 m[5].forEach(function(s,k){var r=k>=half?1:0,li=E('li'),a=E('a');li.style.setProperty('--i',k);a.href=url(s[0]);a.append(E('i'),E('b','',T(s,1)),E('span','',T(s,3)));li.append(a);sides[r].append(li);
  ['mouseenter','mouseleave','focusin','focusout'].forEach(function(t){li.addEventListener(t,function(){var p=box.querySelectorAll('.wm-line path')[k];if(p)p.classList.toggle('on',t==='mouseenter'||t==='focusin')})})});
 var sv=D.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('class','wm-line');sv.setAttribute('aria-hidden','true');road.append(sides[0],sides[1]);body.append(sv,hub,road);lines()}
function lines(){if(!box||!box.open)return;var sv=box.querySelector('.wm-line'),L=[].slice.call(box.querySelectorAll('.wm-side li'));if(!sv)return;var wide=getComputedStyle(sv).display!=='none';if(!wide)return;
 var b=box.querySelector('.wm-body').getBoundingClientRect(),g=box.querySelector('.wm-hub img').getBoundingClientRect(),cx=g.left+g.width/2-b.left,cy=g.top+g.height/2-b.top;
 /* 지구 위아래로 벗어난 점은 안쪽으로 당겨 둥글게 둘러싼다 */
 L.forEach(function(li){var q=li.getBoundingClientRect(),out=Math.max(0,Math.abs(q.top+q.height/2-b.top-cy)-g.height*.46);li.style.setProperty('--s',Math.min(g.width*.22,out*.55).toFixed(0)+'px')});
 L.forEach(function(li,k){var a=li.parentNode.classList.contains('a'),li2=li.getBoundingClientRect(),x=(a?li2.right-7:li2.left+7)-b.left,y=li2.top+li2.height/2-b.top,p=sv.children[k];if(!p){p=D.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('pathLength','1');p.style.setProperty('--i',k);sv.append(p)}
  p.setAttribute('d','M'+cx.toFixed(1)+' '+cy.toFixed(1)+'L'+x.toFixed(1)+' '+y.toFixed(1))})}
function open(i,a){if(!box)build();from=a;if(!box.open){box.showModal();D.documentElement.style.overflow='hidden';if(!pushed){try{history.pushState({wm:1},'');pushed=true}catch(e){}}}show(i);box.querySelectorAll('.wm-tabs button')[i].focus({preventScroll:true})}
function shut(){if(box&&box.open){box.close();D.documentElement.style.overflow='';if(from&&!then)from.focus({preventScroll:true})}var f=then;then=null;if(f)setTimeout(f,80)} /* 브라우저가 앞 위치를 되살린 다음에 움직인다 */
function close(f){then=f||null;if(pushed){pushed=false;history.back()}else shut()}
addEventListener('popstate',function(){pushed=false;if(box&&box.open)shut()});
addEventListener('pageshow',function(e){if(e.persisted&&box&&box.open)shut()});
D.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.gh-nav a,.gh-mnav a');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!window.HTMLDialogElement)return;var s=a.querySelector('[data-gh-ko]'),k=s?s.getAttribute('data-gh-ko'):'',i=M.findIndex(function(m){return m[0]===k});if(i<0)return;e.preventDefault();open(i,a)});
[].forEach.call(D.querySelectorAll('.gh-nav a,.gh-mnav a'),function(a){a.setAttribute('aria-haspopup','dialog')});
})();
