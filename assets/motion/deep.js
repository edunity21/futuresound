/* FUTURE SOUND · 뒷부분 강화(2026-12-10)
   글이 긴 뒷부분, 특히 07 서·논술형 평가(귀명창) 장에서 내용을 그림처럼 보여 주는 움직임.
   글자는 쪼개지 않는다(붙여 둔 끝 글자가 벌어지지 않게). '움직임 줄이기' 판에서는 아무것도 하지 않는다. */
(function () {
  'use strict';
  var html = document.documentElement;
  if (!(html.classList.contains('m') && window.gsap && window.ScrollTrigger)) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var NS = 'http://www.w3.org/2000/svg';
  var mob = function () { return window.innerWidth < 760; };
  var hide = function (el) { el.setAttribute('aria-hidden', 'true'); return el; };
  // 원근은 미리 걸어 둔다(from 안에 넣으면 원근값이 0까지 줄며 끝무렵 일그러진다)
  var p3 = function (t, v) {
    if (v.transformPerspective) { gsap.set(t, { transformPerspective: v.transformPerspective }); delete v.transformPerspective; }
    return gsap.from(t, v);
  };
  var trig = function (el, start) { return { trigger: el, start: start || 'top 80%', once: true }; };

  /* ── 숫자 굴리기: 01·02, 1차시 같은 번호가 잠깐 돌다가 멈춘다 ── */
  var roll = function (el, delay) {
    var nodes = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), x;
    while ((x = w.nextNode())) if (/\d/.test(x.nodeValue)) nodes.push([x, x.nodeValue]);
    if (!nodes.length) return;
    gsap.delayedCall(delay || 0, function () {
      var n = 0, iv = setInterval(function () {
        n++;
        nodes.forEach(function (p) { p[0].nodeValue = n < 13 ? p[1].replace(/\d/g, function () { return (Math.random() * 10) | 0; }) : p[1]; });
        if (n >= 13) clearInterval(iv);
      }, 42);
    });
  };
  var rollAll = function (els, gap) { els.forEach(function (el, i) { roll(el, i * (gap || .12)); }); };

  /* ── 세기: 18.3% 같은 수치는 0부터 센다 ── */
  var countUp = function (el, delay) {
    var t = el.firstChild; if (!t || t.nodeType !== 3) return;
    var m = t.nodeValue.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/); if (!m) return;
    var end = +m[2], dec = (m[2].split('.')[1] || '').length, o = { v: 0 };
    t.nodeValue = m[1] + (0).toFixed(dec) + m[3];
    gsap.to(o, { v: end, duration: 1.4, delay: delay || 0, ease: 'power2.out', onUpdate: function () { t.nodeValue = m[1] + o.v.toFixed(dec) + m[3]; },
      onComplete: function () { t.nodeValue = m[1] + m[2] + m[3]; } });
  };

  /* ───── 1. 소제목: 뒤에서 큰 윤곽 글자가 흐르고, 밑줄이 그어진다 ───── */
  $$('main .sub-title, .a3s .a3-ss').forEach(function (h) {
    if (h.closest('.op, .hero')) return;
    var src = h.classList.contains('a3-ss') ? $('.a3-t', h) : h; if (!src) return;
    var t = '';
    Array.prototype.forEach.call(src.childNodes, function (n) { if (n.nodeType === 3) t += n.nodeValue; else if (n.tagName !== 'SMALL' && n.tagName !== 'SPAN') t += n.textContent; else if (n.tagName === 'SPAN' && !h.classList.contains('a3-ss')) t += n.textContent; });
    t = t.replace(/\s+/g, ' ').replace(/[「」]/g, '').trim(); if (t.length < 2) return;
    h.setAttribute('data-ghost', t); h.classList.add('dz');
    gsap.fromTo(h, { '--gx': '14%' }, { '--gx': '-26%', ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'bottom top', scrub: true } });
    if (h.classList.contains('sub-title')) gsap.fromTo(h, { '--ul': 0 }, { '--ul': 1, ease: 'none', scrollTrigger: { trigger: h, start: 'top 92%', end: 'clamp(top 50%)', scrub: .6 } });
  });

  /* ───── 2. 줄 위 진행선 + 번호 굴리기 + 칸이 차례로 일어선다 ───── */
  var railed = function (ol, items, nums, start) {
    gsap.fromTo(ol, { '--rail': 0 }, { '--rail': 1, ease: 'none', scrollTrigger: { trigger: ol, start: start || 'top 85%', end: 'clamp(top 40%)', scrub: .6 } });
    p3(items, { rotationX: -62, y: 46, transformOrigin: '50% 100%', transformPerspective: 900, opacity: 0, duration: 1, stagger: .16, ease: 'expo.out', clearProps: 'transform,opacity',
      scrollTrigger: trig(ol, 'top 82%'), onStart: function () { rollAll(nums, .16); } });
  };
  $$('.why').forEach(function (ol) { var li = $$(':scope > li', ol); railed(ol, li, li.map(function (l) { return $(':scope > b', l); }).filter(Boolean)); });
  $$('.lessons').forEach(function (ol) {
    var li = $$(':scope > li', ol);
    railed(ol, li, li.map(function (l) { return $(':scope > b', l); }).filter(Boolean));
    var st = $$('.stage', ol);
    if (st.length) gsap.from(st, { scale: 0, rotation: -20, opacity: 0, duration: .55, stagger: .16, delay: .55, ease: 'back.out(3)', clearProps: 'transform,opacity', scrollTrigger: trig(ol, 'top 82%') });
  });

  /* ───── 3. 세 개의 벽: 벽돌이 흔들리다 무너지고, 해결책이 올라온다 ───── */
  $$('.walls article').forEach(function (a, i) {
    var ov = hide(document.createElement('div')); ov.className = 'dz-brk';
    var R = 7, C = 4, out = '';
    for (var r = 0; r < R; r++) {
      var off = r % 2 ? -.5 : 0;
      for (var c = 0; c <= C; c++) {
        var l = (c + off) / C * 100;
        out += '<i style="left:' + l.toFixed(2) + '%;top:' + (r / R * 100).toFixed(2) + '%;width:' + (100 / C + .3).toFixed(2) + '%;height:' + (100 / R + .3).toFixed(2) + '%"></i>';
      }
    }
    var h = $('h3', a);
    ov.innerHTML = out + (h ? '<b>' + h.textContent + '</b>' : '');
    a.appendChild(ov);
    var bricks = $$('i', ov), lab = $('b', ov), fix = $('.fix', a);
    var tl = gsap.timeline({ scrollTrigger: trig(a, 'top 74%') });
    tl.to({}, { duration: .1 + i * .28 })
      .fromTo(lab, { rotation: 0 }, { rotation: function () { return rnd(-9, 9); }, duration: .08, repeat: 5, yoyo: true, ease: 'none' })
      .to(ov, { x: 5, duration: .045, repeat: 7, yoyo: true, ease: 'none' }, '<')
      .to(bricks, { y: function () { return rnd(240, 520); }, x: function () { return rnd(-70, 70); }, rotation: function () { return rnd(-95, 95); }, opacity: 0,
        duration: function () { return rnd(.7, 1.15); }, ease: 'power2.in', stagger: { each: .016, from: 'random' } }, '+=.05')
      .to(lab, { y: 420, rotation: rnd(-40, 40), opacity: 0, duration: .9, ease: 'power2.in' }, '<.15')
      .set(ov, { display: 'none' });
    if (fix) tl.from(fix, { yPercent: 100, opacity: 0, duration: .7, ease: 'back.out(1.5)', clearProps: 'transform,opacity' }, '-=.55');
  });

  /* ───── 4. 큰 인용: 형광펜이 그어지고, 소리 파형이 차오른다 ───── */
  var wave = function (amp, per, ph) {
    var d = 'M0 60', n = 240;
    for (var k = 1; k <= n; k++) { var xx = k / n * 2400; d += ' L' + xx.toFixed(1) + ' ' + (60 + Math.sin(xx / 2400 * Math.PI * 2 * per + ph) * amp * (0.55 + 0.45 * Math.sin(xx / 2400 * Math.PI * 4))).toFixed(1); }
    return d;
  };
  $$('.pull').forEach(function (q) {
    var p = $('p', q);
    if (p) { p.classList.add('dz-hl'); gsap.fromTo(p, { '--hl': '0%' }, { '--hl': '100%', ease: 'none', scrollTrigger: { trigger: q, start: 'top 80%', end: 'clamp(top 40%)', scrub: .6 } }); }
    var w = hide(document.createElement('div')); w.className = 'dz-wave';
    w.innerHTML = '<svg viewBox="0 0 2400 120" preserveAspectRatio="none"><path d="' + wave(34, 8, 0) + '"/><path class="b" d="' + wave(46, 6, 1.3) + '"/></svg>';
    if (mob()) { w.style.width = '100%'; w.style.opacity = '.45'; w.style.top = 'auto'; w.style.bottom = '-6px'; }
    q.appendChild(w);
    gsap.fromTo(w, { '--amp': .08, clipPath: 'inset(0% 100% 0% 0%)' }, { '--amp': 1, clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: q, start: 'top 88%', end: 'clamp(top 42%)', scrub: .7 } });
  });

  /* ───── 5. 귀 → 명 → 창 → ↻: 진행점이 칸을 건너며 차례로 불을 켠다 ───── */
  $$('.gmc').forEach(function (ol) {
    var li = $$(':scope > li', ol); if (li.length < 2) return;
    var dot = hide(document.createElement('i')); dot.className = 'dz-dot'; ol.appendChild(dot);
    var pts = [];
    var measure = function () {
      var row = Math.abs(li[0].offsetTop - li[li.length - 1].offsetTop) < 8;
      pts = li.map(function (l) { return row ? [l.offsetLeft, 0] : [0, l.offsetTop]; });
      var last = li[li.length - 1];
      pts.push(row ? [last.offsetLeft + last.offsetWidth, 0] : [0, last.offsetTop + last.offsetHeight]);
    };
    var at = function (p) {
      var segs = pts.length - 1, f = Math.min(segs - 1e-6, Math.max(0, p * segs)), k = Math.floor(f), u = f - k;
      return { x: pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, y: pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u, k: k };
    };
    measure(); window.addEventListener('resize', measure);
    var lastK = -1;
    var paint = function (p) {
      var a = at(p);
      gsap.set(dot, { x: a.x, y: a.y, opacity: p > 0.002 ? 1 : 0 });
      if (a.k !== lastK) { lastK = a.k; li.forEach(function (l, j) { l.classList.toggle('dz-on', j === a.k && p > 0.002); }); }
    };
    paint(0);
    var o = { p: 0 };
    gsap.to(o, { p: 1, ease: 'none', onUpdate: function () { paint(o.p); }, scrollTrigger: { trigger: ol, start: 'top 72%', end: 'clamp(bottom 38%)', scrub: .8, onRefresh: measure } });
    gsap.fromTo(ol, { '--rail': 0 }, { '--rail': 1, ease: 'none', scrollTrigger: { trigger: ol, start: 'top 72%', end: 'clamp(bottom 38%)', scrub: .8 } });
    p3(li, { rotationY: -70, x: -30, transformOrigin: '0% 50%', transformPerspective: 1000, opacity: 0, duration: 1.05, stagger: .14, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: trig(ol, 'top 84%') });
  });

  /* ───── 6. K-DOT: 수준이 계단처럼 차오르고, 귀·명·창 도장이 찍힌다 ───── */
  $$('.kdot').forEach(function (k) {
    var li = $$('ol > li', k);
    li.forEach(function (l, j) { l.style.setProperty('--lv', j + 1); });
    var tl = gsap.timeline({ scrollTrigger: trig(k, 'top 80%') });
    tl.to(li, { '--k': 1, duration: .7, stagger: .17, ease: 'power3.out' }, 0)
      .add(function () { rollAll(li.map(function (l) { return $('b', l); }).filter(Boolean), .17); }, 0)
      .from($$('em', k), { scale: 2.6, rotation: -24, opacity: 0, duration: .5, stagger: .2, ease: 'back.out(2.6)', clearProps: 'transform,opacity' }, .55);
  });

  /* ───── 7. 원칙 카드: 가운데 한 묶음에서 한 장씩 나눠 놓는다 ───── */
  $$('.fair').forEach(function (ol) {
    var li = $$(':scope > li', ol); if (!li.length) return;
    var off = function (el) {
      var r = ol.getBoundingClientRect(), b = el.getBoundingClientRect();
      return [(r.left + r.width / 2) - (b.left + b.width / 2), (r.top + r.height / 2) - (b.top + b.height / 2)];
    };
    gsap.from(li, { x: function (j, el) { return off(el)[0] * .92; }, y: function (j, el) { return off(el)[1] * .92 + 40; }, rotation: function () { return rnd(-18, 18); }, scale: .72, opacity: 0,
      duration: .95, stagger: .1, ease: 'back.out(1.25)', clearProps: 'transform,opacity', scrollTrigger: trig(ol, 'top 80%'),
      onStart: function () { rollAll(li.map(function (l) { return $(':scope > b', l); }).filter(Boolean), .1); } });
  });

  /* ───── 8. 45분 흐름 막대: 재생 헤드가 지나가며 시간을 채운다 ───── */
  $$('.tl, .a3w .a3-tl').forEach(function (bar) {
    var segs = $$(':scope > div', bar); if (!segs.length) return;
    var fl = segs.map(function (s) { return +(s.style.flex || getComputedStyle(s).flexGrow || 1).toString().split(' ')[0] || 1; });
    var F = fl.reduce(function (a, b) { return a + b; }, 0), T = 2.2;
    var head = hide(document.createElement('i')); head.className = 'dz-head'; bar.appendChild(head);
    var cap = bar.nextElementSibling && bar.nextElementSibling.classList.contains('tl-cap') ? $$('span', bar.nextElementSibling)[1] : null;
    var tl = gsap.timeline({ scrollTrigger: trig(bar, 'top 84%') });
    tl.set(head, { opacity: 1, left: '0%' }, 0).to(head, { left: '100%', duration: T, ease: 'none' }, 0).to(head, { opacity: 0, duration: .3 }, T);
    var t0 = 0;
    segs.forEach(function (s, j) {
      var d = T * fl[j] / F;
      tl.fromTo(s, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: d, ease: 'none', clearProps: 'clipPath' }, t0)
        .from(s.children, { y: 10, opacity: 0, duration: .35, stagger: .05, ease: 'back.out(2)', clearProps: 'transform,opacity' }, t0 + d * .5);
      t0 += d;
    });
    if (cap && /\d/.test(cap.textContent)) {
      var tn = cap.firstChild, m = tn.nodeValue.match(/^(\D*)(\d+)(.*)$/);
      if (m) { var o = { v: 0 }; tl.fromTo(o, { v: 0 }, { v: +m[2], duration: T, ease: 'none', onUpdate: function () { tn.nodeValue = m[1] + Math.round(o.v) + m[3]; } }, 0); }
    }
  });

  /* ───── 9. 답안지: 연필 글씨가 줄마다 써진다 ───── */
  var scribble = function (y0, wmax) {
    var x = 10 + rnd(0, 14), d = 'M' + x.toFixed(1) + ' ' + y0, end = wmax * rnd(.62, .94);
    while (x < end) {
      var word = rnd(40, 120), wx = x + word;
      while (x < wx && x < end) {
        var dx = rnd(7, 13), h = rnd(5, 13), loop = Math.random() < .32;
        if (loop) d += ' c' + (dx * .2).toFixed(1) + ' ' + (-h * 1.5).toFixed(1) + ' ' + (dx * 1.1).toFixed(1) + ' ' + (-h * 1.3).toFixed(1) + ' ' + (dx * .55).toFixed(1) + ' 0';
        else d += ' q' + (dx / 2).toFixed(1) + ' ' + (-h).toFixed(1) + ' ' + dx.toFixed(1) + ' 0';
        x += loop ? dx * .55 : dx;
      }
      x += rnd(12, 22); d += ' M' + x.toFixed(1) + ' ' + (y0 + rnd(-1.5, 1.5)).toFixed(1);
    }
    return d;
  };
  $$('.paper').forEach(function (pp) {
    var ws = $$('.write', pp); if (!ws.length) return;
    var paths = [];
    ws.forEach(function (w) {
      var W = Math.round(w.clientWidth || 640);   // 실제 너비로 그려야 획 길이와 그리는 속도가 맞는다
      var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'dz-pen'); svg.setAttribute('viewBox', '0 0 ' + W + ' 56'); svg.setAttribute('preserveAspectRatio', 'none'); hide(svg);
      [24, 52].forEach(function (y) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', scribble(y, W)); svg.appendChild(p); paths.push(p); });
      w.appendChild(svg);
    });
    paths.forEach(function (p) { var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.__L = L; });
    var tl = gsap.timeline({ scrollTrigger: trig(pp, 'top 70%') });
    paths.forEach(function (p, j) { tl.to(p, { strokeDashoffset: 0, duration: Math.min(1.8, p.__L / 900), ease: 'none' }, j ? '>.12' : .3); });
  });
  // 활동지 빈칸 줄: 왼쪽에서 그어진다
  $$('.sheets .lines').forEach(function (ul) {
    var is = $$('li > i', ul); if (!is.length) return;
    gsap.fromTo(is, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .7, stagger: .12, ease: 'power2.inOut', clearProps: 'clipPath', scrollTrigger: trig(ul, 'top 84%') });
  });

  /* ───── 10. 문항 탭: 고른 문항이 책장처럼 넘어오고, 배점이 굴러 멈춘다 ───── */
  var showPanel = function (p) {
    p3(p, { rotationY: -34, x: 70, transformOrigin: '0% 50%', transformPerspective: 1400, opacity: 0, duration: .85, ease: 'expo.out', clearProps: 'transform,opacity' });
    var ms = $$('.qmeta span', p);
    gsap.from(ms, { y: -22, opacity: 0, duration: .5, stagger: .06, delay: .15, ease: 'back.out(2.2)', clearProps: 'transform,opacity' });
    if (ms.length) roll(ms[ms.length - 1], .45);
    var rows = $$('table tr', p);
    if (rows.length) p3(rows, { rotationX: -70, transformOrigin: '50% 0%', transformPerspective: 900, opacity: 0, duration: .7, stagger: Math.min(.07, .8 / rows.length), delay: .3, ease: 'back.out(1.3)', clearProps: 'transform,opacity' });
  };
  $$('.qtabs [role="tab"]').forEach(function (b) {
    var go = function () { requestAnimationFrame(function () { var p = document.getElementById(b.getAttribute('aria-controls')); if (p && !p.hidden && !p.__dzOn) { p.__dzOn = 1; showPanel(p); } }); };
    b.addEventListener('click', go);
    b.addEventListener('focus', go);
  });
  $$('.qpanel').forEach(function (p) { if (!p.hidden) p.__dzOn = 1; new MutationObserver(function () { if (p.hidden) p.__dzOn = 0; }).observe(p, { attributes: true, attributeFilter: ['hidden'] }); });

  /* ───── 11. 문항 세트 펼치기: 자료가 책상 위로 놓이고, 배점 도장이 찍힌다 ───── */
  $$('details.qset').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      var src = $$('.src-box', d), pts = $$('.qi-h .pt', d), ex = $$('.ex .ex-h', d);
      if (src.length) p3(src, { y: -70, rotation: function () { return rnd(-7, 7); }, rotationX: -35, transformOrigin: '50% 0%', transformPerspective: 1000, opacity: 0,
        duration: .9, stagger: .13, delay: .25, ease: 'back.out(1.4)', clearProps: 'transform,opacity' });
      if (pts.length) gsap.from(pts, { scale: 2.8, rotation: -18, opacity: 0, duration: .5, stagger: .22, delay: .7, ease: 'back.out(3)', clearProps: 'transform,opacity' });
      if (ex.length) gsap.fromTo(ex, { '--hl': '0%' }, { '--hl': '100%', duration: .8, stagger: .25, delay: .9, ease: 'power2.inOut' });
    });
  });
  // 세트 목록: 번호가 굴러 멈춘다
  var qs = $$('.qsets .qs-no');
  if (qs.length) ScrollTrigger.create({ trigger: $('.qsets'), start: 'top 82%', once: true, onEnter: function () {
    gsap.from(qs, { scale: 0, rotation: -120, duration: .7, stagger: .12, ease: 'back.out(2.2)', clearProps: 'transform' });
  } });

  /* ───── 12. 수치: 퍼센트는 0부터 센다(WE 수업 장벽 등) ───── */
  $$('main b, main strong').forEach(function (b) {
    if (b.children.length || !/^\d+(\.\d+)?%$/.test(b.textContent.trim())) return;
    if (b.closest('.op, .hero, .mf, .stk, .yr, .nws, .scn, .cin, section.nm, .nums, .df-stats, .qk')) return;
    ScrollTrigger.create({ trigger: b, start: 'top 88%', once: true, onEnter: function () { countUp(b); } });
  });

  /* ───── 13. 지도안·문항 세트 목록: 색인 카드가 위 모서리를 축으로 한 장씩 넘어온다 ───── */
  $$('.a3-list, .qsets').forEach(function (list) {
    var sm = $$(':scope > details > summary', list); if (!sm.length) return;
    p3(sm, { rotationX: -82, y: 26, transformOrigin: '50% 0%', transformPerspective: 900, opacity: 0, duration: .9, stagger: .1, ease: 'expo.out', clearProps: 'transform,opacity',
      scrollTrigger: trig(list, 'top 84%'), onStart: function () { rollAll($$(':scope > details > summary .no', list), .1); } });
  });

  /* ───── 14. 바로가기 QR: 스캔 빛줄기가 위아래로 훑는다 ───── */
  $$('.qh-grid').forEach(function (g) {
    var codes = $$('.qh-code', g); if (!codes.length) return;
    var lines = codes.map(function (c) { var i = hide(document.createElement('i')); i.className = 'dz-scan'; c.appendChild(i); return i; });
    gsap.timeline({ scrollTrigger: trig(g, 'top 80%') })
      .fromTo(lines, { top: '0%', opacity: 0 }, { top: '100%', opacity: 1, duration: .7, stagger: .06, ease: 'sine.inOut', yoyo: true, repeat: 1 })
      .to(lines, { opacity: 0, duration: .3 }, '>-.1');
  });

  ScrollTrigger.sort(); ScrollTrigger.refresh();
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
