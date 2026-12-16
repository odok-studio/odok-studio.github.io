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
  var SUBJ = { review: '오답', etc: '기타' };
  D.subjects.forEach(function (s) { SUBJ[s.id] = s.name; });
  var KSET = {}; D.killer.forEach(function (u) { KSET[u.id] = u; });
  var isDate = function (s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); };
  var today = function () { return P.toStr(new Date()); };

  /* ---------- 저장 ---------- */
  function fresh() { return { v: 1, since: today(), set: P.defaults(), done: {}, moved: {}, custom: [], wrong: [], lv: {}, kn: {} }; }
  var obj = function (x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; };
  /* 불러온 값은 아는 모양만 남겨서 씀 */
  function clean(raw) {
    var s = fresh(), r = obj(raw), set = obj(r.set), k;
    if (isDate(r.since)) s.since = r.since;
    if ([0, 1, 2, 3, 4, 5, 6, 7].indexOf(set.rest) > -1) s.set.rest = set.rest;
    if ([20, 30, 40, 60, 80].indexOf(set.min) > -1) s.set.min = set.min;
    if ([1, 3].indexOf(set.killer) > -1) s.set.killer = set.killer;
    for (k in s.set.on) if (typeof obj(set.on)[k] === 'boolean') s.set.on[k] = set.on[k];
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
    (Array.isArray(r.custom) ? r.custom : []).forEach(function (c) { c = obj(c); if (isDate(c.date) && c.title) s.custom.push({ id: String(c.id), date: c.date, subj: SUBJ[c.subj] ? c.subj : 'etc', title: String(c.title).slice(0, 80), min: Math.min(600, Math.max(5, +c.min || 30)) }); });
    (Array.isArray(r.wrong) ? r.wrong : []).forEach(function (w) { w = obj(w); if (isDate(w.date) && w.src) s.wrong.push({ id: String(w.id), date: w.date, subj: SUBJ[w.subj] ? w.subj : 'math', unit: String(w.unit || ''), k: KSET[w.k] ? w.k : '', src: String(w.src).slice(0, 80), cause: CAUSES.indexOf(w.cause) > -1 ? w.cause : '개념', memo: String(w.memo || '').slice(0, 300), step: Math.min(3, Math.max(0, +w.step || 0)), next: isDate(w.next) ? w.next : '', last: isDate(obj(w.last).on) ? { on: w.last.on, step: Math.min(2, Math.max(0, +w.last.step || 0)), next: isDate(w.last.next) ? w.last.next : w.last.on } : null }); });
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
      if (w.last && w.last.on === today()) { put(today(), { id: 'u:' + w.id, subj: 'review', of: w.subj, unit: w.unit, k: w.k, title: w.src + ' 다시 풀기', detail: '', min: 10, wid: w.id, fin: true }); return; }
      if (w.next) put(w.next < today() ? today() : w.next, { id: 'w:' + w.id + ':' + w.step, subj: 'review', of: w.subj, unit: w.unit, k: w.k, title: w.src + ' 다시 풀기', detail: (w.step + 1) + '번째 복습 · 원인: ' + w.cause + (w.memo ? ' · ' + w.memo : ''), min: 10, wid: w.id }); });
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
    D.subjects.forEach(function (s) { D.units[s.id].forEach(function (u) { if (S.lv[s.id + '-' + u.id] === 1) out.push({ subj: s.id, id: u.id, title: u.title }); }); });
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
    var d = done(t), sub = t.of || t.subj, link = t.k ? url('killer', 'killer-' + t.k) : t.unit && D.units[sub] ? url(sub, sub + '-' + t.unit) : '';
    var extra = '';
    if (t.weak && !opt.small) {
      var w = weakList().filter(function (x) { return x.subj === t.subj; });
      extra = w.length ? '<p class="t-weak">' + w.slice(0, 4).map(function (x) { return '<a href="' + url(x.subj, x.subj + '-' + x.id) + '">' + esc(x.title) + '</a>'; }).join(', ') + '</p>' : '<p class="t-weak">과목 페이지에서 단원마다 자신감을 표시하면 여기에 약한 단원이 나와요.</p>';
    }
    var acts = '';
    if (!opt.small && !d) {
      if (link) acts += '<a href="' + link + '">' + (t.k ? '킬러 세트 열기' : '핵심 정리 보기') + '</a>';
      if (t.wid) acts += '<button type="button" data-act="again" data-id="' + esc(t.wid) + '">또 틀렸어요</button>';
      else acts += '<button type="button" data-act="' + (opt.missed ? 'today' : 'next') + '" data-id="' + esc(t.id) + '">' + (opt.missed ? '오늘로 옮기기' : '다음 날로') + '</button>';
      if (opt.missed) acts += '<button type="button" data-act="skip" data-id="' + esc(t.id) + '">넘기기</button>';
      if (t.custom) acts += '<button type="button" data-act="del" data-id="' + esc(t.id) + '">지우기</button>';
    }
    return '<li class="task s-' + t.subj + (d ? ' is-done' : '') + '"><label><input type="checkbox" data-check="' + esc(t.id) + '"' + (d ? ' checked' : '') + '><span class="sun" aria-hidden="true"></span><span class="t-main"><span class="t-sub">' + SUBJ[t.subj] + '</span><span class="t-title">' + esc(t.title) + '</span></span><span class="t-min">' + t.min + '분</span></label>' +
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
    h += '<details class="addbox"><summary>할 일 직접 넣기</summary><form data-form="custom" data-d="' + d + '"><label>과목<select name="subj">' + D.subjects.map(function (s) { return '<option value="' + s.id + '"' + (s.id === 'math' ? ' selected' : '') + '>' + s.name + '</option>'; }).join('') + '<option value="etc">기타</option></select></label><label class="grow">할 일<input name="title" maxlength="80" required></label><label>시간(분)<input name="min" type="number" inputmode="numeric" min="5" max="600" step="5" value="30" required></label><button class="btn">넣기</button></form></details>';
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
    var item = function (w) { return '<li class="s-' + w.subj + '"><div><span class="t-sub">' + SUBJ[w.subj] + '</span><b>' + esc(w.src) + '</b><p>' + w.cause + (w.memo ? ' · ' + esc(w.memo) : '') + '</p><p class="nx">' + (w.next ? '복습 ' + w.step + '/3 · 다음 ' + short(w.next) : '졸업했어요') + '</p></div><button type="button" class="btn btn-s" data-act="wdel" data-id="' + esc(w.id) + '">지우기</button></li>'; };
    return '<h2>오답 노트</h2><p class="note">넣으면 3일, 14일, 42일 뒤에 하루 할 일로 다시 나와요. 세 번 모두 맞히면 졸업이에요.</p>' +
      '<form class="wform" data-form="wrong"><label>과목<select name="subj">' + D.subjects.map(function (s) { return '<option value="' + s.id + '"' + (s.id === 'math' ? ' selected' : '') + '>' + s.name + '</option>'; }).join('') + '</select></label><label>틀린 까닭<select name="cause">' + CAUSES.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></label><label class="grow">문제<input name="src" maxlength="80" required placeholder="예: 2027 수능 21번"></label><label class="grow">메모<input name="memo" maxlength="300" placeholder="예: 아래끝을 대입할 때 부호를 빠뜨림"></label><button class="btn">오답 노트에 넣기</button></form>' +
      (S.wrong.length ? '<ul class="causes">' + cnt.map(function (c) { return '<li><b>' + c[1] + '</b>' + c[0] + '</li>'; }).join('') + '</ul>' : '') +
      (act.length ? '<h3>복습 중 ' + act.length + '개</h3><ul class="wlist">' + act.map(item).join('') + '</ul>' : '<p class="box">' + (fin.length ? '복습할 오답이 없어요.' : '아직 넣은 오답이 없어요. 첫 시험을 채점한 뒤 여기에 넣어 보세요.') + '</p>') +
      (fin.length ? '<details class="addbox"><summary>졸업한 문제 ' + fin.length + '개</summary><ul class="wlist">' + fin.map(item).join('') + '</ul></details>' : '');
  }

  function vSet() {
    var s = S.set;
    return '<h2>설정</h2>' + (ME && ME.admin ? '<h3>회원 관리</h3><p class="note">승인한 사람만 공부 페이지를 볼 수 있어요.</p><div data-members><p class="empty">회원 목록을 불러오는 중이에요.</p></div>' : '') + '<form class="sform" data-form="set"><label>쉬는 요일<select name="rest">' + WD.map(function (w, i) { return '<option value="' + i + '"' + (s.rest === i ? ' selected' : '') + '>' + w + '요일</option>'; }).join('') + '<option value="7"' + (s.rest === 7 ? ' selected' : '') + '>쉬지 않음</option></select></label>' +
      '<fieldset><legend>수학과 함께 공부할 과목</legend>' + ['korean', 'english', 'science', 'society'].map(function (k) { return '<label class="ck"><input type="checkbox" name="' + k + '"' + (s.on[k] ? ' checked' : '') + '>' + SUBJ[k] + '</label>'; }).join('') + '</fieldset>' +
      '<label>이 과목들의 한 번 공부 시간<select name="min">' + [20, 30, 40, 60, 80].map(function (m) { return '<option value="' + m + '"' + (s.min === m ? ' selected' : '') + '>' + m + '분</option>'; }).join('') + '</select></label><label>킬러 실전개념<select name="killer"><option value="1"' + (s.killer === 1 ? ' selected' : '') + '>하루 한 세트 (과목을 돌아가며)</option><option value="3"' + (s.killer === 3 ? ' selected' : '') + '>하루 세 세트 (세 과목 모두)</option></select></label></form><p class="note">바꾸면 바로 일정에 반영돼요. 체크한 기록은 그대로 남아요.</p>' +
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
    renderKiller();
    if ((el = $('[data-dday]'))) {
      el.textContent = n > 0 ? n + '일' : n === 0 ? '오늘' : '끝';
      $('[data-dday-label]').textContent = n > 0 ? '수능까지' : n === 0 ? '수능 날이에요' : '2028학년도 수능이';
      var ph = P.phaseOf(D, t);
      $('[data-phase-now]').innerHTML = t < P.START ? '공부는 12월 21일 월요일에 시작해요.<br>첫 주에는 수학 시험 세 번으로 약점을 찾아요.' : ph ? '지금은 <b>' + ph.name + '</b> 단계예요.<br>' + ph.what : '수고 많았어요.';
      var d = clampDay(t), l = tasks(d).filter(function (x) { return !skipped(x); });
      $('[data-today-title]').textContent = t < P.START ? '첫날 할 일' : '오늘 할 일';
      $('[data-home-tasks]').innerHTML = l.length ? list(l, { small: true }) : '<p class="empty">' + (d === P.EXAM ? '잘 다녀오세요.' : '오늘은 쉬는 날이에요.') + '</p>';
      D.phases.forEach(function (p) { $('[data-suns="' + p.id + '"]').innerHTML = suns(p); $('[data-phase="' + p.id + '"]').classList.toggle('now', t >= p.from && t <= p.to); });
    }
    $$('[data-progress]').forEach(function (e) {
      var k = e.getAttribute('data-progress'), us = D.units[k], ok = us.filter(function (u) { return S.lv[k + '-' + u.id] === 3; }).length;
      e.textContent = ok ? '자신 있음 ' + ok + '/' + us.length : '단원 ' + us.length + '개';
    });
    $$('[data-lv]').forEach(function (g) { var v = S.lv[g.getAttribute('data-lv')]; $$('button', g).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-v') === v)); }); });
    $$('[data-lv-mark]').forEach(function (m) { var v = S.lv[m.getAttribute('data-lv-mark')]; m.textContent = v ? ['', '아직', '보통', '자신 있음'][v] : ''; m.setAttribute('data-v', v || 0); });
    $$('[data-subject-next]').forEach(function (el) {
      var k = el.getAttribute('data-subject-next'), out = [], x = clampDay(t);
      for (; x < P.EXAM && out.length < 3; x = P.add(x, 1)) tasks(x).forEach(function (q) { if (q.subj === k && !S.done[q.id] && out.length < 3) out.push(q); });
      el.innerHTML = '<h2 class="h-s">다음 일정</h2>' + (out.length ? '<ul class="nexts">' + out.map(function (q) { return '<li><a href="' + url('planner', 'today-' + q.date) + '"><span>' + short(q.date) + '</span>' + esc(q.title) + '</a></li>'; }).join('') + '</ul>' : '<p class="empty">잡힌 일정이 없어요. 스케줄러 설정에서 이 과목을 켤 수 있어요.</p>');
    });
  }
  /* ---------- 킬러 세트: 채점과 정리 ---------- */
  var kdone = function (id) { var z = S.kn[id] || {}; return !!(z.q1 && z.q2 && z.q3 && z.n); };
  function renderKiller() {
    $$('[data-killer-progress]').forEach(function (e) { var n = D.killer.filter(function (u) { return kdone(u.id); }).length; e.textContent = n ? n + '/' + D.killer.length + '세트 정리했어요' : '개념 하나에 문제 3개, 내 말로 정리하기'; });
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
    if (!APP) { if (view) renderPlanner(); else openUnit(); return; }
    var h = location.hash.slice(1), one = h.split('-')[0], pg = D.units[one] || one === 'killer' ? one : /^(today|week|all|wrong|set)(-|$)/.test(h) ? 'planner' : 'home';
    $$('[data-page]').forEach(function (x) { x.hidden = x.getAttribute('data-page') !== pg; });
    $$('.menu a').forEach(function (x) { if (x.getAttribute('href') === (pg === 'planner' ? '#today' : pg === 'killer' ? '#math' : '#' + pg)) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    if (pg === 'planner') renderPlanner();
    math($('[data-page="' + pg + '"]'));
    if (top) window.scrollTo(0, 0);
    openUnit();
  }
  /* 수식은 처음 보는 화면만 그림 */
  function math(el) {
    if (!el || el._math || !window.renderMathInElement) return;
    el._math = true;
    window.renderMathInElement(el, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false });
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
      var f = c.form; S.set.rest = +f.rest.value; S.set.min = +f.min.value; S.set.killer = +f.killer.value;
      ['korean', 'english', 'science', 'society'].forEach(function (k) { S.set.on[k] = f[k].checked; });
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
    if (k === 'custom') { var v = f.title.value; v = f.elements.title.value.trim(); if (!v) return; S.custom.push({ id: uid('c'), date: f.getAttribute('data-d'), subj: f.elements.subj.value, title: v, min: +f.elements.min.value || 30 }); save(); render(); say('할 일을 넣었어요'); }
    if (k === 'wrong') { var s = f.elements.src.value.trim(); if (!s) return; addWrong({ subj: f.elements.subj.value, unit: '', src: s, cause: f.elements.cause.value, memo: f.elements.memo.value.trim() }); render(); say('오답 노트에 넣었어요'); }
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var g = b.closest('[data-lv]');
    if (g) { var key = g.getAttribute('data-lv'), v = +b.getAttribute('data-v'); if (S.lv[key] === v) delete S.lv[key]; else S.lv[key] = v; save(); renderPages(); return; }
    g = b.closest('[data-mark]');
    if (g) {
      var kid = g.getAttribute('data-mark'), n = g.getAttribute('data-n'), mv = b.getAttribute('data-v'), was = (S.kn[kid] || {})['q' + n], src = KSET[kid].title + ' ' + n + '번';
      kset(kid, 'q' + n, was === mv ? '' : mv);
      if (mv === 'x' && was !== 'x' && !S.wrong.some(function (w) { return w.k === kid && w.src === src && w.next; })) { addWrong({ subj: 'math', unit: '', k: kid, src: src, cause: '발상', memo: '' }); say('오답 노트에도 넣었어요. 3일 뒤에 다시 나와요'); } else save();
      renderPages(); return;
    }
    if (b.hasAttribute('data-wrong-add')) { addWrong({ subj: b.getAttribute('data-subj'), unit: b.getAttribute('data-unit'), src: b.getAttribute('data-src'), cause: '개념', memo: '' }); b.textContent = '넣었어요. 3일 뒤에 다시 만나요'; b.disabled = true; return; }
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
  function openUnit() { var el = location.hash && document.getElementById(location.hash.slice(1)); if (el && el.classList.contains('unit')) { el.open = true; el.scrollIntoView(); } }
  /* 자정이 지나거나 다시 돌아왔을 때 날짜를 새로 고침 */
  var seen = today();
  document.addEventListener('visibilitychange', function () { if (!document.hidden && today() !== seen) { seen = today(); plan = null; render(); } });

  render();
  if (APP) {
    sync = window.StudySync.create({ key: KEY + '-unsent', get: function () { return S; }, change: function (raw) { S = clean(raw); store(); renderSafe(); }, status: function (x) { syncNow = x; showSync(); } });
    if (window.claude && window.claude.use) window.claude.use('downloads').then(function (d) { files = d; if (d && hash().tab === 'set' && !typing()) renderPlanner(); }, function () {});
    route();
  }
  window.addEventListener('load', function () { if (APP) route(); else { math($('#main')); openUnit(); } });
})();
