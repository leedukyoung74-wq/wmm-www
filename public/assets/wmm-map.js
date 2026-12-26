/* 목차 지도. '한국 정부지원사업'만 누르면 그 안에 무엇이 있는지 한눈에 펼친다. 나머지 목차는 바로 그 쪽으로 간다(대표 지시 2026-12-26 18:22, 18:24). 스크립트가 없거나 새 탭으로 열면 전처럼 그 쪽으로 간다. */
(function(){'use strict';
var M=[
['WMM 홈','WMM home','/'],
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
['회사소개서','Company profile','/home-details'],
['비즈니스 스튜디오','Business Studio','/business-studio/'],
['멤버십','Membership','/membership/'],
['GOV RADAR','GOV RADAR','/radar-entry/'],
['걸어온 길','Our history','/#wmm-global-history']],MAP=1;
var D=document,en=(D.documentElement.lang||'').indexOf('en')===0||/[?&]lang=en\b/.test(location.search),box,cur=-1,from,pushed=false,then;
function mine(a){var s=a.querySelector('[data-gh-ko]');return !!s&&s.getAttribute('data-gh-ko')===M[MAP][0]}
function T(a,i){return a[en?i+1:i]}
function url(h){if(!en){return h.replace(/^\/home-details/,'/home-details?lang=ko')}
 var p=h.split('#'),t=p[0]==='/business-studio/'?'/business-studio/en.html':p[0]==='/radar-entry/'?'/radar-entry/en/':/^\/(support-map|start|global-network)\//.test(p[0])?p[0]:p[0]+'?lang=en';return t+(p[1]?'#'+p[1]:'')}
function E(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function plain(p){return p.replace(/(index)?\.html$/,'').replace(/\/$/,'')||'/'}
function build(){box=E('dialog','wm');box.setAttribute('aria-label',en?'Menu map':'목차 지도');var top=E('div','wm-top'),tabs=E('nav','wm-tabs'),x=E('button','wm-x',en?'Close':'닫기');tabs.setAttribute('aria-label',en?'Main menu':'주 메뉴');x.type='button';x.onclick=function(){close()};
 M.forEach(function(m,i){var b=E('a','',T(m,0));b.href=url(m[2]);if(i===MAP)b.setAttribute('aria-current','true');tabs.append(b)});
 top.append(tabs,x);var body=E('div','wm-body');box.append(top,body);D.body.append(box);
 box.addEventListener('cancel',function(e){e.preventDefault();close()});
 box.addEventListener('click',function(e){var a=e.target.closest('a');if(a&&a.getAttribute('aria-current')==='true'){e.preventDefault();return}if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;var u=new URL(a.href);
  if(u.origin===location.origin&&plain(u.pathname)===plain(location.pathname)){e.preventDefault();var id=u.hash.slice(1);close(function(){var t=id&&D.getElementById(id);if(t){var d=t.closest('details');if(d)d.open=true;history.pushState(null,'','#'+id);t.scrollIntoView()}else scrollTo(0,0)})}});
 addEventListener('resize',lines);if(D.fonts&&D.fonts.ready)D.fonts.ready.then(lines)}
function show(i){cur=i;var m=M[i],body=box.querySelector('.wm-body'),n=m[5].length,half=Math.ceil(n/2);body.textContent='';body.scrollTop=0;
 var t=box.querySelector('.wm-tabs [aria-current]'),p=t.parentNode;p.scrollLeft=t.offsetLeft-p.offsetLeft-(p.clientWidth-t.offsetWidth)/2;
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
function open(i,a){if(!box)build();from=a;if(!box.open){box.showModal();D.documentElement.style.overflow='hidden';if(!pushed){try{history.pushState({wm:1},'');pushed=true}catch(e){}}}show(i);box.querySelector('.wm-go').focus({preventScroll:true})}
function shut(){if(box&&box.open){box.close();D.documentElement.style.overflow='';if(from&&!then)from.focus({preventScroll:true})}var f=then;then=null;if(f)setTimeout(f,80)} /* 브라우저가 앞 위치를 되살린 다음에 움직인다 */
function close(f){then=f||null;if(pushed){pushed=false;history.back()}else shut()}
addEventListener('popstate',function(){pushed=false;if(box&&box.open)shut()});
addEventListener('pageshow',function(e){if(e.persisted&&box&&box.open)shut()});
D.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.gh-nav a,.gh-mnav a');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!window.HTMLDialogElement)return;if(!mine(a))return;e.preventDefault();open(MAP,a)});
[].forEach.call(D.querySelectorAll('.gh-nav a,.gh-mnav a'),function(a){if(mine(a))a.setAttribute('aria-haspopup','dialog')});
})();
