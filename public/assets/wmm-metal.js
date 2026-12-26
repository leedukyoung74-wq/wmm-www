/* WMM 실시간 3D 장면 (2026-12-26). 쪽마다 주제에서 나온 물건 하나를 같은 금속과 같은 빛으로 그린다. 외부 도구 없음.
   쓰는 법: <div class="m3" data-scene="spiral|mono|cards|links|keys|tag|plates|radar" data-words="가|나" data-words-en="a|b"><img ...></div>
   spiral 지원사업: 고리가 위로 풀린 나선. 한 바퀴가 한 해이고, 같은 자리에서 위층은 다음 단계의 이름이 온다.
   mono 회사소개서: 화면 밖까지 나가는 WMM 글자(원본 로고의 외곽선 그대로) / cards 멤버십: 여섯 등급 카드 / links 프로젝트: 맞물린 두 고리 / keys 재단: 피아노 건반 / tag 멤버십: 멤버 태그 / plates 비즈니스 스튜디오: 네 가지 결과물이 도는 판 / radar GOV RADAR: 훑고 지나가는 레이더
   WebGL2 가 없거나 데이터 절약이면 안의 그림을 그대로 둔다. */
(function () {
  'use strict';
  var root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)'), save = (navigator.connection || {}).saveData, D = Math.PI / 180, clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); }, ease = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  var GOLD = [.95, .765, .485], INK = [.055, .043, .026], LOGO = '/images/wmm-logo-white.png';
  var VERT = '#version 300 es\nlayout(location=0) in vec3 a;layout(location=1) in vec3 n;layout(location=2) in vec3 t;uniform mat3 M;uniform vec3 at;uniform vec2 f,shift;out vec3 vn,vp,vt,vl;void main(){vec3 p=M*a+at;vn=M*n;vp=p;vt=t;vl=a;gl_Position=vec4(p.xy*f-shift*p.z,((-p.z-.5)/20.*2.-1.)*-p.z,-p.z);}';
  var FRAG = '#version 300 es\nprecision highp float;in vec3 vn,vp,vt,vl;uniform sampler2D word;uniform vec3 f0,ink,body,fog;uniform vec2 grow,near;uniform float rep,band,gloss,deep,dome;out vec4 o;\n' + [
    'vec3 studio(vec3 d){float a=smoothstep(.10,.55,d.y)*smoothstep(1.,.62,d.y)*smoothstep(-.9,.1,d.x+.4);float b=smoothstep(.60,.98,d.x+.25*d.y)*.9;float c=smoothstep(.72,.99,-d.x-.12*d.y)*.55;float f=smoothstep(-.2,-.95,d.y)*.16;return vec3(1.,.985,.95)*(a*.72+b*.85+c*.9)+vec3(.05,.047,.042)+f*vec3(.5,.42,.3);}',
    'float shade(float x,float z){return smoothstep(.36,.20,abs(x))*smoothstep(-.62,-.34,z);}',
    'void main(){if(vt.x>grow.y)discard;vec3 n=normalize(vn),v=normalize(-vp);if(dot(n,v)<0.)discard;vec2 uv=vec2(vt.x*rep,1.-vt.y);vec3 p1=dFdx(vp),p2=dFdy(vp);vec2 u1=dFdx(uv),u2=dFdy(uv);vec4 tx=texture(word,uv);vec2 px=1.5/vec2(textureSize(word,0));float gx=texture(word,uv+vec2(px.x,0.)).r-tx.r,gy=texture(word,uv+vec2(0.,px.y)).r-tx.r;float k=0.;',
    ' if(vt.z<.5&&deep>0.){k=tx.r;vec3 T=normalize(p1*u2.y-p2*u1.y),B=normalize(p2*u1.x-p1*u2.x);float s=sign(u1.x*u2.y-u2.x*u1.y);n=normalize(n+(T*gx+B*gy)*s*deep);if(band>.5){float e=smoothstep(.80,1.,abs(vt.y*2.-1.));n=normalize(n+vec3(0.,sign(vt.y-.5)*e*.8,0.));}}',
    ' if(vt.z<.5&&dome>0.)n=normalize(n+vec3(vt.xy-.5,0.)*dome);vec3 r=reflect(-v,n);float fr=pow(1.-clamp(dot(n,v),0.,1.),5.),df=clamp(dot(n,normalize(vec3(-.35,.45,.80))),0.,1.);vec3 e2=studio(r)*.5+studio(normalize(r+vec3(.16,.12,0.)))*.25+studio(normalize(r-vec3(.14,.10,0.)))*.25;',
    ' vec3 m=mix(f0,vec3(1.),fr*.6);vec3 g=m*(e2*.95+.50*df*df+.05);vec3 d=body*(df*.62+.10)+e2*(.035+.6*fr)*1.4;vec3 c=1.-exp(-mix(g,d,gloss)*2.15);',
    ' if(near.x+near.y>0.&&vl.y>.0){float s=max(near.x*shade(vl.x+.5-.13,-vl.z-.02),near.y*shade(vl.x-.5-.13,-vl.z-.02));c*=1.-.72*s;}if(near.x+near.y<0.||gloss>.5)c*=.35+.65*smoothstep(-.32,.02,vl.y);',
    ' c=mix(c,ink*(ink.r>.3?(.35+.8*df+e2*.4):vec3(1.)),k*.94);if(band>.5&&vt.z>.5&&vt.z<1.5)c*=.55;c*=1.-smoothstep(fog.x,fog.y,-vp.z)*fog.z;float a=1.;if(grow.x>0.)a=smoothstep(0.,.10,vt.x)*smoothstep(grow.x,grow.x-.16,vt.x);o=vec4(c*a,a);}'].join('\n');

  // ── 모양 ──
  function ribbon(turns, pitch, half, thick) { // 띠: 나선 또는 닫힌 고리
    var v = [], N = Math.round(turns * 260); function side(kx, ny, r0, y0, r1, y1, face) { var p0, p1; for (var i = 0; i <= N; i++) { var q = i / N * turns, a = q * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), y = (q - turns / 2) * pitch, A = [r0 * s, y + y0, r0 * c, kx * s, ny, kx * c, q, 0, face], B = [r1 * s, y + y1, r1 * c, kx * s, ny, kx * c, q, 1, face]; if (i) v.push(p0, p1, A, p1, B, A); p0 = A; p1 = B; } }
    var o = 1, n = 1 - thick; side(1, 0, o, -half, o, half, 0); side(-1, 0, n, -half, n, half, 1); side(0, 1, n, half, o, half, 2); side(0, -1, n, -half, o, -half, 3); return v;
  }
  function slab(w, h, R, d, b, lie, m) { // 모서리를 둥글린 판: 카드·메달·건반. lie: 눕혀서 윗면이 위를 본다
    var line = [], i, j, v = []; m = m || 10; [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].forEach(function (q) { for (i = 0; i <= m; i++) { var a = (q[2] + i / m * 90) * D; line.push([q[0] * (w / 2 - R), q[1] * (h / 2 - R), Math.cos(a), Math.sin(a)]); } });
    var prof = []; for (i = 0; i <= 5; i++) { var a = i / 5 * 90 * D; prof.push([b * (1 - Math.sin(a)), d / 2 - b * (1 - Math.cos(a)), Math.sin(a), Math.cos(a)]); } for (i = 5; i >= 0; i--) prof.push([prof[i][0], -prof[i][1], prof[i][2], -prof[i][3]]);
    function P(l, q, face, flat) { var x = l[0] + l[2] * (R - q[0]), y = l[1] + l[3] * (R - q[0]), z = q[1], n = flat ? [0, 0, flat] : [l[2] * q[2], l[3] * q[2], q[3]]; return lie ? [x, z, -y, n[0], n[2], -n[1], x / w + .5, y / h + .5, face] : [x, y, z, n[0], n[1], n[2], x / w + .5, y / h + .5, face]; }
    for (i = 0; i < line.length; i++) { var l = line[i], n = line[(i + 1) % line.length], C = [0, 0, 0, 0], z = [R, d / 2], y = [R, -d / 2]; v.push(P(C, z, 0, 1), P(l, prof[0], 0, 1), P(n, prof[0], 0, 1), P(C, y, 1, -1), P(n, prof[11], 1, -1), P(l, prof[11], 1, -1)); for (j = 0; j < 11; j++) { var A = P(l, prof[j], 2), B = P(n, prof[j], 2), E = P(l, prof[j + 1], 2), F = P(n, prof[j + 1], 2); v.push(A, E, B, B, E, F); } } return v;
  }
  var MONO = [[[-5796,8151,-5796,-2561,-7094,2949,-8228,-2059,-8313,-1685,-8381,-1309,-8432,-930,-8465,-548,-8482,-166,-8481,216,-8463,599,-8427,980,-8375,1359,-8305,1735,-8218,2108,-8115,2476,-7995,2839,-7859,3197,-7707,3548,-7539,3892,-7356,4228,-8681,4984,-8894,4588,-9090,4182,-9267,3768,-9426,3347,-9565,2919,-9686,2486,-9787,2047,-9868,1604,-9929,1158,-9971,710,-9992,261,-9993,-189,-9974,-639,-9935,-1087,-9876,-1534,-9798,-1977,-9699,-2416,-9581,-2850,-9444,-3279,-9288,-3701,-9113,-4116,-8919,-4522,-8708,-4920,-8479,-5307,-8233,-5684,-7971,-6050,-7692,-6403,-7065,-3637,-6046,-7961,-5634,-8258,-5207,-8534,-4766,-8787,-4312,-9017,-4312,9025,-4697,8831,-5073,8621,-5440,8394],[57,58,0,57,0,1,1,2,3,19,20,21,19,21,22,19,22,23,19,23,24,19,24,25,19,25,26,19,26,27,19,27,28,19,28,29,19,29,30,19,30,31,19,31,32,19,32,33,19,33,34,34,35,36,34,36,37,34,37,38,34,38,39,34,39,40,34,40,41,34,41,42,34,42,43,34,43,44,34,44,45,34,45,46,34,46,47,34,47,48,34,48,49,49,50,51,49,51,52,49,52,53,49,53,54,54,55,56,54,56,57,54,57,1,18,19,34,49,54,1,49,1,3,17,18,34,34,49,3,34,3,4,34,4,5,34,5,6,34,6,7,34,7,8,34,8,9,34,9,10,34,10,11,34,11,12,34,12,13,34,13,14,34,14,15,34,15,16,34,16,17]],[[-3042,9528,-3042,-9520,-2554,-9662,-2059,-9778,-1558,-9867,-1558,3685,76,-3251,1525,3143,1525,-9870,2025,-9781,2520,-9666,3008,-9525,3008,9533,2521,9672,2028,9787,1529,9877,47,3334,-1496,9885,-2018,9794,-2533,9674],[18,19,0,18,0,1,18,1,2,18,2,3,18,3,4,18,4,5,18,5,6,7,8,9,7,9,10,7,10,11,7,11,12,7,12,13,7,13,14,7,14,15,7,15,16,16,17,18,16,18,6,16,6,7]],[[4371,8988,4371,-8981,4756,-8784,5132,-8569,5499,-8338,5854,-8091,5854,1894,7057,-3211,8233,1980,8312,1615,8376,1246,8422,875,8453,502,8467,128,8464,-246,8445,-619,8409,-992,8357,-1362,8288,-1730,8204,-2095,8103,-2455,7987,-2810,7855,-3160,7707,-3504,7545,-3841,7368,-4171,8691,-4927,8902,-4534,9096,-4132,9271,-3721,9428,-3303,9566,-2879,9685,-2449,9785,-2014,9865,-1575,9925,-1133,9966,-689,9987,-243,9988,203,9969,649,9930,1094,9872,1536,9793,1975,9695,2411,9578,2841,9442,3266,9287,3685,9114,4096,8922,4499,8712,4893,8486,5277,8242,5651,7982,6013,7705,6364,7028,3374,5929,8043,5556,8306,5172,8552,4777,8779],[57,58,0,57,0,1,57,1,2,57,2,3,57,3,4,57,4,5,57,5,6,57,6,7,24,25,26,24,26,27,24,27,28,24,28,29,24,29,30,24,30,31,24,31,32,24,32,33,24,33,34,24,34,35,24,35,36,24,36,37,24,37,38,24,38,39,24,39,40,40,41,42,40,42,43,40,43,44,40,44,45,40,45,46,40,46,47,40,47,48,40,48,49,40,49,50,40,50,51,40,51,52,40,52,53,40,53,54,54,55,56,54,56,57,54,57,7,54,7,8,23,24,40,40,54,8,40,8,9,40,9,10,40,10,11,40,11,12,40,12,13,40,13,14,40,14,15,40,15,16,40,16,17,40,17,18,40,18,19,40,19,20,40,20,21,40,21,22,40,22,23]]];
  function plate(d, b) { // WMM 글자판: 외곽선을 세우고 모서리를 깎는다
    var v = []; MONO.forEach(function (m) {
      var p = [], n, i, k; for (i = 0; i < m[0].length; i += 2) p.push([m[0][i] / 1e4, m[0][i + 1] / 1e4]); n = p.length;
      var E = p.map(function (a, i) { var q = p[(i + 1) % n], x = q[1] - a[1], y = a[0] - q[0], l = Math.hypot(x, y); return [x / l, y / l]; }), V = p.map(function (a, i) { var e = E[(i + n - 1) % n], f = E[i], c = e[0] * f[0] + e[1] * f[1], x = e[0] + f[0], y = e[1] + f[1], l = Math.hypot(x, y) || 1, h = Math.min(2.2, 1 / Math.sqrt(Math.max(.05, (1 + c) / 2))); return { x: x / l * h, y: y / l * h, s: c > .97, n: [x / l, y / l] }; });
      function at(i, q, e, face) { var o = V[i], w = o.s ? o.n : E[e]; return [p[i][0] - o.x * q[0], p[i][1] - o.y * q[0], q[1], w[0] * q[2], w[1] * q[2], q[3], (p[i][0] - o.x * q[0]) / 2 + .5, (p[i][1] - o.y * q[0]) / 2 + .5, face]; }
      var prof = []; for (i = 0; i <= 3; i++) { var a = i / 3 * 90 * D; prof.push([b * (1 - Math.sin(a)), d / 2 - b * (1 - Math.cos(a)), Math.sin(a), Math.cos(a)]); } prof.push([0, -d / 2, 1, 0]);
      for (i = 0; i < m[1].length; i += 3) { var t = [m[1][i], m[1][i + 1], m[1][i + 2]], A = p[t[0]], B = p[t[1]], C = p[t[2]]; if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) < 0) t.reverse(); t.forEach(function (k) { v.push(at(k, [b, d / 2, 0, 1], k, 0)); }); }
      for (i = 0; i < n; i++) for (k = 0; k < 4; k++) { var j = (i + 1) % n, P = at(i, prof[k], i, 2), Q = at(j, prof[k], i, 2), R = at(i, prof[k + 1], i, 2), S = at(j, prof[k + 1], i, 2); v.push(P, R, Q, Q, R, S); }
    }); return v;
  }
  function mono(g, x, y, k) { MONO.forEach(function (m) { g.beginPath(); for (var i = 0; i < m[0].length; i += 2) g[i ? 'lineTo' : 'moveTo'](x + m[0][i] / 1e4 * k, y - m[0][i + 1] / 1e4 * k); g.closePath(); g.fill(); }); }
  function mul(A, B) { var o = [], c, k; for (c = 0; c < 3; c++) for (k = 0; k < 3; k++) o[c * 3 + k] = A[k] * B[c * 3] + A[3 + k] * B[c * 3 + 1] + A[6 + k] * B[c * 3 + 2]; return o; }
  function rx(a) { a *= D; var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, s, 0, -s, c]; } function ry(a) { a *= D; var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; } function rz(a) { a *= D; var c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; }
  function to(M, p, q) { return [M[0] * p[0] + M[3] * p[1] + M[6] * p[2] + q[0], M[1] * p[0] + M[4] * p[1] + M[7] * p[2] + q[1], M[2] * p[0] + M[5] * p[1] + M[8] * p[2] + q[2]]; }
  function mix(a, b, t) { return a.map(function (x, i) { return x + (b[i] - x) * t; }); }
  function load(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { no(Error(src)); }; i.src = src; }); }
  // ── 글자와 로고 ──
  function strip(words, ratio) { return function (g, W, H) { var s = words().join('   ·   ') + '   ·   '; g.textBaseline = 'middle'; g.font = '700 ' + H * .5 + 'px "WMM Nexon Lv1",sans-serif'; g.scale(W / g.measureText(s).width, 1); g.fillText(s, 0, H * .53); }; }
  function seal(logo, size) { return function (g, W, H) { var k = W * size / Math.max(logo.width, logo.height); g.imageSmoothingQuality = 'high'; g.drawImage(logo, (W - logo.width * k) / 2, (H - logo.height * k) / 2, logo.width * k, logo.height * k); }; }

  // ── 장면 ── make(words, logo) → { size, geo, tex, draw(state) → 그릴 것들 }
  var SCENES = {
    spiral: function (words) {
      var T = 3.15, P = .60; return { size: 3, geo: [ribbon(T, P, .15, .05)], tex: [[8192, 468, strip(words)]], wait: 1.7, draw: function (s) {
        var go = s.go, M = mul(rz(-9), mul(rx(17 + s.my * 5 - go * 9), ry((-s.t * .16 - go * 2.2 + s.mx * .25 + 2.5) / D))); return [{ g: 0, M: M, at: [0, go * .55, -4.4], tex: 0, f0: GOLD, ink: INK, rep: 1.2, band: 1, deep: 1.1, grow: [T, T * ease(s.in * .9 + .1)], fog: [3.2, 5.6, .62] }];
      } };
    },
    // 크기와 자리는 뒤에서 번져 나가는 원(.wave)을 그대로 따른다. 그림판은 화면 밖으로 내보내지 않는다: 위로 나가면 일부 배율에서 브라우저가 아래쪽을 잘라 그린다
    mono: function () {
      return { size: 2.96, wait: 1.1, place: '.wave i', geo: [plate(.13, .018)], tex: [], draw: function (s) {
        return [{ g: 0, M: mul(rx(1.5 + s.my * 4), ry(Math.sin(s.t * .35) * 6 - 5 + s.mx * 6 - (1 - ease(s.in)) * 24)), at: [0, 0, -4.4], f0: [.70, .605, .43], dome: .42, fog: [5, 9, .3] }];
      } };
    },
    cards: function (words, logo) {
      var W = words(), n = W.length; return { logo: 1, size: 2.6, geo: [slab(2.0, 1.26, .085, .030, .010, 0, 12)], tex: W.map(function (x, i) { return [1536, 968, function (g, w, h) { var p = words()[i].split(' '); g.textBaseline = 'alphabetic'; g.font = '700 92px "WMM Nexon Lv1",sans-serif'; g.fillText(p[0], 84, 122); g.font = '700 54px "WMM Nexon Lv1",sans-serif'; g.textAlign = 'right'; g.fillText(p.slice(1).join(' '), w - 84, 118); g.textAlign = 'left'; if (i) return; g.save(); g.globalAlpha = .11; mono(g, w * .73, h * .60, 560); g.restore(); var k = 330 / logo.height; g.drawImage(logo, 84, h - 84 - 330, logo.width * k, 330); g.font = '700 46px "WMM Nexon Lv1",sans-serif';  }]; }),
        draw: function (s) { var G = mul(rz(-8), mul(rx(-3 + s.my * 5), ry(24 + s.mx * 9 - s.go * 20))), L = []; for (var i = n - 1; i >= 0; i--) { var q = i / (n - 1), up = ease((s.in * 1.6 - q * .6)), w = Math.pow(Math.max(0, Math.sin(s.t * .7 - i * .5)), 6) * .10, m = Math.pow(q, 1.25); L.push({ g: 0, M: mul(G, rx(-4 * (1 - up))), at: to(G, [(q - .5) * .42, (q - .5) * 1.72 * up + w, (.5 - q) * 1.15], [-.02, .06, -4.7]), tex: i, f0: mix([.13, .125, .118], GOLD, m), ink: m > .45 ? INK : [.93, .76, .47], deep: .55, fog: [5.2, 9, .4] }); } return L; } };
    },
    links: function (words) {
      var H = words(); return { size: 2.5, geo: [ribbon(1, 0, .17, .055)], tex: [[4096, 228, strip(function () { return [words()[0], words()[0]]; })], [8192, 456, strip(function () { return words().slice(1); })]], draw: function (s) {
        var G = mul(rz(-13), mul(rx(20 + s.my * 6), ry(-24 + s.mx * 12 + Math.sin(s.t * .22) * 16 + s.go * 40))), c = [0, 0, -4.5], pull = (1 - ease(s.in)) * 1.3, F = [3.4, 6.4, .55]; return [
          { g: 0, M: mul(G, ry(-s.t * 7)), at: to(G, [-.52 - pull, 0, 0], c), tex: 0, f0: GOLD, ink: INK, band: 1, deep: 1.1, fog: F },
          { g: 0, M: mul(G, mul(rx(-52), ry(s.t * 5 + 40))), at: to(G, [.52 + pull, 0, 0], c), tex: 1, f0: [.27, .26, .245], ink: [.93, .76, .47], band: 1, deep: 1.1, fog: F }];
      } };
    },
    keys: function () {
      var U = .235, N = 26, black = [1, 1, 0, 1, 1, 1, 0], tune = [9, 11, 13, 16, 13, 11, 14, 12, 10, 7, 9, 12, 15, 17, 14, 11]; return { size: 2.8, geo: [slab(.965, 5.4, .05, .62, .045, 1, 4), slab(.56, 3.45, .07, .62, .09, 1, 5)], tex: [], draw: function (s) {
        var G = mul(rz(3), mul(rx(33 + s.my * 4 - s.go * 14), ry(-37 + s.mx * 5))), o = [.42, -.02, -5.0], L = [], hit = {}, now = s.t / .62, i; for (i = 0; i < 4; i++) { var k = Math.floor(now) - i, u = (now - k); if (k < 0) continue; hit[tune[k % tune.length]] = Math.max(hit[tune[k % tune.length]] || 0, ease(u * 5) * (1 - ease((u - 1.1) / 1.5))); }
        if (s.quiet) hit = { 9: .8, 13: 1, 16: .6 }; var S = function (M) { return M.map(function (x) { return x * U; }); };
        for (i = 0; i < N; i++) { var x = i - 12, h = hit[i] || 0, wave = (1 - ease(s.in * 2.2 - i / N * 1.1)) * -2.2, a = mul(G, rx(h * 2.6)); L.push({ g: 0, M: S(a), at: to(G, [x * U, (wave - h * .11) * U, 0], o), body: mix([1.75, 1.66, 1.50], [1.9, 1.16, .42], h * .8), gloss: 1, near: [black[(i + 6) % 7] ? 1 : .001, black[i % 7] ? 1 : .001], fog: [4.0, 6.5, 1] });
          if (black[i % 7]) L.push({ g: 1, M: S(G), at: to(G, [(x + .5) * U, (wave + .42) * U, -.99 * U], o), body: [.018, .017, .016], gloss: 1, fog: [4.0, 6.5, 1] }); } return L;
      } };
    },
    plates: function (words) {
      var n = words().length; return { size: 3.05, geo: [slab(1.22, 1.78, .05, .07, .014, 0, 8)], tex: words().map(function (x, i) { return [1097, 1600, function (g, w, h) { var p = words()[i].split('·'); g.textBaseline = 'alphabetic'; g.font = '700 178px "WMM Nexon Lv1",sans-serif'; p.forEach(function (t, k) { var m = Math.min(1, (w - 180) / g.measureText(t).width); g.save(); g.translate(86, h - 110 - (p.length - 1 - k) * 206); g.scale(m, m); g.fillText(t, 0, 0); g.restore(); }); mono(g, w - 86 - 92, 86 + 92, 92); }]; }), draw: function (s) {
        var G = mul(rz(-6), mul(rx(12 + s.my * 5), ry(-s.t * 11 - 24 + s.mx * 14 - s.go * 50 - (1 - ease(s.in)) * 90))), L = [], tone = [GOLD, [.17, .163, .152], [.62, .50, .32], [.30, .285, .262]]; for (var i = 0; i < n; i++) { var a = i * 360 / n, M = mul(G, ry(a)); L.push({ g: 0, M: M, at: to(M, [0, Math.sin(s.t * .5 + i * 1.6) * .05, .80 + (1 - ease(s.in)) * .8], [0, 0, -4.9]), tex: i, f0: tone[i % 4], ink: i % 2 ? [.93, .76, .47] : INK, deep: .9, dome: .3, fog: [4.4, 6.6, .72] }); } return L;
      } };
    },
    radar: function (words) {
      var spots = [[.42, 40], [.78, 95], [.60, 150], [.90, 205], [.35, 250], [.72, 292], [.86, 338], [.55, 12]]; return { size: 2.95, geo: [slab(2.5, 2.5, 1.25, .10, .03, 1, 48), ribbon(1, 0, .11, .035), ribbon(1, 0, .006, .012), ribbon(1 / 90, 0, .003, .985), slab(.055, .055, .0275, .05, .012, 1, 8)], tex: [[8192, 288, strip(words)]], draw: function (s) {
        var G = mul(rz(-9), mul(rx(38 + s.my * 6 - s.go * 14), ry(s.mx * 8))), c = [0, -.02, -4.6], F = [3.6, 7, .5], turn = s.t * 42 + 60, S = function (M, k) { return [M[0] * k, M[1] * k, M[2] * k, M[3], M[4], M[5], M[6] * k, M[7] * k, M[8] * k]; }, up = ease(s.in), L = [];
        L.push({ g: 0, M: S(G, .98), at: to(G, [0, -.05, 0], c), f0: [.050, .048, .044], fog: F }, { g: 1, M: S(mul(G, ry(-s.t * 5)), 1.29), at: c, tex: 0, f0: GOLD, ink: INK, rep: 2, band: 1, deep: 1.1, fog: F }); [.30, .60, .90].forEach(function (k) { L.push({ g: 2, M: S(G, k * up + .001), at: to(G, [0, .008, 0], c), f0: [.55, .44, .27], fog: F }); });
        for (var i = 0; i < 22; i++) { var k = Math.pow(1 - i / 22, 1.7); L.push({ g: 3, M: S(mul(G, ry(turn - i * 4)), 1.18 * up + .001), at: to(G, [0, .004, 0], c), f0: mix([.050, .048, .044], [.80, .62, .36], k), fog: F }); }
        spots.forEach(function (p) { var gone = (((turn - p[1]) % 360) + 360) % 360, k = s.quiet ? .8 : Math.exp(-gone / 95), a = p[1] * D; L.push({ g: 4, M: S(G, .8 + k * .9), at: to(G, [Math.sin(a) * p[0] * 1.15, .03, Math.cos(a) * p[0] * 1.15], c), f0: mix([.22, .18, .12], [1, .92, .72], k), body: [1.6, 1.25, .7], gloss: k * .7, fog: F }); }); return L;
      } };
    },
    tag: function (words, logo) {
      var K = [.075, .072, .068]; return { logo: 1, size: 2.75, geo: [slab(1.9, 1.9, .95, .13, .03, 0, 40), ribbon(1, 0, .26, .13), slab(.30, 1.5, .03, .05, .02, 0, 4)], tex: [[2048, 2048, seal(logo, .93)]], draw: function (s) {
        var w = Math.sin(s.t * .9) * 5 + s.mx * 6, G = mul(rz(w * .6), mul(rx(3 + s.my * 5), ry(-22 + Math.sin(s.t * .5) * 16 + s.mx * 10))), c = [.02, -.32, -4.6], S = function (M, k) { return M.map(function (x) { return x * k; }); };
        return [{ g: 2, M: rz(w * .3), at: [.0, 1.62, -4.66], f0: [.15, .143, .132], fog: [5, 9, .3] }, { g: 1, M: S(mul(G, rx(90)), .21), at: to(G, [0, 1.08, 0], c), f0: GOLD, band: 0, fog: [5, 9, .3] }, { g: 0, M: G, at: c, tex: 0, f0: K, ink: [.93, .76, .47], deep: 1.2, dome: .8, fog: [5, 9, .3] }];
      } };
    }
  };

  // ── 그리기 ──
  var live = [], raf = 0, last = 0, mouse = { x: 0, y: 0, tx: 0, ty: 0 }; function still() { return calm.matches || root.classList.contains('still'); } function english() { return (root.lang || 'ko').slice(0, 2) === 'en' || /[?&]lang=en/.test(location.search); }
  function open(box) {
    var canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' }); if (!gl) return Promise.reject(Error('no webgl2')); canvas.setAttribute('aria-hidden', 'true'); var words = function () { return ((english() && box.dataset.wordsEn) || box.dataset.words || '').split('|'); };
    return Promise.all([document.fonts.load('700 40px "WMM Nexon Lv1"', '공고 WMM'), /cards|tag/.test(box.dataset.scene) ? load(LOGO) : 0]).then(function (got) {
      var S = SCENES[box.dataset.scene](words, got[1]), p = gl.createProgram(), U = {}, i; [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(function (x) { var h = gl.createShader(x[0]); gl.shaderSource(h, x[1]); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); gl.useProgram(p); 'M at f shift f0 ink body fog grow near rep band gloss deep dome'.split(' ').forEach(function (n) { U[n] = gl.getUniformLocation(p, n); });
      var geo = S.geo.map(function (v) { var a = gl.createVertexArray(), d = new Float32Array(v.length * 9); v.forEach(function (x, i) { d.set(x, i * 9); }); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); [0, 1, 2].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); }); return { a: a, n: v.length }; });
      var any = gl.getExtension('EXT_texture_filter_anisotropic'), max = gl.getParameter(gl.MAX_TEXTURE_SIZE), blank = [2, 2, function () { }], tex = S.tex.concat([blank]).map(function () { return gl.createTexture(); });
      function paint() { S.tex.concat([blank]).forEach(function (t, i) { var c = document.createElement('canvas'), k = Math.min(1, max / t[0]), g; c.width = Math.round(t[0] * k); c.height = Math.round(t[1] * k); g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; t[2](g, c.width, c.height); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (any) gl.texParameterf(gl.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, 8); }); }
      paint(); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); box.appendChild(canvas); if (box.dataset.wordsEn) new MutationObserver(function () { paint(); wake(); }).observe(root, { attributes: true, attributeFilter: ['lang'] });
      var seen = true, st = { t: 0, in: calm.matches ? 1 : 0 }; if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) wake(); }).observe(box);
      return function (dt, quiet) {
        if (!seen) return false; var z = Math.min(devicePixelRatio || 1, 2.5), W = Math.round(canvas.clientWidth * z), H = Math.round(canvas.clientHeight * z), r = box.getBoundingClientRect(); if (!W || !H) return false; if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } if (!quiet) st.t += dt; st.in = quiet ? 1 : Math.min(1, st.in + dt / (S.wait || 1.5)); st.quiet = calm.matches; st.ar = W / H; st.mx = mouse.x; st.my = mouse.y; st.go = calm.matches ? 0 : box.closest('[data-first]') ? clamp(scrollY / innerHeight, 0, 1.3) : 0;
        var f = S.size * Math.min(1, W / H / .98), move = [0, 0]; if (S.place) { var o = box.parentNode.querySelector(S.place).getBoundingClientRect(); f = o.width / 2.647 / r.height * 8.8; move = [(o.left + o.width / 2 - r.left) / r.width * 2 - 1, 1 - (o.top + o.height / 2 - r.top) / r.height * 2]; } gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform2f(U.f, f * H / W, f); gl.uniform2fv(U.shift, move);
        S.draw(st).forEach(function (d) { gl.uniformMatrix3fv(U.M, false, d.M); gl.uniform3fv(U.at, d.at); gl.uniform3fv(U.f0, d.f0 || GOLD); gl.uniform3fv(U.ink, d.ink || INK); gl.uniform3fv(U.body, d.body || [0, 0, 0]); gl.uniform3fv(U.fog, d.fog || [9, 10, 0]); gl.uniform2fv(U.grow, d.grow || [0, 99]); gl.uniform2fv(U.near, d.near || [0, 0]); gl.uniform1f(U.rep, d.rep || 1); gl.uniform1f(U.band, d.band || 0); gl.uniform1f(U.gloss, d.gloss || 0); gl.uniform1f(U.dome, d.dome || 0); gl.uniform1f(U.deep, d.tex === undefined ? 0 : d.deep); gl.bindTexture(gl.TEXTURE_2D, tex[d.tex === undefined ? tex.length - 1 : d.tex]); gl.bindVertexArray(geo[d.g].a); gl.drawArrays(gl.TRIANGLES, 0, geo[d.g].n); });
        box.classList.add('live'); return true;
      };
    });
  }
  function frame(t) { raf = 0; var dt = last ? Math.min(.05, (t - last) / 1000) : 0, quiet = still(), more = false; last = t; mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 4); mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 4); live.forEach(function (d) { more = d(dt, quiet) || more; }); if (more && !quiet) raf = requestAnimationFrame(frame); else last = 0; }
  function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
  function start() {
    [].forEach.call(document.querySelectorAll('.m3'), function (box) { open(box).then(function (d) { live.push(d); wake(); }).catch(function (e) { console.info('WMM 3D:', e.message); }); });
    addEventListener('resize', wake); addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake); addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || still()) return; mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    [].forEach.call(document.querySelectorAll('.m3-still'), function (b) { b.hidden = calm.matches; b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(root.classList.toggle('still'))); wake(); }); });
  }
  if (save) return; if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
