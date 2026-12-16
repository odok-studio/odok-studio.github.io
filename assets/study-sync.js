/* 기기 사이 기록 맞추기. Claude 비공개 페이지의 db(문서 저장소)를 씁니다.
   바뀐 부분만 보내고, 연결이 끊기면 이 기기에 모아 뒀다가 다시 이어지면 보냅니다.
   문서: study/main(설정·자신감), study/done(체크), study/moved(옮긴 일), study/killer(킬러 세트 채점·정리), study/past(기출 채점), study/custom-…, study/wrong-…(하나에 문서 하나) */
(function (root) {
  'use strict';
  var isObj = function (x) { return !!x && typeof x === 'object' && !Array.isArray(x); };
  var same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
  var copy = function (x) { return JSON.parse(JSON.stringify(x)); };
  var isItem = function (n) { return n.indexOf('custom-') === 0 || n.indexOf('wrong-') === 0; };

  function toDocs(S) {
    var o = { main: { v: 1, since: S.since, set: S.set, lv: S.lv }, done: S.done, moved: S.moved, killer: S.kn, past: S.past };
    S.custom.forEach(function (c) { o['custom-' + c.id] = c; });
    S.wrong.forEach(function (w) { o['wrong-' + w.id] = w; });
    return copy(o);
  }
  function fromDocs(d) {
    var m = d.main || {}, r = { v: 1, since: m.since, set: m.set, lv: m.lv, done: d.done, moved: d.moved, kn: d.killer, past: d.past, custom: [], wrong: [] };
    Object.keys(d).sort().forEach(function (n) { if (n.indexOf('custom-') === 0) r.custom.push(d[n]); if (n.indexOf('wrong-') === 0) r.wrong.push(d[n]); });
    return copy(r);
  }
  /* 지운 값은 null로 남겨야 다른 기기에서도 지워짐 */
  function diff(a, b) {
    var p = {}, k;
    for (k in b) { if (isObj(a[k]) && isObj(b[k])) { var q = diff(a[k], b[k]); if (Object.keys(q).length) p[k] = q; } else if (!same(a[k], b[k])) p[k] = b[k]; }
    for (k in a) if (!(k in b) && a[k] !== null) { if (isObj(a[k])) { var z = diff(a[k], {}); if (Object.keys(z).length) p[k] = z; } else p[k] = null; }
    return p;
  }
  function merge(a, p) { var o = isObj(a) ? copy(a) : {}; for (var k in p) o[k] = isObj(p[k]) ? merge(o[k], p[k]) : p[k]; return o; }
  function apply(docs, n, op) { if (op.t === 'del') delete docs[n]; else docs[n] = op.t === 'set' ? copy(op.d) : merge(docs[n], op.d); }
  function join(a, b) { return !a || b.t !== 'merge' || a.t === 'del' ? b : { t: a.t, d: merge(a.d, b.d) }; }

  /* opt: get()=지금 상태, change(raw)=다른 곳에서 바뀐 상태, status(말)=wait|saving|saved|offline|local|full, key=모아 둔 변경의 저장 이름 */
  function create(opt) {
    var db = null, ready = false, server = {}, pend = {}, sending = {}, cur = toDocs(opt.get()), last = '', timer = 0, wait = 2000, dead = false, unsent = {};
    try { unsent = JSON.parse(localStorage.getItem(opt.key)) || {}; } catch (e) {}
    Object.keys(unsent).forEach(function (n) { if (isObj(unsent[n]) && /^(set|merge|del)$/.test(unsent[n].t)) pend[n] = unsent[n]; });
    function status(s) { if (s !== last) { last = s; opt.status(s); } }
    function keep() {
      var all = {}, n;
      for (n in sending) all[n] = sending[n];
      for (n in pend) all[n] = join(all[n], pend[n]);
      try { if (Object.keys(all).length) localStorage.setItem(opt.key, JSON.stringify(all)); else localStorage.removeItem(opt.key); } catch (e) {}
    }
    function queue(n, op) { pend[n] = join(pend[n], op); apply(cur, n, op); }
    function rebuild() { var d = copy(server), n; for (n in sending) apply(d, n, sending[n]); for (n in pend) apply(d, n, pend[n]); return d; }

    function push() {
      var next = toDocs(opt.get()), n;
      for (n in next) {
        if (isItem(n)) { if (!same(cur[n], next[n])) queue(n, { t: 'set', d: next[n] }); }
        else { var p = diff(cur[n] || {}, next[n]); if (Object.keys(p).length) queue(n, { t: 'merge', d: p }); }
      }
      for (n in cur) if (isItem(n) && !(n in next)) queue(n, { t: 'del' });
      keep(); flush();
    }
    function flush() {
      if (!db || !ready || dead) return;
      /* 맨 처음 저장할 때는 시작한 날짜와 설정도 함께 남김 */
      if (Object.keys(pend).length && !server.main && !sending.main) pend.main = { t: 'set', d: merge(toDocs(opt.get()).main, pend.main ? pend.main.d : {}) };
      Object.keys(pend).forEach(function (n) {
        if (sending[n]) return;
        var op = sending[n] = pend[n], ref = db.doc('study/' + n); delete pend[n];
        var job = op.t === 'del' ? ref.delete() : op.t === 'set' ? ref.set(op.d) : server[n] ? ref.update(op.d) : ref.set(merge({}, op.d));
        status('saving');
        job.then(function () { apply(server, n, op); delete sending[n]; wait = 2000; keep(); if (Object.keys(pend).length) flush(); else if (!Object.keys(sending).length) status('saved'); },
          function (e) {
            delete sending[n]; pend[n] = pend[n] ? join(op, pend[n]) : op; keep();
            var c = e && e.code;
            if (c === 'quota_exceeded') { dead = true; status('full'); return; }
            if (c === 'invalid_argument' && op.t === 'merge') delete server[n];
            status('offline'); clearTimeout(timer); timer = setTimeout(flush, wait + Math.random() * 1000); wait = Math.min(60000, wait * 2);
          });
      });
    }
    function start(d) {
      db = d; status('wait');
      var slow = setTimeout(function () { if (!ready) status('offline'); }, 10000);
      db.collection('study').onSnapshot(function (s) {
        if (s.metadata.hasPendingWrites) return;
        if (s.metadata.fromCache && ready) return;
        server = {}; s.docs.forEach(function (x) { server[x.id] = copy(x.data()); });
        var before = fromDocs(cur), first = !ready; cur = rebuild();
        if (!s.metadata.fromCache) { ready = true; clearTimeout(slow); if (!Object.keys(pend).length && !Object.keys(sending).length) status('saved'); }
        if ((server.main || Object.keys(cur).length) && (first || !same(before, fromDocs(cur)))) opt.change(fromDocs(cur));
        flush();
      }, function () { db = null; status('offline'); });
    }
    window.addEventListener('online', function () { wait = 2000; flush(); });
    if (root.claude && root.claude.use) { status('wait'); root.claude.use('db').then(function (d) { if (d) start(d); else status('local'); }, function () { status('local'); }); }
    else status('local');
    return { push: push };
  }
  root.StudySync = { create: create };
})(window);
