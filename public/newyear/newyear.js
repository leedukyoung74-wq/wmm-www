/* 2027 새해 인사 카드. 정해진 인사말과 이름만 담는다: 회사 이름의 화면에 아무 글이나 실어 보내지 못하게. 외부 접속·저장 없음 */
(function(){'use strict';
var KIND=[
 {n:'감사 인사',h:'새해 복 많이 받으세요',m:'지난 한 해 보내 주신 믿음에 감사드립니다.\n2027년, 하시는 일마다\n좋은 결실이 함께하기를 바랍니다.'},
 {n:'사업 파트너',h:'새해에도 함께합니다',m:'함께 걸어온 시간에 감사드립니다.\n새해에도 든든한 동반자로\n더 넓은 세계를 함께 열어 가겠습니다.'},
 {n:'가족·지인',h:'새해 복 많이 받으세요',m:'건강과 웃음이 가득한\n한 해 보내시기를 바랍니다.\n늘 마음으로 응원합니다.'},
 {n:'English',en:1,h:'Happy New Year 2027',m:'Thank you for your trust this past year.\nWe wish you health, success\nand new horizons in 2027.'}];
var $=function(q){return document.querySelector(q)},root=document.documentElement,recv=NY.card;
var clean=function(s,n){return String(s==null?'':s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g,'').replace(/https?:|www\.|\/\//gi,'').replace(/\s+/g,' ').trim().slice(0,n)};
function enc(o){return btoa(unescape(encodeURIComponent(JSON.stringify([o.k,o.t,o.f])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function dec(s){try{var a=JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));return{k:KIND[a[0]]?+a[0]:0,t:clean(a[1],20),f:clean(a[2],24)}}catch(e){return{k:0,t:'',f:''}}}
function toLine(t,en){return en?'Dear '+t:/께$/.test(t)?t:/(님|분|여러분)$/.test(t)?t+'께':/(대표|회장|사장|부사장|전무|상무|이사|부장|차장|과장|대리|팀장|실장|원장|소장|교수|박사|선생|변호사|회계사|목사|위원|위원장|의원|장관|대사|감독|작가|기자)$/.test(t)?t+'님께':t+' 님께'}
function draw(o){var K=KIND[o.k],en=!!K.en,t=$('.to'),f=$('.from');$('.card').lang=en?'en':'ko';$('.words h1').textContent=K.h;$('.msg').textContent=K.m;
 t.hidden=!o.t;t.textContent=o.t?toLine(o.t,en):'';f.hidden=!o.f;f.textContent=o.f?(en?o.f:o.f+' 드림'):'';
 $('.home').textContent=en?'Visit the WMM website':'WMM 홈페이지 들어가기';$('.home').href=en?'/?lang=en':'/';$('.again').textContent=en?'Send your own greeting':'나도 새해 인사 보내기'}
var now={k:0,t:'',f:''};
if(recv){now=dec(NY.data);draw(now);if(KIND[now.k].en)document.documentElement.lang='en'}
else{
 $('.only-wide').remove();var box=$('.kinds');KIND.forEach(function(K,i){var l=document.createElement('label'),r=document.createElement('input'),s=document.createElement('span');r.type='radio';r.name='kind';r.value=i;r.checked=!i;s.textContent=K.n;l.append(r,s);box.append(l)});
 try{$('#f-from').value=localStorage.getItem('wmm.ny.from')||''}catch(e){}
 var read=function(){now={k:+document.querySelector('.kinds input:checked').value,t:clean($('#f-to').value,20),f:clean($('#f-from').value,24)};draw(now)};
 $('.panel').addEventListener('input',function(){read();$('.say').textContent=''});read();
 var link=function(){return location.origin+'/newyear/#c='+enc(now)},say=function(s){$('.say').textContent=s};
 var words=function(){var K=KIND[now.k];return(now.t?toLine(now.t,K.en)+'\n':'')+K.h+(now.f?'\n'+now.f+(K.en?'':' 드림'):'')};
 var copy=function(s){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(s).catch(function(){return old(s)});return old(s)};
 var old=function(s){return new Promise(function(ok,no){var a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();var r=document.execCommand('copy');a.remove();r?ok():no()})};
 var need=function(){read();if(now.f)return true;say('보내는 분을 적어 주세요.');$('#f-from').focus();return false};
 $('.panel').addEventListener('submit',function(e){e.preventDefault();if(!need())return;try{localStorage.setItem('wmm.ny.from',now.f)}catch(x){}
  var phone=matchMedia('(pointer:coarse)').matches;
  if(phone&&navigator.share)navigator.share({text:words(),url:link()}).then(function(){say('보냈습니다. 새해 복 많이 받으세요.')},function(x){if(x&&x.name!=='AbortError')paste()});else paste()});
 var paste=function(){copy(words()+'\n'+link()).then(function(){say(matchMedia('(pointer:coarse)').matches?'인사말을 복사했습니다. 카톡 대화창에 붙여 넣으세요.':'복사했습니다. 카톡 대화창에서 Ctrl+V를 누르세요.')},function(){say('복사하지 못했습니다. 다시 눌러 주세요.')})};
 $('.copy').addEventListener('click',function(){if(need())copy(link()).then(function(){say('카드 주소를 복사했습니다.')},function(){say('복사하지 못했습니다.')})})}
addEventListener('hashchange',function(){if(location.hash.indexOf('#c=')===0)location.reload()});
/* 금빛 먼지 */
var c=$('.dust'),g=c.getContext('2d');if(!g||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var W,H,P=[],size=function(){var d=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0)};size();addEventListener('resize',size);
for(var i=0;i<46;i++)P.push({x:Math.random(),y:Math.random(),r:.4+Math.random()*1.3,v:.006+Math.random()*.016,p:Math.random()*6.3});
var last=0;(function tick(t){if(!document.hidden){var s=Math.min(.05,(t-last)/1000||0);last=t;g.clearRect(0,0,W,H);P.forEach(function(p){p.y-=p.v*s;if(p.y<-.02){p.y=1.02;p.x=Math.random()}var a=(.25+.35*Math.sin(t/1300+p.p))*Math.min(1,t/4000);if(a>0){g.globalAlpha=a;g.fillStyle='#F4DCA2';g.beginPath();g.arc((p.x+Math.sin(t/5200+p.p)*.012)*W,p.y*H,p.r,0,6.3);g.fill()}})}requestAnimationFrame(tick)})(0);
})();
