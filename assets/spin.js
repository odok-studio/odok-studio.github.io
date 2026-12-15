/* 돌려 보기: 각도별로 만든 이미지를 이어 보여 줍니다. 3D 파일은 쓰지 않으며 저장소에도 올리지 않습니다. */
(function () {
  'use strict';
  var box = document.querySelector('[data-spin]');
  if (!box || !window.IntersectionObserver) return;
  var N = +box.getAttribute('data-frames'), V = box.getAttribute('data-v'), DIR = box.getAttribute('data-spin');
  var stage = box.querySelector('.spin-stage'), cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
  var poster = box.querySelector('.spin-stage img'), bar = box.querySelector('input'), play = box.querySelector('[data-spin-play]');
  var picks = Array.prototype.slice.call(box.querySelectorAll('[data-kind]')), label = box.querySelector('[data-spin-name]');
  var START = +bar.value, pos = START, speed = 0, auto = false, left = 0, raf = 0, last = 0, seen = false, drawn = '';
  var sets = {}, kind = picks[0].getAttribute('data-kind');
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TURN = 8000; // 자동으로 한 바퀴 도는 시간(1000 = 1초)

  function mod(a) { return ((a % N) + N) % N; }
  function name(i) { return ('00' + i).slice(-3); }
  /* 듬성듬성 먼저 받고 사이를 채워서, 다 받기 전에도 돌릴 수 있게 함 */
  function load(k) {
    if (sets[k]) return sets[k];
    var s = sets[k] = { img: [], ok: 0 }, order = [START], added = {}; added[START] = 1;
    [12, 6, 2, 1].forEach(function (step) { for (var i = 0; i < N; i += step) { var f = mod(START + i); if (!added[f]) { added[f] = 1; order.push(f); } } });
    var next = 0;
    function one() {
      if (next >= order.length) return;
      var f = order[next++], im = new Image();
      im.onload = function () { s.img[f] = im; s.ok++; if (k === kind) { progress(); draw(); } one(); };
      im.onerror = function () { s.ok++; if (k === kind) progress(); one(); };
      im.src = DIR + k + '/' + name(f) + '.webp?v=' + V;
    }
    for (var c = 0; c < 6; c++) one();
    return s;
  }
  function progress() {
    var s = sets[kind], done = s.ok >= N;
    box.classList.toggle('is-loading', !done);
    if (done && seen && !auto && left > 0 && !calm) start();
  }
  function draw() {
    var s = sets[kind], f = Math.round(mod(pos)) % N, im = null, d;
    if (!s) return;
    for (d = 0; d <= N / 2 && !im; d++) im = s.img[mod(f + d)] || s.img[mod(f - d)];
    bar.value = f;
    bar.setAttribute('aria-valuetext', Math.round(f * 360 / N) + '도');
    if (!im || drawn === im.src) return;
    if (cv.width !== im.naturalWidth) { cv.width = im.naturalWidth; cv.height = im.naturalHeight; }
    ctx.drawImage(im, 0, 0); drawn = im.src; poster.style.visibility = 'hidden';
  }
  function tick(t) {
    var dt = Math.min(60, t - last); last = t; raf = 0;
    if (auto) { var m = N * dt / TURN; pos += m; left -= m; if (left <= 0) stop(); }
    else if (Math.abs(speed) > .002) { pos += speed * dt; speed *= Math.pow(.994, dt); }
    else speed = 0;
    if (!auto && !speed) rest();
    draw();
    if (auto || speed) run();
  }
  /* 홀수 번호는 움직일 때만 쓰는 사이 이미지라서, 멈출 때는 더 또렷한 짝수 번호에 맞춤 */
  function rest() { pos = Math.round(pos / 2) * 2; }
  function run() { if (!raf) { raf = requestAnimationFrame(function (t) { if (!last || t - last > 200) last = t - 16; tick(t); }); } }
  function start() { auto = true; speed = 0; if (left <= 0) left = N; play.textContent = '멈추기'; run(); }
  function stop() { auto = false; left = 0; rest(); draw(); play.textContent = '한 바퀴 돌리기'; }

  /* 끌어서 돌리기: 화면 폭만큼 끌면 한 바퀴 */
  var drag = null;
  stage.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    stop(); speed = 0; drag = { x: e.clientX, t: e.timeStamp };
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    box.classList.add('is-used', 'is-drag');
  });
  stage.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var m = (e.clientX - drag.x) / stage.clientWidth * N, dt = Math.max(1, e.timeStamp - drag.t);
    pos += m; speed = speed * .6 + (m / dt) * .4; drag = { x: e.clientX, t: e.timeStamp }; draw();
  });
  function end(e) { if (!drag) return; if (e.timeStamp - drag.t > 80 || calm) speed = 0; drag = null; box.classList.remove('is-drag'); if (speed) run(); else { rest(); draw(); } }
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
  stage.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  bar.addEventListener('input', function () { var v = +bar.value; stop(); speed = 0; pos = v; box.classList.add('is-used'); draw(); });
  play.addEventListener('click', function () { if (auto) stop(); else { box.classList.add('is-used'); start(); } });
  picks.forEach(function (b) {
    b.addEventListener('click', function () {
      kind = b.getAttribute('data-kind'); label.textContent = b.getAttribute('data-name');
      picks.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      load(kind); progress(); draw();
    });
  });

  box.classList.add('is-ready');
  new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { ob.disconnect(); load(kind); } }, { rootMargin: '300px' }).observe(stage);
  new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { ob.disconnect(); seen = true; left = N; if (sets[kind]) progress(); } }, { threshold: .5 }).observe(stage);
})();
