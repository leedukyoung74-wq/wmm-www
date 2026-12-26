/* WMM 첫 화면: 밤의 지구와 금빛 고리, 중앙 로고 메달. 화면 픽셀 그대로 실시간으로 그린다. 외부 도구 없음.
   지구 자료: NASA Black Marble 2016 · Blue Marble. 움직임 줄이기·멈춤 단추를 따르고, WebGL2 가 없으면 그림을 그대로 둔다. */
(function () {
  'use strict';
  var root = document.documentElement, stage = document.querySelector('.w-stage'), hero = document.querySelector('.w-hero'), button = document.querySelector('.w-still'), core = document.querySelector('.w .core');
  if (!stage || !hero || !button) return;
  var calm = matchMedia('(prefers-reduced-motion:reduce)'), save = (navigator.connection || {}).saveData, flies = CSS.supports('animation-timeline:view()');
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); }, ease = function (a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, mix = function (a, b, t) { return a + (b - a) * t; };
  var still = function () { return calm.matches || root.classList.contains('still'); }, D = Math.PI / 180, mouse = { x: 0, y: 0, tx: 0, ty: 0 }, scenes = [], raf = 0, last = 0;

  var VERT = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var METAL = [
    'vec3 studio(vec3 d){',                                       // 촬영장 조명: 넓은 등 셋과 어두운 벽
    ' float a=smoothstep(.10,.55,d.y)*smoothstep(1.,.62,d.y)*smoothstep(-.9,.1,d.x+.4);',
    ' float b=smoothstep(.60,.98,d.x+.25*d.y)*.9; float c=smoothstep(.72,.99,-d.x-.12*d.y)*.55; float f=smoothstep(-.2,-.95,d.y)*.16;',
    ' return vec3(1.,.985,.95)*(a*.72+b*.85+c*.9)+vec3(.05,.047,.042)+f*vec3(.5,.42,.3);}',
    'vec3 gold(vec3 n,vec3 v,float k){vec3 r=reflect(-v,n);float fr=pow(1.-clamp(dot(n,v),0.,1.),5.);vec3 f0=mix(vec3(.95,.765,.485),vec3(1.),fr*.6);',
    ' vec3 e=studio(r)*.5+studio(normalize(r+vec3(.16,.12,0.)))*.25+studio(normalize(r-vec3(.14,.10,0.)))*.25;float df=clamp(dot(n,normalize(vec3(-.35,.35,.85))),0.,1.);vec3 g=f0*(e*k*.95+.36*df*df*k+.045);return 1.-exp(-g*1.25);}'].join('\n');

  var EARTH = '#version 300 es\nprecision highp float;\nuniform vec2 c;uniform float R,fade,spin,ringA,now;uniform vec2 geo;uniform mat3 M;uniform vec2 px;uniform sampler2D night,land,cloud,word,kn,kl;uniform float zoom;out vec4 o;\nconst float PI=3.14159265,C=7.5,RO=1.36,RI=1.315,H=.118;\n' + METAL + '\n' + [
    'struct Hit{float t;int kind;vec3 n,at,rd;};',                    // 고리: 두께가 있는 짧은 원통. 닿는 곳 찾기(가벼움)와 빛 셈(무거움)을 나눈다
    'Hit touch(vec2 p){',
    ' vec3 ro=M*vec3(0.,0.,C),rd=normalize(M*vec3(p,-C));Hit H0=Hit(1e9,0,vec3(0.),vec3(0.),rd);vec2 q=ro.xz,d=rd.xz;float A=dot(d,d),B=dot(q,d);',
    ' float h=B*B-A*(dot(q,q)-RO*RO);if(h<=0.)return H0;float t=(-B-sqrt(h))/A;vec3 w=ro+rd*t;if(abs(w.y)<H)H0=Hit(t,1,vec3(w.x,0.,w.z)/RO,w,rd);',
    ' h=B*B-A*(dot(q,q)-RI*RI);if(h>0.){t=(-B+sqrt(h))/A;w=ro+rd*t;if(abs(w.y)<H&&t<H0.t)H0=Hit(t,2,-vec3(w.x,0.,w.z)/RI,w,rd);}',
    ' float y=ro.y>0.?H:-H;t=(y-ro.y)/rd.y;w=ro+rd*t;float l=dot(w.xz,w.xz);if(t>0.&&t<H0.t&&l<RO*RO&&l>RI*RI)H0=Hit(t,3,vec3(0.,sign(y),0.),w,rd);return H0;}',
    'vec3 metal(Hit k){float ink=0.;vec3 nn=k.n;',
    ' if(k.kind==1){float edge=smoothstep(H*.80,H,abs(k.at.y));nn=normalize(k.n+vec3(0.,sign(k.at.y)*edge*.9,0.));float ang=atan(k.at.x,k.at.z)/(2.*PI)+.5+spin;vec2 uv=vec2(ang*2.,.5-k.at.y/(2.*H));float lod=log2(max(1.,float(textureSize(word,0).x)*2./(2.*PI*RO*R)));',
    '  ink=textureLod(word,uv,lod).r;if(edge<.99&&abs(k.at.y)<H*.62){vec2 e=vec2(1.6/vec2(textureSize(word,0)));float gx=textureLod(word,uv+vec2(e.x,0.),lod).r-ink,gy=textureLod(word,uv+vec2(0.,e.y),lod).r-ink;vec3 tg=vec3(k.n.z,0.,-k.n.x);nn=normalize(nn+(-tg*gx+vec3(0.,gy,0.))*1.1);}}',
    ' vec3 col=gold(nn*M,normalize(-k.rd*M),k.kind==2?.5:1.);col=mix(col,vec3(.055,.043,.026),ink*.93);return k.kind==2?col*.62:col;}',
    'float look(sampler2D s,vec2 uv,vec2 dx,vec2 dy){return textureGrad(s,uv,dx,dy).r;}',
    'void main(){vec2 p=(gl_FragCoord.xy-c)/R;float r=length(p);vec4 acc=vec4(0.);if(r>1.72){o=acc;return;}',
    ' vec3 ro=vec3(0.,0.,C),rd=normalize(vec3(p,-C));float b=dot(ro,rd),h=b*b-(C*C-1.);float near=1e9;vec3 col=vec3(0.);float al=0.;float lim=sqrt(C*C/(C*C-1.));',
    ' vec3 sun=normalize(vec3(.80,.42,-.42));vec2 pn=r>0.?p/r:vec2(0.);float side=dot(vec3(pn,0.),sun);',
    ' vec3 N=vec3(0.,0.,1.);if(h>0.){near=-b-sqrt(h);N=ro+rd*near;}else N=normalize(vec3(p/lim,0.));',
    ' {float ct=cos(geo.y),st=sin(geo.y);float y=N.y*ct+N.z*st,z=-N.y*st+N.z*ct;float la=asin(clamp(y,-1.,1.)),lo=atan(N.x,z)+geo.x;vec2 uv=vec2(lo/(2.*PI)+.5,.5-la/PI);vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);',
    '  if(h>0.){float L=look(night,uv,dx*.8,dy*.8),sz=log2(max(length(dx)*float(textureSize(night,0).x),1.)),top=log2(float(textureSize(night,0).x)),g=textureLod(night,uv,max(sz+2.8,top-9.1)).r,G=textureLod(night,uv,top-6.4).r,a=look(land,uv,dx,dy),k=look(cloud,uv,dx,dy)*(1.-zoom);if(zoom>.001){vec2 q=vec2((lo-floor(lo/(2.*PI)+.5)*2.*PI)*180./PI-115.,46.-la*180./PI)/vec2(30.,18.);vec2 m=smoothstep(vec2(0.),vec2(.12,.2),q)*smoothstep(vec2(1.),vec2(.88,.8),q);float w=m.x*m.y*zoom;if(w>0.){vec2 ex=dx*vec2(12.,10.),ey=dy*vec2(12.,10.);float n1=textureGrad(kn,q,ex*.75,ey*.75).r,ks=float(textureSize(kn,0).x),gl=textureLod(kn,q,log2(max(length(ex)*ks*9.,ks*.004))).r;L=mix(L,n1,w);g=mix(g,gl*.55,w);G=mix(G,G*.35,w);a=mix(a,textureGrad(kl,q,ex,ey).r*.62,w);}}float d=dot(N,sun),dl=pow(clamp((d+.02)/.55,0.,1.),1.35),nk=mix(1.-.93*smoothstep(-.05,.30,d),1.,zoom),Z=N.z;',
    '   vec3 amber=vec3(1.,.66,.27),hot=vec3(1.,.90,.68);vec3 e=(vec3(1.,.95,.86)*(.020+.30*a)+mix(amber,hot,L*L)*L*mix(3.1,1.35,zoom)+amber*(g*mix(1.15,.55,zoom)+G*.55*(1.-zoom*.7)))*nk*(.36+.64*Z);e+=(vec3(1.,.96,.90)*(a*.95+.03)+k*.62*vec3(1.,.98,.95))*dl*.72*(1.-zoom);',
    '   float rim=pow(clamp(1.-Z,0.,1.),4.)*(.16+clamp(d+.55,0.,1.));e+=vec3(1.,.87,.62)*rim*.62;col=1.-exp(-e*1.55);al=clamp((lim-r)*R/1.2,0.,1.);}',
    ' }',
    ' float halo=exp(-max(r-lim,0.)*17.)*(.06+.62*pow(clamp(side*.5+.5,0.,1.),2.2))*step(lim-.004,r)+exp(-max(r-lim,0.)*5.)*.05*step(lim-.004,r);acc=vec4(col*al+vec3(1.,.85,.58)*halo*(1.-al)*.55,max(al,0.));',
    ' if(ringA>.001&&r<1.70){float e=.36/R;Hit k0=touch(p+vec2(-e,-e*.4)),k1=touch(p+vec2(e*.4,-e)),k2=touch(p+vec2(e,e*.4)),k3=touch(p+vec2(-e*.4,e));',
    '  bvec4 on=bvec4(k0.kind>0&&k0.t<near,k1.kind>0&&k1.t<near,k2.kind>0&&k2.t<near,k3.kind>0&&k3.t<near);vec4 s=vec4(0.);',
    '  if(any(on)){if(all(on)&&k0.kind==k2.kind&&k1.kind==k3.kind&&k0.kind==k1.kind&&!(k0.kind==1&&abs(k0.at.y)>H*.80)){Hit k=touch(p);s=vec4(metal(k),1.);}else{if(on.x)s+=vec4(metal(k0),1.);if(on.y)s+=vec4(metal(k1),1.);if(on.z)s+=vec4(metal(k2),1.);if(on.w)s+=vec4(metal(k3),1.);s*=.25;}s*=ringA;acc=s+acc*(1.-s.a);}}',
    ' float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;acc.rgb=max(acc.rgb+g*(1.6/255.)*step(.002,acc.r+acc.g),0.);o=acc*fade;}'].join('\n');

  var PATHV = '#version 300 es\nin vec3 a;uniform vec2 px;out vec2 v;void main(){v=vec2(a.z,0.);gl_Position=vec4(a.xy/px*2.-1.,0.,1.);}';
  var PATHF = '#version 300 es\nprecision highp float;in vec2 v;uniform float now,k;out vec4 o;void main(){float f=fract(v.x-now*.16);float p=exp(-pow((f-.5)*9.,2.));float a=(.55+.45*p)*k;o=vec4(vec3(1.,.80,.46)*(a+p*.6*k),a);}';

  var COIN = '#version 300 es\nprecision highp float;\nuniform vec2 px;uniform mat3 M;uniform sampler2D mark;uniform float lit;out vec4 o;\nconst float C=6.,T=.075;\n' + METAL + '\n' + [
    'vec4 coin(vec2 p){vec3 ro=M*vec3(0.,0.,C),rd=normalize(M*vec3(p,-C));mat3 U=transpose(M);vec3 v=normalize(U*-rd);float t=(T-ro.z)/rd.z;vec3 w=ro+rd*t;float l=length(w.xy);',
    ' if(l<1.){vec2 uv=vec2(.5+w.x*.5/.955,.5-w.y*.5/.955);float inside=step(l,.955);float m=texture(mark,uv).r*inside;vec2 e=vec2(1.)/vec2(textureSize(mark,0))*1.5;float gx=(texture(mark,uv+vec2(e.x,0.)).g-texture(mark,uv-vec2(e.x,0.)).g)*inside,gy=(texture(mark,uv+vec2(0.,e.y)).g-texture(mark,uv-vec2(0.,e.y)).g)*inside;',
    '  float bev=smoothstep(.965,1.,l);vec3 n=normalize(vec3(-gx*1.5+w.x*bev*.9,gy*1.5+w.y*bev*.9,1.));vec3 N=U*n;float df=clamp(dot(N,normalize(vec3(-.35+lit*.3,.65,.7))),0.,1.);vec3 R=reflect(-v,N);vec3 s=studio(R);',
    '  vec3 base=vec3(.050,.047,.042)+s*.10*vec3(1.,.9,.74);vec3 white=vec3(.93,.92,.89)*(.60+.52*df)+s*.12;vec3 c=mix(base,white,m);c=mix(c,gold(N,v,1.),smoothstep(.958,.966,l));return vec4(min(c,1.),1.);}',
    ' float A=dot(rd.xy,rd.xy),B=dot(ro.xy,rd.xy),h=B*B-A*(dot(ro.xy,ro.xy)-1.);if(h>0.){float q=(-B-sqrt(h))/A;vec3 g=ro+rd*q;if(abs(g.z)<=T){float ridge=sin(atan(g.y,g.x)*180.)*.22;vec3 n=normalize(vec3(g.xy,0.)+vec3(-g.y,g.x,0.)*ridge);return vec4(min(gold(U*n,v,1.),1.),1.);}}return vec4(0.);}',
    'void main(){vec2 p=(gl_FragCoord.xy-px*.5)/(px.x*.5)*1.13;vec4 s=vec4(0.);float e=1.13/(px.x*.5);for(int i=0;i<4;i++)s+=coin(p+(vec2(float(i&1),float(i>>1))-.5)*.5*e);s*=.25;o=s;}'].join('\n');

  function open(canvas) {
    var gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false }); if (!gl) return null;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); var any = gl.getExtension('EXT_texture_filter_anisotropic');
    return {
      gl: gl,
      program: function (v, f) {
        var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
        gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); var u = {}; return { p: p, u: function (n) { return n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n)); } };
      },
      texture: function (unit, src, format, wrap) {
        var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, format === 'r' ? gl.R8 : gl.RGBA8, format === 'r' ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (any) gl.texParameterf(gl.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      }
    };
  }
  function picture(url) { return fetch(url).then(function (r) { if (!r.ok) throw Error(url); return r.blob(); }).then(function (b) { return createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); }); }
  function turn(x, y, z) { var a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z); return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a]; }      // 열 우선. 화면 → 물체

  function earth() {
    var canvas = document.createElement('canvas'); canvas.className = 'w-gl'; canvas.setAttribute('aria-hidden', 'true'); var k = open(canvas); if (!k) return Promise.reject(Error('no webgl2'));
    var gl = k.gl, lens = stage.querySelector('.w-lens'), marks = [].slice.call(stage.querySelectorAll('.w-place')), big = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 8192 && Math.min(innerWidth, innerHeight) * devicePixelRatio > 900, q = 1, slow = 0, seen = true, spin = 0, close = 0, from = 0, len = 1, lon = 62, extra = 0, speed = 0, drag = null, W = 0, H = 0, cx = 0, cy = 0, R = 1, P, L, buf, path;
    var base = '/media/earth/';
    function letters() {
      var c = document.createElement('canvas'); c.width = big ? 8192 : 4096; c.height = c.width / 32; var g = c.getContext('2d'), s = 'WORLD MAKING MEMBERS   ·   FIND   ·   PREPARE   ·   BUILD   ·   GIVE   ·   '; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.font = '700 ' + c.height * .56 + 'px "WMM Nexon Lv1",sans-serif'; if ('letterSpacing' in g) g.letterSpacing = c.height * .06 + 'px';
      var w = g.measureText(s).width; g.save(); g.scale(c.width / w, 1); g.fillText(s, 0, c.height * .53); g.restore(); return c;
    }
    return Promise.all([picture(base + (big ? 'night-8k.webp' : 'night-4k.webp')), picture(base + 'land-4k.webp'), picture(base + 'cloud-3k.webp'), document.fonts.load('700 40px "WMM Nexon Lv1"', 'WMM')]).then(function (x) {
      P = k.program(VERT, EARTH); L = k.program(PATHV, PATHF); k.texture(0, x[0], 'r', true); k.texture(1, x[1], 'r', true); k.texture(2, x[2], 'r', true); k.texture(3, letters(), 'r', true); x[0].close && x.slice(0, 3).forEach(function (i) { i.close(); });
      buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); path = gl.createBuffer();
      gl.useProgram(P.p); ['night', 'land', 'cloud', 'word', 'kn', 'kl'].forEach(function (n, i) { gl.uniform1i(P.u(n), i); }); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      picture(base + (big ? 'korea-night-7k.webp' : 'korea-night-3k.webp')).then(function (i) { return picture(base + 'korea-land-3k.webp').then(function (j) { k.texture(4, i, 'r', false); k.texture(5, j, 'r', false); i.close(); j.close(); close = 1; wake(); }); }).catch(function () {});
      lens.before(canvas); size(); addEventListener('resize', size); if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) wake(); }).observe(stage);
      stage.addEventListener('pointerdown', function (e) { if (e.target.closest('a,button') || e.button) return; drag = { x: e.clientX, id: e.pointerId }; speed = 0; stage.classList.add('held'); });
      addEventListener('pointermove', function (e) { if (!drag || e.pointerId !== drag.id) return; var d = (drag.x - e.clientX) / Math.max(1, R / q / dpr()) * 57; extra += d; speed = d * 30; drag.x = e.clientX; wake(); }); ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function () { drag = null; stage.classList.remove('held'); }); });
      return scene;
    });
    function dpr() { return Math.min(devicePixelRatio || 1, 2.5); }
    function size() { var s = lens.getBoundingClientRect(), t = stage.getBoundingClientRect(), z = dpr() * q; W = canvas.width = Math.round(canvas.clientWidth * z); H = canvas.height = Math.round(canvas.clientHeight * z); var w = lens.offsetWidth; cx = (lens.offsetLeft) * z; cy = H - lens.offsetTop * z; R = w / 2.84 * z; from = hero.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(stage).top) || 0); len = hero.offsetHeight - stage.offsetHeight; wake(); }
    function spot(la, lo, up, V) { var a = la * D, b = lo * D - V.lon, x = Math.cos(a) * Math.sin(b), y0 = Math.sin(a), z0 = Math.cos(a) * Math.cos(b), c = Math.cos(V.lat), s = Math.sin(V.lat), y = y0 * c - z0 * s, z = y0 * s + z0 * c, f = 7.5 / (7.5 - z * up); return { x: V.x + x * up * f * V.R, y: V.y + y * up * f * V.R, z: z, hid: z < .02 && Math.hypot(x * up, y * up) < 1.0 }; }
    function scene(now, dt, quiet) {
      if (!seen || !W) return false;
      if (!quiet) { lon -= dt * 4.2; spin += dt * .012; if (!drag) { extra += speed * dt; speed *= Math.pow(.06, dt); } }
      var s = flies && !calm.matches ? clamp((scrollY - from) / Math.max(1, len), 0, 1) : 0, e = ease(.04, .66, s), go = ease(.02, .46, s), fade = 1, tall = H > W * 1.15;
      var now0 = ((lon + extra) % 360 + 540) % 360 - 180, gap = ((127.9 - now0) % 360 + 540) % 360 - 180;
      var V = { lon: (now0 + gap * go + mouse.x * (5 * (1 - e) + .10 * e)) * D, lat: (mix(27, 36.2, go) - mouse.y * 4 * (1 - e)) * D, x: mix(cx, W * (tall ? .5 : .66), e), y: mix(cy, H * (tall ? .66 : .55), e), R: R * Math.exp(Math.pow(e, 1.6) * Math.log((tall ? W * 1.5 : H) / (8.6 * D) / R)) };
      gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); var far = Math.ceil(V.R * 1.72), sx = Math.max(0, Math.floor(V.x - far)), sy = Math.max(0, Math.floor(V.y - far)); gl.enable(gl.SCISSOR_TEST); gl.scissor(sx, sy, Math.max(0, Math.min(W, Math.ceil(V.x + far)) - sx), Math.max(0, Math.min(H, Math.ceil(V.y + far)) - sy)); gl.useProgram(P.p); gl.uniform2f(P.u('c'), V.x, V.y); gl.uniform1f(P.u('R'), V.R); gl.uniform2f(P.u('geo'), V.lon, V.lat); gl.uniform1f(P.u('fade'), fade); gl.uniform1f(P.u('spin'), spin); gl.uniform1f(P.u('ringA'), 1 - ease(.12, .34, s)); gl.uniform1f(P.u('zoom'), close * ease(.45, .85, e));
      gl.uniformMatrix3fv(P.u('M'), false, turn((21 + mouse.y * 5) * D, mouse.x * 6 * D, (17 + mouse.x * 3) * D)); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      // 서울에서 런던까지: 대권을 따라 떠 있는 길
      var A = [37.55, 127], B = [51.5, -.12], v = function (p) { return [Math.cos(p[0] * D) * Math.cos(p[1] * D), Math.cos(p[0] * D) * Math.sin(p[1] * D), Math.sin(p[0] * D)]; }, a = v(A), b = v(B), w = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]), list = [], n = 90, thick = Math.max(1.1, V.R * .0032), pts = [], i;
      for (i = 0; i <= n; i++) { var t = i / n, sa = Math.sin((1 - t) * w) / Math.sin(w), sb = Math.sin(t * w) / Math.sin(w), x = a[0] * sa + b[0] * sb, y = a[1] * sa + b[1] * sb, z = a[2] * sa + b[2] * sb; pts.push(spot(Math.asin(z) / D, Math.atan2(y, x) / D, 1.004 + .17 * Math.sin(Math.PI * t), V)); }
      for (i = 0; i < n; i++) { var p = pts[i], r = pts[i + 1]; if (p.hid || r.hid) continue; var dx = r.x - p.x, dy = r.y - p.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l * thick, ny = dx / l * thick, u = i / n * 2, u2 = (i + 1) / n * 2; list.push(p.x + nx, p.y + ny, u, p.x - nx, p.y - ny, u, r.x + nx, r.y + ny, u2, r.x + nx, r.y + ny, u2, p.x - nx, p.y - ny, u, r.x - nx, r.y - ny, u2); }
      gl.disable(gl.SCISSOR_TEST); if (list.length) { gl.enable(gl.BLEND); gl.useProgram(L.p); gl.uniform2f(L.u('px'), W, H); gl.uniform1f(L.u('now'), now); gl.uniform1f(L.u('k'), 1 - ease(.3, .5, s)); gl.bindBuffer(gl.ARRAY_BUFFER, path); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STREAM_DRAW); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, list.length / 3); }
      var first = innerWidth > 800 ? 1 - ease(.04, .16, s) : 0; marks.forEach(function (m, j) { var o = spot((j ? B : A)[0], (j ? B : A)[1], 1.004, V), g = dpr() * q; m.style.transform = 'translate(' + (o.x / g).toFixed(1) + 'px,' + ((H - o.y) / g).toFixed(1) + 'px)'; m.style.opacity = clamp((o.z - .12) * 5, 0, 1) * (j ? first : Math.max(first, ease(.60, .72, s))); });
      if (!canvas.dataset.on) { canvas.dataset.on = 1; stage.classList.add('live'); document.documentElement.dataset.globe = 'on'; }
      // 느린 컴퓨터에서는 그리는 크기를 줄여 부드러움을 지킨다
      if (!quiet && dt > 0 && dt < .09) { slow = slow * .96 + (dt > .024 ? .04 : 0); if (slow > .7 && q > .7) { q = q > .85 ? .85 : .7; slow = 0; size(); } }
      return true;
    }
  }

  function medal() {
    var canvas = document.createElement('canvas'), image = core && core.querySelector('img'); if (!image) return Promise.reject(Error('no core')); canvas.className = 'w-medal'; canvas.setAttribute('aria-hidden', 'true'); var k = open(canvas); if (!k) return Promise.reject(Error('no webgl2')); var gl = k.gl, P, seen = false;
    return picture(image.getAttribute('src')).then(function (pic) {
      var c = document.createElement('canvas'), g; c.width = c.height = 1024; g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); var side = Math.max(pic.width, pic.height), w = pic.width / side * 1024, h = pic.height / side * 1024; g.drawImage(pic, (1024 - w) / 2, (1024 - h) / 2, w, h); var crisp = g.getImageData(0, 0, 1024, 1024); g.filter = 'blur(2.2px)'; g.drawImage(c, 0, 0); var soft = g.getImageData(0, 0, 1024, 1024); for (var i = 0; i < crisp.data.length; i += 4) crisp.data[i + 1] = soft.data[i];
      P = k.program(VERT, COIN); k.texture(0, crisp, 'rgba', false); var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.useProgram(P.p); image.after(canvas);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) wake(); }).observe(core); else seen = true; addEventListener('resize', wake);
      return function (now, dt, quiet) {
        if (!seen) return false; var z = Math.min(devicePixelRatio || 1, 2.5), n = Math.round(canvas.clientWidth * z); if (!n) return false; if (canvas.width !== n) canvas.width = canvas.height = n; gl.viewport(0, 0, n, n); var r = core.getBoundingClientRect(), mx = clamp((mouse.px - r.left - r.width / 2) / innerWidth * 2 || 0, -1, 1), my = clamp((mouse.py - r.top - r.height / 2) / innerHeight * 2 || 0, -1, 1), sway = quiet ? 0 : now;
        gl.uniform2f(P.u('px'), n, n); gl.uniform1f(P.u('lit'), mx); gl.uniformMatrix3fv(P.u('M'), false, turn((my * 16 + Math.sin(sway * .7) * 5) * D, (-mx * 26 + Math.sin(sway * .5) * 15) * D, 0)); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!core.classList.contains('live')) core.classList.add('live'); return true;
      };
    });
  }

  function frame(t) {
    raf = 0; var dt = last ? Math.min(.1, (t - last) / 1000) : 0, quiet = still(), more = false; last = t; mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 4); mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 4);
    scenes.forEach(function (s) { more = s(t / 1000, quiet ? 0 : dt, quiet) || more; }); if (more && !quiet) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
  addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || still()) return; mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; mouse.px = e.clientX; mouse.py = e.clientY; }, { passive: true });
  addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake);
  button.hidden = calm.matches; button.addEventListener('click', function () { button.setAttribute('aria-pressed', String(root.classList.toggle('still'))); wake(); }); calm.addEventListener('change', function () { button.hidden = calm.matches; wake(); });
  function begin() { if (save) return; [earth, medal].forEach(function (f) { try { f().then(function (s) { scenes.push(s); wake(); }).catch(function (e) { console.info('WMM 3D:', e.message); }); } catch (e) { console.info('WMM 3D:', e.message); } }); }
  if (document.readyState === 'complete') begin(); else addEventListener('load', begin);
})();
