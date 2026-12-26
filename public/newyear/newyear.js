/* 2027 새해 인사 카드. 정해진 인사말과 이름만 담는다: 회사 이름의 화면에 아무 글이나 실어 보내지 못하게. 외부 접속·저장 없음 */
(function(){'use strict';
var KIND=[
 {n:'한국어',h:'새로운 시작, 더 큰 가능성.',m:['2027년 새해를 맞이하여 가정과 사업에 건강과 행복, 풍성한 결실이 함께하시기를 기원합니다.','새해에도 소중한 인연을 이어가며 더 큰 미래를 함께 만들어가기를 소망합니다.'],w:'새해 복 많이 받으십시오.',f:'이덕영 대표이사 드림'},
 {n:'English',en:1,h:'A new beginning, greater possibilities.',m:['As we welcome 2027, I wish you and your family health and happiness, and your business a year of abundant results.','I hope to continue our valued relationship and build a greater future together.'],w:'Happy New Year.',f:'Lee Duk Young, CEO'}];
var $=function(q){return document.querySelector(q)},root=document.documentElement,recv=NY.card;
var clean=function(s,n){return String(s==null?'':s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g,'').replace(/https?:|www\.|\/\//gi,'').replace(/\s+/g,' ').trim().slice(0,n)};
function enc(o){return btoa(unescape(encodeURIComponent(JSON.stringify([o.k,o.t])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function dec(s){try{var a=JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));return{k:a[0]===1?1:0,t:clean(a[1],20)}}catch(e){return{k:NY.k||0,t:''}}}
function toLine(t,en){return en?'Dear '+t:/께$/.test(t)?t:/(님|분|여러분)$/.test(t)?t+'께':/(대표|회장|사장|부사장|전무|상무|이사|부장|차장|과장|대리|팀장|실장|원장|소장|교수|박사|선생|변호사|회계사|목사|위원|위원장|의원|장관|대사|감독|작가|기자)$/.test(t)?t+'님께':t+' 님께'}
function draw(o){var K=KIND[o.k],en=!!K.en,t=$('.to');$('.card').lang=en?'en':'ko';$('.words h1').textContent=K.h;$('.m1').textContent=K.m[0];$('.m2').textContent=K.m[1];$('.wish').textContent=K.w;$('.who').textContent=K.f;
 t.hidden=!o.t;t.textContent=o.t?toLine(o.t,en):'';$('.home').textContent=en?'Visit the WMM website':'WMM 홈페이지 들어가기';$('.home').href='https://www.wmm-hoa.com/'+(en?'?lang=en':'')}
var now={k:0,t:''};
if(recv){$('.open').hidden=!NY.ask;now=dec(NY.data);draw(now);if(KIND[now.k].en)document.documentElement.lang='en'}
else{
 $('.only-wide').remove();var box=$('.kinds');KIND.forEach(function(K,i){var l=document.createElement('label'),r=document.createElement('input'),s=document.createElement('span');r.type='radio';r.name='kind';r.value=i;r.checked=!i;s.textContent=K.n;l.append(r,s);box.append(l)});
 var read=function(){now={k:+document.querySelector('.kinds input:checked').value,t:clean($('#f-to').value,20)};draw(now)};
 $('.panel').addEventListener('input',function(){read();$('.say').textContent=''});read();
 var link=function(){return location.origin+'/newyear/?v=3#c='+enc(now)},say=function(s){$('.say').textContent=s};
 var words=function(){var K=KIND[now.k];return(now.t?toLine(now.t,K.en)+'\n':'')+'HAPPY NEW YEAR 2027\n'+K.h+'\n'+K.w+'\n'+K.f};
 var copy=function(s){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(s).catch(function(){return old(s)});return old(s)};
 var old=function(s){return new Promise(function(ok,no){var a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();var r=document.execCommand('copy');a.remove();r?ok():no()})};
 $('.panel').addEventListener('submit',function(e){e.preventDefault();read();
  var phone=matchMedia('(pointer:coarse)').matches;
  if(phone&&navigator.share)navigator.share({text:words(),url:link()}).then(function(){say('보냈습니다. 다음 분 성함을 적으세요.')},function(x){if(x&&x.name!=='AbortError')paste()});else paste()});
 var paste=function(){copy(words()+'\n'+link()).then(function(){say(matchMedia('(pointer:coarse)').matches?'인사말을 복사했습니다. 카톡 대화창에 붙여 넣으세요.':'복사했습니다. 카톡 대화창에서 Ctrl+V를 누르세요.')},function(){say('복사하지 못했습니다. 다시 눌러 주세요.')})};
 $('.copy').addEventListener('click',function(){read();copy(link()).then(function(){say('카드 주소를 복사했습니다.')},function(){say('복사하지 못했습니다.')})})}
addEventListener('hashchange',function(){if(/^#(c=|send$|sender$)/.test(location.hash))location.reload()});
/* 금빛 먼지 */
var c=$('.dust'),g=c.getContext('2d');if(!g||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var W,H,P=[],size=function(){var d=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0)};size();addEventListener('resize',size);
for(var i=0;i<46;i++)P.push({x:Math.random(),y:Math.random(),r:.4+Math.random()*1.3,v:.006+Math.random()*.016,p:Math.random()*6.3});
var last=0;(function tick(t){if(!document.hidden){var s=Math.min(.05,(t-last)/1000||0);last=t;g.clearRect(0,0,W,H);P.forEach(function(p){p.y-=p.v*s;if(p.y<-.02){p.y=1.02;p.x=Math.random()}var a=(.25+.35*Math.sin(t/1300+p.p))*Math.min(1,t/4000);if(a>0){g.globalAlpha=a;g.fillStyle='#F4DCA2';g.beginPath();g.arc((p.x+Math.sin(t/5200+p.p)*.012)*W,p.y*H,p.r,0,6.3);g.fill()}})}requestAnimationFrame(tick)})(0);
})();
