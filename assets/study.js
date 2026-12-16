/* 수능 공부 페이지 동작: 디데이, 오늘 할 일, 스케줄러, 오답 노트, 단원 자신감.
   기록은 이 브라우저(localStorage)에 저장하고, 비공개 앱(data-app)에서는 study-sync.js가 기기 사이를 맞춥니다.
   앱에서는 모든 화면이 한 페이지에 있고 주소의 #이름으로 화면을 바꿉니다. */
(function () {
  'use strict';
  var D = window.STUDY, P = window.StudyPlan, KEY = 'odok-study-v1', APP = document.body.hasAttribute('data-app'), ME = window.StudyAuth;
  var url = function (page, h) { return APP ? '#' + (h || page) : page + '.html' + (h ? '#' + h : ''); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  var GAPS = [3, 14, 42], CAUSES = ['실수', '시간', '개념', '발상'];
  var SUBJ = { math: '수학', review: '오답', etc: '직접 넣은 일' }, GROUP = {};
  D.units.math.forEach(function (u) { GROUP[u.id] = u.group; });
  var KSET = {}; D.killer.forEach(function (u) { KSET[u.id] = u; });
  var LES = {}; (D.lessons || []).forEach(function (u) { LES[u.id] = u; });
  var EX = {}; (D.past || []).forEach(function (e) { e.t = e.y + '학년도 ' + e.k + (e.k === '수능' ? '' : ' 모의평가'); EX[e.id] = e; });
  var isDate = function (s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); };
  var today = function () { return P.toStr(new Date()); };

  /* ---------- 저장 ---------- */
  function fresh() { return { v: 1, since: today(), set: P.defaults(), done: {}, moved: {}, custom: [], wrong: [], lv: {}, kn: {}, past: {} }; }
  var obj = function (x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; };
  /* 불러온 값은 아는 모양만 남겨서 씀 */
  function clean(raw) {
    var s = fresh(), r = obj(raw), set = obj(r.set), k;
    if (isDate(r.since)) s.since = r.since;
    if ([0, 1, 2, 3, 4, 5, 6, 7].indexOf(set.rest) > -1) s.set.rest = set.rest;
    if ([1, 3].indexOf(set.killer) > -1) s.set.killer = set.killer;
    for (k in obj(set.off)) if (isDate(k) && typeof set.off[k] === 'boolean') s.set.off[k] = set.off[k];
    for (k in obj(r.done)) if (r.done[k] === 'skip' || isDate(r.done[k])) s.done[k] = r.done[k];
    for (k in obj(r.moved)) if (isDate(r.moved[k])) s.moved[k] = r.moved[k];
    for (k in obj(r.lv)) if ([1, 2, 3].indexOf(r.lv[k]) > -1) s.lv[k] = r.lv[k];
    for (k in obj(r.kn)) if (KSET[k]) {
      var z = obj(r.kn[k]), y = {};
      if (z.n && typeof z.n === 'string') y.n = z.n.slice(0, 1500);
      ['q1', 'q2', 'q3'].forEach(function (q) { if (z[q] === 'o' || z[q] === 'x') y[q] = z[q]; });
      if (Object.keys(y).length) s.kn[k] = y;
    }
    for (k in obj(r.past)) if (EX[k]) {
      var pv = obj(r.past[k]), pw = {}, pn;
      for (pn in pv) if (+pn >= 1 && +pn <= 30 && (pv[pn] === 'o' || pv[pn] === 'x')) pw[+pn] = pv[pn];
      if (Object.keys(pw).length) s.past[k] = pw;
    }
    (Array.isArray(r.custom) ? r.custom : []).forEach(function (c) { c = obj(c); if (isDate(c.date) && c.title) s.custom.push({ id: String(c.id), date: c.date, subj: SUBJ[c.subj] ? c.subj : 'etc', title: String(c.title).slice(0, 80), min: Math.min(600, Math.max(5, +c.min || 30)) }); });
    (Array.isArray(r.wrong) ? r.wrong : []).forEach(function (w) { w = obj(w); if (isDate(w.date) && w.src) s.wrong.push({ id: String(w.id), date: w.date, subj: SUBJ[w.subj] ? w.subj : 'math', unit: String(w.unit || ''), k: KSET[w.k] ? w.k : '', l: LES[w.l] ? w.l : '', p: typeof w.p === 'string' && EX[w.p.replace(/-\d+$/, '')] ? w.p : '', src: String(w.src).slice(0, 80), cause: CAUSES.indexOf(w.cause) > -1 ? w.cause : '개념', memo: String(w.memo || '').slice(0, 300), step: Math.min(3, Math.max(0, +w.step || 0)), next: isDate(w.next) ? w.next : '', last: isDate(obj(w.last).on) ? { on: w.last.on, step: Math.min(2, Math.max(0, +w.last.step || 0)), next: isDate(w.last.next) ? w.last.next : w.last.on } : null }); });
    return s;
  }
  var canSave = true, sync = null, S;
  function load() { try { var t = localStorage.getItem(KEY); return t ? clean(JSON.parse(t)) : fresh(); } catch (e) { return fresh(); } }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { canSave = false; } plan = null; }
  function save() { store(); if (sync) sync.push(); }
  S = load();
  window.addEventListener('storage', function (e) { if (e.key === KEY && !APP) { S = load(); plan = null; render(); } });
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- 일정 ---------- */
  var plan = null;
  /* 기본 일정에 옮긴 일, 직접 넣은 일, 돌아온 오답을 더함 */
  function all() {
    if (plan) return plan;
    var base = P.build(D, S.set), out = {}, at = {};
    function put(d, t) { t.date = d; (out[d] = out[d] || []).push(t); at[t.id] = t; }
    S.wrong.forEach(function (w) {
      /* 오늘 끝낸 복습은 체크된 채로 남겨서 되돌릴 수 있게 함 */
      if (w.last && w.last.on === today()) { put(today(), { id: 'u:' + w.id, subj: 'review', of: w.subj, unit: w.unit, k: w.k, l: w.l, p: w.p, title: w.src + ' 다시 풀기', detail: '', min: 10, wid: w.id, fin: true }); return; }
      if (w.next) put(w.next < today() ? today() : w.next, { id: 'w:' + w.id + ':' + w.step, subj: 'review', of: w.subj, unit: w.unit, k: w.k, l: w.l, p: w.p, title: w.src + ' 다시 풀기', detail: (w.step + 1) + '번째 복습 · 원인: ' + w.cause + (w.memo ? ' · ' + w.memo : ''), min: 10, wid: w.id }); });
    Object.keys(base).forEach(function (d) { base[d].forEach(function (t) { put(S.moved[t.id] || d, t); }); });
    S.custom.forEach(function (c) { put(S.moved[c.id] || c.date, { id: c.id, subj: c.subj, unit: '', title: c.title, detail: '', min: c.min, custom: true }); });
    return (plan = { days: out, at: at });
  }
  var tasks = function (d) { return all().days[d] || []; };
  var done = function (t) { return !!t.fin || isDate(S.done[t.id]); };
  var skipped = function (t) { return S.done[t.id] === 'skip'; };
  function ratio(list) { var l = list.filter(function (t) { return !skipped(t); }); return l.length ? l.filter(done).length / l.length : 0; }
  function missed() {
    var t = today(), from = P.add(t, -14), out = [];
    if (S.since > from) from = S.since;
    for (var d = from; d < t; d = P.add(d, 1)) tasks(d).forEach(function (x) { if (!S.done[x.id] && x.id.indexOf('r-') !== 0) out.push(x); });
    return out;
  }
  function nextStudy(d) { var n = P.add(d, 1); for (var i = 0; i < 30 && P.isOff(n, S.set); i++) n = P.add(n, 1); return n < P.EXAM ? n : d; }
  function weakList() {
    var out = [];
    D.units.math.forEach(function (u) { if (S.lv['math-' + u.id] === 1) out.push({ subj: 'math', id: u.id, title: u.title }); });
    return out;
  }

  /* ---------- 말 ---------- */
  function fmt(d, y) { var x = P.toDate(d); return (y ? x.getFullYear() + '년 ' : '') + (x.getMonth() + 1) + '월 ' + x.getDate() + '일 ' + WD[x.getDay()] + '요일'; }
  function short(d) { var x = P.toDate(d); return (x.getMonth() + 1) + '.' + x.getDate() + '(' + WD[x.getDay()] + ')'; }
  function mins(m) { var h = Math.floor(m / 60); return (h ? h + '시간 ' : '') + (m % 60 ? (m % 60) + '분' : '') || '0분'; }
  function say(m) { var l = $('.live'); if (l) { l.textContent = ''; setTimeout(function () { l.textContent = m; }, 30); } }

  /* ---------- 할 일 한 줄 ---------- */
  function row(t, opt) {
    opt = opt || {};
    var d = done(t), sub = t.of || t.subj, link = t.k ? url('killer', 'killer-' + t.k) : t.p ? url('past', 'past-' + t.p) : t.l ? url('lesson', 'lesson-' + t.l) : t.unit && D.units[sub] ? url(sub, sub + '-' + t.unit) : '';
    var extra = '';
    if (t.weak && !opt.small) {
      var w = weakList().filter(function (x) { return x.subj === t.subj; });
      extra = w.length ? '<p class="t-weak">' + w.slice(0, 4).map(function (x) { return '<a href="' + url(x.subj, x.subj + '-' + x.id) + '">' + esc(x.title) + '</a>'; }).join(', ') + '</p>' : '<p class="t-weak">개념 화면에서 단원마다 자신감을 표시하면 여기에 약한 단원이 나와요.</p>';
    }
    var acts = '';
    if (!opt.small && !d) {
      if (link) acts += '<a href="' + link + '">' + (t.k ? '킬러 세트 열기' : t.p ? '기출 보기' : t.l ? '강의 열기' : '핵심 정리 보기') + '</a>';
      if (t.wid) acts += '<button type="button" data-act="again" data-id="' + esc(t.wid) + '">또 틀렸어요</button>';
      else acts += '<button type="button" data-act="' + (opt.missed ? 'today' : 'next') + '" data-id="' + esc(t.id) + '">' + (opt.missed ? '오늘로 옮기기' : '다음 날로') + '</button>';
      if (opt.missed) acts += '<button type="button" data-act="skip" data-id="' + esc(t.id) + '">넘기기</button>';
      if (t.custom) acts += '<button type="button" data-act="del" data-id="' + esc(t.id) + '">지우기</button>';
    }
    return '<li class="task s-' + t.subj + (d ? ' is-done' : '') + '"><label><input type="checkbox" data-check="' + esc(t.id) + '"' + (d ? ' checked' : '') + '><span class="sun" aria-hidden="true"></span><span class="t-main"><span class="t-sub">' + (t.k && !t.wid ? '킬러' : GROUP[t.unit] && t.subj === 'math' ? GROUP[t.unit] : SUBJ[t.subj]) + '</span>' + (link ? '<a class="t-title" href="' + link + '">' + esc(t.title) + '</a>' : '<span class="t-title">' + esc(t.title) + '</span>') + '</span><span class="t-min">' + t.min + '분</span></label>' +
      (opt.small ? '' : (t.detail && !d ? '<p class="t-det">' + esc(t.detail) + '</p>' : '') + (d ? '' : extra) + (acts ? '<div class="t-act">' + acts + '</div>' : '')) + '</li>';
  }
  function list(ts, opt) { return '<ul class="tasks">' + ts.filter(function (t) { return !skipped(t); }).map(function (t) { return row(t, opt); }).join('') + '</ul>'; }
  function suns(p) {
    var h = '', t = today();
    for (var m = P.monday(p.from); m <= p.to; m = P.add(m, 7)) {
      var l = []; for (var i = 0; i < 7; i++) { var d = P.add(m, i); if (d >= p.from && d <= p.to) l = l.concat(tasks(d)); }
      var r = Math.round(ratio(l) * 100), now = t >= m && t <= P.add(m, 6);
      h += '<a class="wk' + (now ? ' now' : '') + '" style="--f:' + r + '%" href="' + url('planner', 'week-' + m) + '" aria-label="' + short(m) + ' 주, ' + r + '% 완료' + (now ? ', 이번 주' : '') + '"></a>';
    }
    return h;
  }

  /* ---------- 스케줄러 ---------- */
  var view = $('[data-view]'), focusDay = null;
  function hash() { var h = /^(today|week|all|wrong|set)(?:-(\d{4}-\d{2}-\d{2}))?$/.exec(location.hash.slice(1)); return { tab: h ? h[1] : 'today', d: h && h[2] || null }; }
  function clampDay(d) { return d < P.START ? P.START : d > P.EXAM ? P.EXAM : d; }

  function vToday(d) {
    var t = today(), off = P.isOff(d, S.set), ph = P.phaseOf(D, d), l = tasks(d).filter(function (x) { return !skipped(x); });
    var total = l.reduce(function (a, x) { return a + x.min; }, 0), fin = l.filter(done).reduce(function (a, x) { return a + x.min; }, 0);
    var h = '<div class="day-h"><a class="arr" href="#today-' + P.add(d, -1) + '" aria-label="이전 날"' + (d <= P.START ? ' hidden' : '') + '>‹</a><div><h2>' + fmt(d) + '</h2><p>' + (d === t ? '오늘' : d === P.EXAM ? '수능 날' : 'D-' + P.diff(d, P.EXAM)) + (ph ? ' · ' + ph.name + ' 단계' : '') + '</p></div><a class="arr" href="#today-' + P.add(d, 1) + '" aria-label="다음 날"' + (d >= P.EXAM ? ' hidden' : '') + '>›</a></div>';
    if (d !== t && t >= P.START && t <= P.EXAM) h += '<p class="back"><a class="link" href="#today">오늘로 돌아가기</a></p>';
    if (t < P.START && d === P.START) h += '<p class="box">공부는 12월 21일 월요일에 시작해요. 첫날 할 일을 미리 보여 드릴게요.</p>';
    if (!canSave && !APP) h += '<p class="box warn">이 브라우저에서는 기록을 저장할 수 없어요. 비공개 창이라면 일반 창에서 열어 주세요.</p>';
    if (d === P.EXAM) return h + '<p class="box">여기까지 온 것만으로 대단해요. 아는 문제부터, 검산할 시간을 남기고. 잘 다녀오세요.</p>';
    if (d === t) {
      var ms = missed();
      if (ms.length) h += '<details class="miss"><summary>밀린 일 ' + ms.length + '개</summary><div class="miss-all"><button type="button" class="btn btn-s" data-act="today-all">모두 오늘로</button><button type="button" class="btn btn-s" data-act="skip-all">모두 넘기기</button></div>' + list(ms, { missed: true }) + '</details>';
    }
    if (l.length) h += '<div class="meter"><div class="bar"><i style="width:' + (total ? Math.round(fin / total * 100) : 0) + '%"></i></div><p>' + l.filter(done).length + '/' + l.length + '개 완료 · ' + mins(fin) + ' / ' + mins(total) + '</p></div>' + list(l);
    else h += '<p class="box">' + (off ? '쉬는 날이에요. 푹 쉬는 것도 계획이에요.' : '정해진 할 일이 없어요. 아래에서 직접 넣을 수 있어요.') + '</p>';
    h += '<div class="day-f"><button type="button" class="btn btn-line" data-act="off" data-d="' + d + '">' + (off ? '이 날 공부하기' : '이 날 쉬기') + '</button></div>';
    h += '<details class="addbox"><summary>할 일 직접 넣기</summary><form data-form="custom" data-d="' + d + '"><label class="grow">할 일<input name="title" maxlength="80" required></label><label>시간(분)<input name="min" type="number" inputmode="numeric" min="5" max="600" step="5" value="30" required></label><button class="btn">넣기</button></form></details>';
    return h;
  }

  function vWeek(d) {
    var m = P.monday(d), t = today(), h = '', l = [];
    for (var i = 0; i < 7; i++) l = l.concat(tasks(P.add(m, i)));
    h += '<div class="day-h"><a class="arr" href="#week-' + P.add(m, -7) + '" aria-label="이전 주"' + (m <= P.START ? ' hidden' : '') + '>‹</a><div><h2>' + short(m) + ' ~ ' + short(P.add(m, 6)) + '</h2><p>' + Math.round(ratio(l) * 100) + '% 완료 · 전체 ' + mins(l.reduce(function (a, x) { return a + x.min; }, 0)) + '</p></div><a class="arr" href="#week-' + P.add(m, 7) + '" aria-label="다음 주"' + (P.add(m, 7) > P.EXAM ? ' hidden' : '') + '>›</a></div><div class="week">';
    for (i = 0; i < 7; i++) {
      var x = P.add(m, i), ts = tasks(x);
      if (x > P.EXAM) break;
      h += '<section class="wd' + (x === t ? ' now' : '') + '"><h3><a href="#today-' + x + '">' + short(x) + '</a></h3>' + (x === P.EXAM ? '<p class="empty">수능 날</p>' : ts.length ? list(ts, { small: true }) : '<p class="empty">' + (P.isOff(x, S.set) ? '쉬는 날' : '할 일 없음') + '</p>') + '</section>';
    }
    return h + '</div>';
  }

  function vAll() {
    var t = today();
    return '<h2>전체 일정</h2><p class="note">동그라미 하나가 일주일이에요. 누르면 그 주로 가요.</p><ol class="phases">' + D.phases.map(function (p) {
      return '<li' + (t >= p.from && t <= p.to ? ' class="now"' : '') + '><div class="ph-h"><h3>' + p.name + '</h3><span>' + short(p.from) + ' ~ ' + short(p.to) + '</span></div><p>' + p.what + '</p><div class="suns">' + suns(p) + '</div><p class="goal">목표: ' + p.goal + '</p></li>';
    }).join('') + '</ol>';
  }

  function vWrong() {
    var act = S.wrong.filter(function (w) { return w.next; }).sort(function (a, b) { return a.next < b.next ? -1 : 1; }), fin = S.wrong.filter(function (w) { return !w.next; });
    var cnt = CAUSES.map(function (c) { return [c, S.wrong.filter(function (w) { return w.cause === c; }).length]; });
    var item = function (w) { return '<li class="s-' + w.subj + '"><div><span class="t-sub">' + (w.k ? '킬러' : w.p ? '기출' : GROUP[w.unit] || SUBJ[w.subj]) + '</span><b>' + esc(w.src) + '</b><p>' + w.cause + (w.memo ? ' · ' + esc(w.memo) : '') + '</p><p class="nx">' + (w.next ? '복습 ' + w.step + '/3 · 다음 ' + short(w.next) : '졸업했어요') + '</p></div><button type="button" class="btn btn-s" data-act="wdel" data-id="' + esc(w.id) + '">지우기</button></li>'; };
    return '<h2>오답 노트</h2><p class="note">넣으면 3일, 14일, 42일 뒤에 하루 할 일로 다시 나와요. 세 번 모두 맞히면 졸업이에요.</p>' +
      '<form class="wform" data-form="wrong"><label>틀린 까닭<select name="cause">' + CAUSES.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></label><label class="grow">문제<input name="src" maxlength="80" required placeholder="예: 2027 수능 21번"></label><label class="grow">메모<input name="memo" maxlength="300" placeholder="예: 아래끝을 대입할 때 부호를 빠뜨림"></label><button class="btn">오답 노트에 넣기</button></form>' +
      (S.wrong.length ? '<ul class="causes">' + cnt.map(function (c) { return '<li><b>' + c[1] + '</b>' + c[0] + '</li>'; }).join('') + '</ul>' : '') +
      (act.length ? '<h3>복습 중 ' + act.length + '개</h3><ul class="wlist">' + act.map(item).join('') + '</ul>' : '<p class="box">' + (fin.length ? '복습할 오답이 없어요.' : '아직 넣은 오답이 없어요. 첫 시험을 채점한 뒤 여기에 넣어 보세요.') + '</p>') +
      (fin.length ? '<details class="addbox"><summary>졸업한 문제 ' + fin.length + '개</summary><ul class="wlist">' + fin.map(item).join('') + '</ul></details>' : '');
  }

  function vSet() {
    var s = S.set;
    return '<h2>설정</h2>' + (ME && ME.admin ? '<h3>회원 관리</h3><p class="note">승인한 사람만 공부 페이지를 볼 수 있어요.</p><div data-members><p class="empty">회원 목록을 불러오는 중이에요.</p></div>' : '') + '<form class="sform" data-form="set"><label>쉬는 요일<select name="rest">' + WD.map(function (w, i) { return '<option value="' + i + '"' + (s.rest === i ? ' selected' : '') + '>' + w + '요일</option>'; }).join('') + '<option value="7"' + (s.rest === 7 ? ' selected' : '') + '>쉬지 않음</option></select></label>' +
      '<label>킬러 실전개념<select name="killer"><option value="1"' + (s.killer === 1 ? ' selected' : '') + '>하루 한 세트 (과목을 돌아가며)</option><option value="3"' + (s.killer === 3 ? ' selected' : '') + '>하루 세 세트 (세 과목 모두)</option></select></label></form><p class="note">바꾸면 바로 일정에 반영돼요. 체크한 기록은 그대로 남아요.</p>' +
      (ME ? '<h3>계정</h3><p>' + esc(ME.email) + '</p><div class="btns"><button type="button" class="btn btn-line" data-act="logout">로그아웃</button></div>' : '') +
      (APP ? '<h3>기록</h3><p>같은 ' + (ME ? '' : 'Claude ') + '계정으로 ' + (ME ? '로그인하면' : '열면') + ' 휴대폰과 컴퓨터에서 기록이 이어져요.</p><p class="note" data-sync></p><div class="btns">' + (files ? '<button type="button" class="btn btn-line" data-act="export">파일로도 저장</button>' : '') :
        '<h3>기록 옮기기</h3><p>기록은 지금 쓰는 브라우저에만 저장돼요. 다른 기기에서 이어서 하려면 파일로 저장한 뒤 그 기기에서 불러오세요. 불러오면 그 기기의 기록은 파일의 기록으로 바뀌어요.</p><div class="btns"><button type="button" class="btn" data-act="export">기록 파일로 저장</button>') +
      '<label class="btn btn-line">기록 불러오기<input type="file" accept="application/json,.json" data-import class="sr"></label></div>' +
      '<h3>처음부터 다시</h3><p>체크, 오답, 설정을 모두 지워요. 되돌릴 수 없으니 먼저 파일로 저장해 두세요.</p><button type="button" class="btn btn-line" data-act="reset">기록 모두 지우기</button>';
  }

  /* 저장 상태: 문제가 있을 때만 위쪽에 알리고, 설정에는 늘 보여 줌 */
  var syncNow = 'wait', files = null, SAY = { wait: '기록을 불러오는 중이에요.', saving: '저장하는 중이에요.', saved: '모두 저장했어요.', offline: '연결이 끊겼어요. 바뀐 기록은 이 기기에 모아 두고, 다시 연결되면 보낼게요.', local: '지금은 이 기기에만 저장하고 있어요. ' + (ME ? '다시 로그인하면' : 'Claude에 로그인한 뒤 다시 열면') + ' 다른 기기와 이어져요.', full: '저장 공간이 가득 찼어요. 졸업한 오답을 지워 주세요.' };
  function showSync() { if (!APP) return; $$('[data-sync]').forEach(function (e) { e.textContent = SAY[syncNow]; }); var b = $('[data-sync-bar]'); b.hidden = ['offline', 'local', 'full'].indexOf(syncNow) < 0; b.textContent = SAY[syncNow]; }
  /* 회원 관리(관리자만) */
  function members() {
    ME.admin.list().then(function (l) {
      var el = $('[data-members]'); if (!el) return;
      var item = function (u) {
        var says = u.is_admin ? '관리자' : u.member ? '승인한 회원' : u.confirmed ? '승인을 기다려요' : '아직 이메일을 확인하지 않았어요';
        return '<li><div><b>' + esc(u.email) + '</b><p class="nx">' + says + ' · 가입 ' + short(P.toStr(new Date(u.joined))) + '</p></div>' + (u.is_admin || !u.confirmed && !u.member ? '' : '<button type="button" class="btn btn-s" data-act="' + (u.member ? 'revoke' : 'approve') + '" data-id="' + esc(u.user_id) + '" data-mail="' + esc(u.email) + '">' + (u.member ? '승인 취소' : '승인') + '</button>') + '</li>';
      };
      el.innerHTML = '<ul class="wlist">' + l.map(item).join('') + '</ul>';
    }, function () { var el = $('[data-members]'); if (el) el.innerHTML = '<p class="box warn">회원 목록을 불러오지 못했어요. 인터넷을 확인하고 설정을 다시 열어 주세요.</p>'; });
  }
  window.addEventListener('study-admin', function () { if (view && hash().tab === 'set' && !typing()) renderPlanner(); });
  function setMember(id, on) { ME.admin.set(id, on).then(function (ok) { say(ok ? (on ? '승인했어요' : '승인을 취소했어요') : '바꾸지 못했어요'); members(); }, function () { ask('지금은 바꿀 수 없어요. 잠시 뒤에 다시 해 주세요.'); }); }
  function renderPlanner() {
    var h = hash(), t = clampDay(today());
    focusDay = h.d ? clampDay(h.d) : t;
    $$('.tabs a').forEach(function (a) { if (a.getAttribute('href') === '#' + h.tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var open = $$('details', view).filter(function (x) { return x.open; }).map(function (x) { return x.className; });
    view.innerHTML = h.tab === 'week' ? vWeek(focusDay) : h.tab === 'all' ? vAll() : h.tab === 'wrong' ? vWrong() : h.tab === 'set' ? vSet() : vToday(focusDay);
    $$('details', view).forEach(function (x) { if (open.indexOf(x.className) > -1) x.open = true; });
    showSync();
    if (h.tab === 'set' && ME && ME.admin) members();
  }

  /* ---------- 홈·과목 페이지 ---------- */
  function renderPages() {
    var t = today(), n = P.diff(t, P.EXAM), el;
    $$('[data-dday-short]').forEach(function (e) { e.textContent = n > 0 ? 'D-' + n : n === 0 ? 'D-DAY' : ''; });
    renderKiller(); renderLessons(); renderPast();
    if ((el = $('[data-dday]'))) {
      el.textContent = n > 0 ? n + '일' : n === 0 ? '오늘' : '끝';
      $('[data-dday-label]').textContent = n > 0 ? '수능까지' : n === 0 ? '수능 날이에요' : '2028학년도 수능이';
      var ph = P.phaseOf(D, t);
      $('[data-phase-now]').innerHTML = t < P.START ? '공부는 12월 21일 월요일에 시작해요.<br>첫 주에는 시험 세 번으로 약점을 찾아요.' : ph ? '지금은 <b>' + ph.name + '</b> 단계예요.<br>' + ph.what : '수고 많았어요.';
      var d = clampDay(t), l = tasks(d).filter(function (x) { return !skipped(x); });
      $('[data-today-title]').textContent = t < P.START ? '첫날 할 일' : '오늘 할 일';
      $('[data-home-tasks]').innerHTML = l.length ? list(l, { small: true }) : '<p class="empty">' + (d === P.EXAM ? '잘 다녀오세요.' : '오늘은 쉬는 날이에요.') + '</p>';
      D.phases.forEach(function (p) { $('[data-suns="' + p.id + '"]').innerHTML = suns(p); $('[data-phase="' + p.id + '"]').classList.toggle('now', t >= p.from && t <= p.to); });
    }
    $$('[data-progress]').forEach(function (e) {
      var k = e.getAttribute('data-progress'), us = D.units.math.filter(function (u) { return u.group === k; }), ok = us.filter(function (u) { return S.lv['math-' + u.id] === 3; }).length;
      e.textContent = ok ? '자신 있음 ' + ok + '/' + us.length : '단원 ' + us.length + '개';
    });
    $$('[data-lv]').forEach(function (g) { var v = S.lv[g.getAttribute('data-lv')]; $$('button', g).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-v') === v)); }); });
    $$('[data-lv-mark]').forEach(function (m) { var v = S.lv[m.getAttribute('data-lv-mark')]; m.textContent = v ? ['', '아직', '보통', '자신 있음'][v] : ''; m.setAttribute('data-v', v || 0); });
    $$('[data-subject-next]').forEach(function (el) {
      var k = el.getAttribute('data-subject-next'), out = [], x = clampDay(t);
      for (; x < P.EXAM && out.length < 3; x = P.add(x, 1)) tasks(x).forEach(function (q) { if (q.subj === k && !S.done[q.id] && out.length < 3) out.push(q); });
      el.innerHTML = '<h2 class="h-s">다음 일정</h2>' + (out.length ? '<ul class="nexts">' + out.map(function (q) { return '<li><a href="' + url('planner', 'today-' + q.date) + '"><span>' + short(q.date) + '</span>' + esc(q.title) + '</a></li>'; }).join('') + '</ul>' : '<p class="empty">남은 일정이 없어요.</p>');
    });
  }
  /* ---------- 킬러 세트: 채점과 정리 ---------- */
  var kdone = function (id) { var z = S.kn[id] || {}; return !!(z.q1 && z.q2 && z.q3 && z.n); };
  function renderKiller() {
    $$('[data-killer-progress]').forEach(function (e) { var n = D.killer.filter(function (u) { return kdone(u.id); }).length; e.textContent = n ? n + '/' + D.killer.length + '세트 정리했어요' : '몸풀기, 킬러, 변형 문제를 차례로'; });
    if (!$('[data-kn]')) return;
    $$('[data-mark]').forEach(function (g) { var v = (S.kn[g.getAttribute('data-mark')] || {})['q' + g.getAttribute('data-n')]; $$('button', g).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === v)); }); });
    $$('[data-kn]').forEach(function (t) { if (t !== document.activeElement) t.value = (S.kn[t.getAttribute('data-kn')] || {}).n || ''; });
    $$('[data-kn-mark]').forEach(function (m) { var id = m.getAttribute('data-kn-mark'), z = S.kn[id] || {}, n = ['q1', 'q2', 'q3'].filter(function (q) { return z[q]; }).length, r = ['q1', 'q2', 'q3'].filter(function (q) { return z[q] === 'o'; }).length; m.textContent = kdone(id) ? r + '/3 · 정리함' : n ? r + '/3' : z.n ? '정리함' : ''; });
    var el = $('[data-killer-today]'), t = clampDay(today()), out = [], x = t;
    for (; x < P.EXAM && !out.length; x = P.add(x, 1)) out = tasks(x).filter(function (q) { return q.k && !q.wid && !S.done[q.id]; });
    el.innerHTML = '<h2 class="h-s">' + (out[0] && out[0].date === today() ? '오늘 세트' : '다음 세트') + '</h2>' + (out.length ? '<ul class="nexts">' + out.map(function (q) { return '<li><a href="' + url('killer', 'killer-' + q.k) + '"><span>' + short(q.date) + '</span>' + esc(KSET[q.k].title) + '</a></li>'; }).join('') + '</ul>' : '<p class="empty">남은 세트가 없어요.</p>');
  }
  function kset(id, key, v) { var z = S.kn[id] = Object.assign({}, S.kn[id]); if (v) z[key] = v; else delete z[key]; if (!Object.keys(z).length) delete S.kn[id]; }
  var noteTimer = 0;
  function saveNote(t) {
    clearTimeout(noteTimer); var id = t.getAttribute('data-kn'), v = t.value.trim();
    if (((S.kn[id] || {}).n || '') === v) return;
    kset(id, 'n', v); save(); renderKiller(); $('[data-kn-saved="' + id + '"]').textContent = v ? '정리를 저장했어요.' : '';
  }
  document.addEventListener('input', function (e) { var t = e.target; if (!t.hasAttribute || !t.hasAttribute('data-kn')) return; clearTimeout(noteTimer); noteTimer = setTimeout(function () { saveNote(t); }, 1200); });
  document.addEventListener('focusout', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-kn')) saveNote(e.target); });

  function render() { renderPages(); if (view) renderPlanner(); }
  /* 다른 기기에서 온 변경: 글을 쓰는 중이면 다 쓴 뒤에 화면을 바꿈 */
  var late = false, typing = function () { var a = document.activeElement; return !!(a && view && view.contains(a) && /^(INPUT|SELECT)$/.test(a.tagName) && a.type !== 'checkbox'); };
  function renderSafe() { if (typing()) { late = true; renderPages(); } else render(); }
  document.addEventListener('focusout', function () { setTimeout(function () { if (late && !typing()) { late = false; render(); } }, 60); });

  /* 앱: 주소의 #이름에 맞는 화면만 보임 */
  function route(top) {
    if (!APP) { if (view) renderPlanner(); else if ($('[data-lesson]')) showLesson(location.hash.slice(8)); else if ($('[data-past]')) showPast(location.hash.slice(6)); else openUnit(); return; }
    var h = location.hash.slice(1), one = h.split('-')[0], pg = D.units[one] || one === 'killer' || one === 'past' ? one : one === 'lesson' && LES[h.slice(7)] ? 'lesson' : /^(today|week|all|wrong|set)(-|$)/.test(h) ? 'planner' : 'home';
    $$('[data-page]').forEach(function (x) { x.hidden = x.getAttribute('data-page') !== pg; });
    $$('.menu a').forEach(function (x) { if (x.getAttribute('href') === (pg === 'planner' ? '#today' : pg === 'lesson' ? '#math' : '#' + pg)) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    if (pg === 'planner') renderPlanner();
    if (pg === 'lesson') showLesson(h.slice(7)); else if (pg === 'past') { if (top) window.scrollTo(0, 0); showPast(h.slice(5)); return; } else math($('[data-page="' + pg + '"]'));
    if (top) window.scrollTo(0, 0);
    openUnit();
  }
  /* ---------- 평가원 기출 ---------- */
  var pastAt = '', CIR = ['', '①', '②', '③', '④', '⑤'], UT = {};
  D.units.math.forEach(function (u) { UT[u.id] = u.title; });
  var pans = function (e, n) { var a = e.ans[n - 1]; return n < 16 || n > 22 && n < 29 ? CIR[a] : String(a); };
  function pscore(e) { var m = S.past[e.id] || {}, r = { n: 0, o: 0, s: 0 }; D.pts.forEach(function (p, i) { var v = m[i + 1]; if (v) r.n++; if (v === 'o') { r.o++; r.s += p; } }); return r; }
  var psay = function (r) { return r.n === 30 ? r.s + '점' : r.n ? r.n + '/30' : '아직'; };
  /* 한 문항 채점. 틀리면 오답 노트에도 넣음 */
  function pmark(e, n, v) {
    var m = S.past[e.id] = Object.assign({}, S.past[e.id]), key = e.id + '-' + n;
    if (v) m[n] = v; else delete m[n];
    if (!Object.keys(m).length) delete S.past[e.id];
    if (v !== 'x' || S.wrong.some(function (w) { return w.p === key && w.next; })) return 0;
    addWrong({ subj: 'math', unit: e.q[n] ? e.q[n][0] : '', p: key, src: e.t + ' ' + n + '번', cause: '발상', memo: '' }); return 1;
  }
  function pbtn(e, n) {
    var v = (S.past[e.id] || {})[n], b = function (x, t) { return '<button type="button" data-v="' + x + '" aria-pressed="' + (v === x) + '">' + t + '</button>'; };
    return '<div class="mark" role="group" aria-label="' + n + '번 채점" data-pmark="' + e.id + '" data-n="' + n + '">' + b('o', '맞혔어요') + b('x', '틀렸어요') + '</div>';
  }
  function pitem(e, n, named) {
    var q = e.q[n], set = KSET[q[3]];
    return '<li class="pq" id="past-' + e.id + '-' + n + '"><p class="pq-h"><b>' + (named ? '<a href="' + url('past', 'past-' + e.id + '-' + n) + '">' + e.t + ' ' + n + '번</a>' : n + '번') + '</b>' + (named ? '' : '<span>' + UT[q[0]] + '</span>') + '</p><p>' + esc(q[1]) + '</p>' +
      (q[2] ? '<details class="ans hint" data-k="h' + e.id + n + '"><summary>첫 단계 힌트</summary><p>' + esc(q[2]) + '</p></details>' : '') +
      '<details class="ans" data-k="a' + e.id + n + '"><summary>정답 보기</summary><p class="ans-a"><b>답</b> ' + pans(e, n) + '</p></details>' +
      (set ? '<a class="pq-k" href="' + url('killer', 'killer-' + set.id) + '">킬러 세트: ' + esc(set.title) + '</a>' : '') + pbtn(e, n) + '</li>';
  }
  function pList() {
    var ys = [], h = '<section class="psec"><h2>시험 고르기</h2><table class="pgrid"><thead><tr><th scope="col">학년도</th><th scope="col">6월</th><th scope="col">9월</th><th scope="col">수능</th></tr></thead><tbody>';
    D.past.forEach(function (e) { if (ys.indexOf(e.y) < 0) ys.push(e.y); });
    ys.forEach(function (y) { h += '<tr><th scope="row">' + y + '</th>' + D.past.filter(function (e) { return e.y === y; }).map(function (e) { var r = pscore(e); return '<td><a href="' + url('past', 'past-' + e.id) + '" aria-label="' + e.t + ', ' + (r.n ? psay(r) : '아직 채점하지 않음') + '"' + (r.n ? ' class="on"' : '') + '>' + psay(r) + '</a></td>'; }).join('') + '</tr>'; });
    h += '</tbody></table></section><section class="psec"><h2>단원별 4점 문항</h2><ol class="rows">';
    D.units.math.forEach(function (u) {
      var c = 0, n = 0, o = 0;
      D.past.forEach(function (e) { for (var i in e.q) if (e.q[i][0] === u.id) { c++; var v = (S.past[e.id] || {})[i]; if (v) n++; if (v === 'o') o++; } });
      h += '<li class="s-math"><a href="' + url('past', 'past-u-' + u.id) + '"><span class="row-n">' + u.title + '</span><span class="row-d">' + u.group + ' · ' + c + '문항</span><span class="row-p">' + (n ? '정답률 ' + Math.round(o / n * 100) + '%' : '아직') + '</span></a></li>';
    });
    return h + '</ol></section>';
  }
  function pUnit(u) {
    var h = '<p class="back"><a class="link" href="' + url('past', 'past') + '">기출 목록</a></p><h2>' + UT[u] + ' 4점 문항</h2><p class="note">최근 시험부터 있어요. 구조만 보고 풀이의 첫 줄을 말해 본 뒤 시험지에서 풀어 보세요.</p><ol class="plist">';
    D.past.slice().sort(function (a, b) { return b.y - a.y || D.past.indexOf(b) - D.past.indexOf(a); }).forEach(function (e) { for (var n in e.q) if (e.q[n][0] === u) h += pitem(e, +n, true); });
    return h + '</ol>';
  }
  function pExam(e) {
    var r = pscore(e), four = function (a, b) { return Object.keys(e.q).filter(function (n) { return +n >= a && +n <= b; }).map(function (n) { return pitem(e, +n); }).join(''); };
    var btn = function (l, t, c) { return l ? '<a class="btn' + (c || ' btn-line') + '" href="' + esc(l) + '" target="_blank" rel="noopener">' + t + '</a>' : ''; };
    var h = '<p class="back"><a class="link" href="' + url('past', 'past') + '">기출 목록</a></p><h2>' + e.t + '</h2><p class="pscore">' + (r.n ? (r.n === 30 ? '<b>' + r.s + '점</b> ' : '<b>' + r.n + '/30</b> 채점 · ') + '맞힘 ' + r.o + ' · 틀림 ' + (r.n - r.o) : '100분을 재고 푼 뒤 답을 넣어 주세요.') + '</p>' +
      '<div class="btns">' + btn(e.paper, '시험지 열기', ' ') + btn(e.key, /hsj/.test(e.key) ? '정답·해설 열기' : '정답표 열기') + btn(e.sol, '풀이 열기') + '</div>' +
      '<details class="addbox pgrade" data-k="g' + e.id + '"><summary>답 넣고 한 번에 채점</summary><form data-form="past" data-ex="' + e.id + '"><p class="note">선다형은 번호(1~5), 단답형은 수를 넣어요. 빈칸은 채점하지 않아요. 확률과 통계를 고른 시험지 기준이에요.</p><div class="pin">' +
      D.pts.map(function (p, i) { var n = i + 1; return '<label><span>' + n + '</span><input name="a' + n + '" inputmode="numeric" pattern="[0-9]{1,3}" maxlength="3" autocomplete="off" aria-label="' + n + '번 답"></label>'; }).join('') + '</div><button class="btn">채점하기</button></form></details>';
    h += '<h3>공통 4점 문항</h3><ol class="plist">' + four(1, 22) + '</ol><h3>확률과 통계 4점 문항</h3><ol class="plist">' + four(23, 30) + '</ol>';
    h += '<details class="addbox" data-k="s' + e.id + '"><summary>2점·3점 문항 정답과 채점</summary><ol class="pshort">' + D.pts.map(function (p, i) { var n = i + 1; return p === 4 ? '' : '<li><b>' + n + '번</b><span>' + pans(e, n) + '</span>' + pbtn(e, n) + '</li>'; }).join('') + '</ol></details>';
    return h;
  }
  function renderPast() {
    var el = $('[data-past]'); if (!el || !D.past || APP && !/^#past(-|$)/.test(location.hash)) return;
    var open = {}, val = {}, at = document.activeElement, f = at && el.contains(at) ? at.name || '' : '', ids = pastAt.replace(/-\d+$/, '');
    if (!EX[ids]) ids = pastAt;
    if (el._at === ids) { $$('details[data-k]', el).forEach(function (d) { if (d.open) open[d.getAttribute('data-k')] = 1; }); $$('input', el).forEach(function (i) { val[i.name] = i.value; }); }
    el.innerHTML = EX[ids] ? pExam(EX[ids]) : /^u-/.test(ids) && UT[ids.slice(2)] ? pUnit(ids.slice(2)) : pList();
    el._at = ids;
    var lede = $('.lede', el.parentNode); if (lede) lede.hidden = !/pgrid/.test(el.innerHTML);
    $$('details[data-k]', el).forEach(function (d) { if (open[d.getAttribute('data-k')]) d.open = true; });
    $$('input', el).forEach(function (i) { if (val[i.name]) i.value = val[i.name]; });
    if (f) { var b = $('[name="' + f + '"]', el); if (b) b.focus(); }
  }
  function showPast(h) { pastAt = h; renderPast(); var q = /-\d+$/.test(h) && EX[h.replace(/-\d+$/, '')] && document.getElementById('past-' + h); if (q) q.scrollIntoView(); }

  /* 하루 강의: 하나만 보임 */
  function showLesson(id) { if (!LES[id]) id = D.lessons[0].id; $$('[data-lesson]').forEach(function (x) { x.hidden = x.getAttribute('data-lesson') !== id; }); math($('[data-lesson="' + id + '"]')); renderLessons(); if (!APP) window.scrollTo(0, 0); }
  /* 강의가 들어 있는 할 일 */
  function lessonTask(id) { var a = all().at; for (var k in a) if (a[k].l === id && !a[k].wid) return a[k]; return null; }
  function renderLessons() {
    $$('[data-l-mark]').forEach(function (m) { var t = lessonTask(m.getAttribute('data-l-mark')); m.textContent = t && done(t) ? '끝냈어요' : t ? short(t.date) : ''; });
    $$('[data-l-done]').forEach(function (b) { var t = lessonTask(b.getAttribute('data-l-done')), d = t && done(t); b.hidden = !t; b.textContent = d ? '끝냈어요. 누르면 취소해요' : '다 했어요, 일정에 체크하기'; b.setAttribute('aria-pressed', String(!!d)); });
  }
  /* 수식은 처음 보는 화면만 그림 */
  function math(el) {
    if (!el || el._math || !window.renderMathInElement) return;
    el._math = true;
    window.renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
  }

  /* 화면 안에서 묻기 */
  function ask(msg, yes) {
    return new Promise(function (ok) {
      var d = document.createElement('dialog'); d.className = 'ask';
      d.innerHTML = '<p></p><div class="btns"><button type="button" class="btn" value="1"></button>' + (yes ? '<button type="button" class="btn btn-line" value="">그만두기</button>' : '') + '</div>';
      $('p', d).textContent = msg; $('.btn', d).textContent = yes || '확인';
      d.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { d._v = b.value === '1'; d.close(); } });
      d.addEventListener('close', function () { d.remove(); ok(!!d._v); });
      document.body.appendChild(d); d.showModal();
    });
  }

  /* ---------- 오답 ---------- */
  function addWrong(w) { w.id = uid('w'); w.date = today(); w.step = 0; w.next = P.add(today(), GAPS[0]); S.wrong.push(w); save(); }

  /* ---------- 동작 ---------- */
  document.addEventListener('change', function (e) {
    var c = e.target, id = c.getAttribute && c.getAttribute('data-check');
    if (id) {
      var t = all().at[id];
      if (t && t.wid) {
        /* 오답 복습: 체크하면 다음 간격으로 넘어감 */
        var w = S.wrong.filter(function (x) { return x.id === t.wid; })[0];
        if (w && t.fin) { w.step = w.last.step; w.next = w.last.next; w.last = null; }
        else if (w) { w.last = { on: today(), step: w.step, next: w.next }; w.step++; w.next = w.step < 3 ? P.add(w.date, GAPS[w.step]) : ''; if (w.next && w.next <= today()) w.next = P.add(today(), GAPS[w.step] - GAPS[w.step - 1]); say(w.next ? '다음 복습은 ' + short(w.next) + '이에요' : '졸업했어요'); }
      } else if (c.checked) S.done[id] = today(); else delete S.done[id];
      save(); render();
      var again = $('[data-check="' + id.replace(/"/g, '') + '"]'); if (again) again.focus();
      return;
    }
    if (c.form && c.form.getAttribute('data-form') === 'set') {
      var f = c.form; S.set.rest = +f.rest.value; S.set.killer = +f.killer.value;
      save(); say('일정에 반영했어요'); renderPages(); return;
    }
    if (c.hasAttribute && c.hasAttribute('data-import') && c.files[0]) {
      var r = new FileReader();
      r.onload = function () {
        try { var j = JSON.parse(r.result); if (!j || j.v !== 1 || !j.set) throw 0; } catch (x) { ask('오독에서 저장한 기록 파일이 아니에요. 다른 파일을 골라 주세요.'); return; }
        ask('지금 기록을 파일의 기록으로 바꿀까요?', '바꾸기').then(function (y) { if (y) { S = clean(j); save(); render(); say('기록을 불러왔어요'); } });
      };
      r.readAsText(c.files[0]); c.value = '';
    }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target, k = f.getAttribute('data-form'); if (!k) return; e.preventDefault();
    if (k === 'custom') { var v = f.title.value; v = f.elements.title.value.trim(); if (!v) return; S.custom.push({ id: uid('c'), date: f.getAttribute('data-d'), subj: 'etc', title: v, min: +f.elements.min.value || 30 }); save(); render(); say('할 일을 넣었어요'); }
    if (k === 'past') {
      var ex = EX[f.getAttribute('data-ex')], cnt = 0, add = 0, ok = 0;
      for (var q = 1; q <= 30; q++) { var an = f.elements['a' + q].value.trim(); if (!an) continue; cnt++; var good = +an === ex.ans[q - 1]; if (good) ok++; add += pmark(ex, q, good ? 'o' : 'x'); }
      if (!cnt) { ask('답을 하나 이상 넣어 주세요.'); return; }
      f.reset(); f.closest('details').open = false; save(); render(); window.scrollTo(0, 0); ask(cnt + '문항 중 ' + ok + '문항을 맞혔어요.' + (pscore(ex).n === 30 ? ' 점수는 ' + pscore(ex).s + '점이에요.' : '') + (add ? ' 틀린 ' + add + '문항은 오답 노트에 넣었고 3일 뒤에 다시 나와요.' : '')); return;
    }
    if (k === 'wrong') { var s = f.elements.src.value.trim(); if (!s) return; addWrong({ subj: 'math', unit: '', src: s, cause: f.elements.cause.value, memo: f.elements.memo.value.trim() }); render(); say('오답 노트에 넣었어요'); }
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var g = b.closest('[data-lv]');
    if (g) { var key = g.getAttribute('data-lv'), v = +b.getAttribute('data-v'); if (S.lv[key] === v) delete S.lv[key]; else S.lv[key] = v; save(); renderPages(); return; }
    g = b.closest('[data-mark]');
    if (g) {
      var kid = g.getAttribute('data-mark'), n = g.getAttribute('data-n'), mv = b.getAttribute('data-v'), was = (S.kn[kid] || {})['q' + n], src = KSET[kid].title + ' ' + ['몸풀기', '킬러', '변형'][n - 1];
      kset(kid, 'q' + n, was === mv ? '' : mv);
      if (mv === 'x' && was !== 'x' && !S.wrong.some(function (w) { return w.k === kid && w.src === src && w.next; })) { addWrong({ subj: 'math', unit: '', k: kid, src: src, cause: '발상', memo: '' }); say('오답 노트에도 넣었어요. 3일 뒤에 다시 나와요'); } else save();
      renderPages(); return;
    }
    g = b.closest('[data-pmark]');
    if (g) {
      var pe = EX[g.getAttribute('data-pmark')], pq = +g.getAttribute('data-n'), pv = b.getAttribute('data-v'), sel = '[data-pmark="' + pe.id + '"][data-n="' + pq + '"] [data-v=' + pv + ']';
      var put = pmark(pe, pq, (S.past[pe.id] || {})[pq] === pv ? '' : pv); save(); renderPages(); if (put) say('오답 노트에도 넣었어요. 3일 뒤에 다시 나와요');
      var back = $(sel); if (back) back.focus({ preventScroll: true }); return;
    }
    if (b.hasAttribute('data-wrong-add')) { addWrong({ subj: b.getAttribute('data-subj'), unit: b.getAttribute('data-unit'), l: b.getAttribute('data-l') || '', src: b.getAttribute('data-src'), cause: '개념', memo: '' }); b.textContent = '넣었어요. 3일 뒤에 다시 만나요'; b.disabled = true; return; }
    if (b.hasAttribute('data-jump')) { document.getElementById(b.getAttribute('data-jump')).scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); return; }
    if (b.hasAttribute('data-l-done')) { var lt = lessonTask(b.getAttribute('data-l-done')); if (lt) { if (done(lt)) delete S.done[lt.id]; else S.done[lt.id] = today(); save(); render(); say(done(lt) ? '일정에 체크했어요' : '체크를 취소했어요'); } return; }
    var a = b.getAttribute('data-act'), id = b.getAttribute('data-id'); if (!a) return;
    if (a === 'next') { S.moved[id] = nextStudy(focusDay); say('다음 공부하는 날로 옮겼어요'); }
    else if (a === 'again') S.wrong.forEach(function (w) { if (w.id === id) { w.date = today(); w.step = 0; w.next = P.add(today(), GAPS[0]); w.last = null; say('3일 뒤부터 다시 복습해요'); } });
    else if (a === 'today') S.moved[id] = today();
    else if (a === 'today-all') missed().forEach(function (t) { S.moved[t.id] = today(); });
    else if (a === 'skip') S.done[id] = 'skip';
    else if (a === 'skip-all') missed().forEach(function (t) { S.done[t.id] = 'skip'; });
    else if (a === 'del') { S.custom = S.custom.filter(function (c) { return c.id !== id; }); delete S.done[id]; delete S.moved[id]; }
    else if (a === 'wdel') { ask('이 오답을 지울까요?', '지우기').then(function (y) { if (y) { S.wrong = S.wrong.filter(function (w) { return w.id !== id; }); save(); render(); } }); return; }
    else if (a === 'off') { var d = b.getAttribute('data-d'); S.set.off[d] = !P.isOff(d, S.set); }
    else if (a === 'reset') { ask('기록을 모두 지울까요? 되돌릴 수 없어요.', '모두 지우기').then(function (y) { if (y) { S = fresh(); save(); render(); say('기록을 지웠어요'); } }); return; }
    else if (a === 'approve') { setMember(id, true); return; }
    else if (a === 'revoke') { ask(b.getAttribute('data-mail') + ' 님의 승인을 취소할까요? 공부 기록은 지워지지 않아요.', '승인 취소').then(function (y) { if (y) setMember(id, false); }); return; }
    else if (a === 'logout') { ask(syncNow === 'saved' ? '로그아웃할까요? 기록은 계정에 저장되어 있어요.' : '아직 보내지 못한 기록이 있어요. 지금 로그아웃하면 그 기록은 사라져요.', '로그아웃').then(function (y) { if (y) ME.signOut(); }); return; }
    else if (a === 'export') {
      if (APP) { if (files) files.save({ filename: 'odok-study-' + today() + '.json', data: JSON.stringify(S) }).then(function () { say('저장했어요'); }, function (e) { if (!e || e.code !== 'declined') ask('지금은 파일로 저장할 수 없어요. 기록은 자동으로 저장되고 있으니 걱정하지 않아도 돼요.'); }); return; }
      var u = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })), l = document.createElement('a');
      l.href = u; l.download = 'odok-study-' + today() + '.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); return;
    } else return;
    save(); render();
  });
  window.addEventListener('hashchange', function () { route(true); });
  function openUnit() { var el = location.hash && document.getElementById(location.hash.slice(1)); if (!el) return; if (el.classList.contains('unit')) el.open = true; if (el.matches('.unit,.grp')) el.scrollIntoView(); }
  /* 자정이 지나거나 다시 돌아왔을 때 날짜를 새로 고침 */
  var seen = today();
  document.addEventListener('visibilitychange', function () { if (!document.hidden && today() !== seen) { seen = today(); plan = null; render(); } });

  render();
  if (APP) {
    sync = window.StudySync.create({ key: KEY + '-unsent', get: function () { return S; }, change: function (raw) { S = clean(raw); store(); renderSafe(); }, status: function (x) { syncNow = x; showSync(); } });
    if (window.claude && window.claude.use) window.claude.use('downloads').then(function (d) { files = d; if (d && hash().tab === 'set' && !typing()) renderPlanner(); }, function () {});
    route();
  }
  window.addEventListener('load', function () { if (APP) route(); else { if ($('[data-lesson],[data-past]')) route(); else math($('#main')); openUnit(); } });
})();
