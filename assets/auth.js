/* 로그인 → 회원 확인 → 암호화된 콘텐츠 열기 → 공부 앱 시작.
   여기 있는 키는 공개용입니다. 회원 명단·열쇠·기록은 데이터베이스의 접근 규칙(RLS)이 지킵니다. */
(function () {
  'use strict';
  var URL_ = 'https://nnjeputbeimrxjkflpmk.supabase.co', KEY = 'sb_publishable_conGCHLMU_fqdB0k-djiRg_f6sb7_BY';
  var V = document.documentElement.getAttribute('data-v'), CACHE = 'odok-content', WHO = 'odok-user';
  var $ = function (s) { return document.querySelector(s); };
  var sb = window.supabase.createClient(URL_, KEY, { auth: { storageKey: 'odok-login', detectSessionInUrl: false } });
  var gate = $('[data-gate]'), form = $('[data-login]'), msg = $('[data-login-msg]'), btn = $('[data-login] button'), started = false;
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del: function (k) { try { localStorage.removeItem(k); } catch (e) {} } };

  function show(state, text) {
    gate.hidden = false;
    form.hidden = state !== 'form';
    $('[data-wait]').hidden = state !== 'wait';
    $('[data-not-member]').hidden = state !== 'stranger';
    msg.textContent = text || '';
    if (state === 'form') { btn.disabled = false; btn.textContent = '로그인'; }
  }
  function wipe() { ['odok-study-v1', 'odok-study-v1-unsent', CACHE, WHO].forEach(ls.del); }
  function bytes(b64) { return Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); }); }

  function open(secret) {
    return Promise.all([fetch('/content.bin?v=' + V).then(function (r) { if (!r.ok) throw new Error('content'); return r.arrayBuffer(); }), crypto.subtle.importKey('raw', bytes(secret), 'AES-GCM', false, ['decrypt'])])
      .then(function (a) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: a[0].slice(0, 12) }, a[1], a[0].slice(12)); })
      .then(function (b) { var t = new TextDecoder().decode(b); ls.set(CACHE, t); return JSON.parse(t); });
  }
  function run(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.appendChild(s); }); }
  function inline(code) { var u = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })); return run(u).then(function () { URL.revokeObjectURL(u); }); }

  /* 공부 앱이 쓰는 저장소: study-sync.js가 부르는 모양에 맞춤 */
  function store(user) {
    var writes = 0;
    function bad(e) { return { code: e && e.code === 'missing' ? 'invalid_argument' : 'unavailable', message: e && e.message }; }
    function job(q) { writes++; return Promise.resolve(q).then(function (r) { writes++; if (r.error) throw r.error; return r.data; }, function (e) { writes++; throw e; }).catch(function (e) { throw bad(e); }); }
    function doc(path) {
      var n = path.split('/')[1], t = function () { return sb.from('study_docs'); };
      return {
        set: function (d) { return job(t().upsert({ user_id: user.id, name: n, body: d, updated_at: new Date().toISOString() })); },
        update: function (d) { return job(sb.rpc('study_merge', { p_name: n, p_patch: d }).then(function (r) { return r.error || r.data ? r : { error: { code: 'missing' } }; })); },
        delete: function () { return job(t().delete().eq('user_id', user.id).eq('name', n)); }
      };
    }
    return {
      doc: doc,
      collection: function () {
        return {
          onSnapshot: function (next) {
            var last, busy = false;
            /* 읽는 사이에 저장이 있었으면 그 결과는 버리고 다시 읽음 */
            function poll() {
              if (busy || document.hidden) return; busy = true; var at = writes;
              sb.from('study_docs').select('name,body').then(function (r) {
                busy = false; if (r.error) return;
                if (at !== writes) { setTimeout(poll, 300); return; }
                var s = JSON.stringify(r.data); if (s === last) return; last = s;
                next({ metadata: { fromCache: false, hasPendingWrites: false }, docs: r.data.map(function (x) { return { id: x.name, data: function () { return x.body; } }; }) });
              }, function () { busy = false; });
            }
            poll(); var t = setInterval(poll, 20000);
            document.addEventListener('visibilitychange', poll); window.addEventListener('focus', poll); window.addEventListener('online', poll);
            return function () { clearInterval(t); };
          }
        };
      }
    };
  }
  var files = { save: function (f) {
    return new Promise(function (ok) { var u = URL.createObjectURL(new Blob([f.data], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = f.filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); ok({ status: 'saved' }); });
  } };

  function start(user, pack) {
    if (started) return; started = true;
    if (ls.get(WHO) && ls.get(WHO) !== user.id) { var keep = ls.get(CACHE); wipe(); if (keep) ls.set(CACHE, keep); }
    ls.set(WHO, user.id);
    var db = store(user);
    window.claude = { use: function (n) { return Promise.resolve(n === 'db' ? db : n === 'downloads' ? files : null); } };
    window.StudyAuth = { email: user.email, signOut: function () { return sb.auth.signOut({ scope: 'local' }).catch(function () {}).then(function () { wipe(); location.replace('/'); }); } };
    var app = $('[data-app-root]'); app.innerHTML = pack.html;
    gate.remove(); app.hidden = false;
    return inline(pack.js).then(function () { return run('/assets/study-sync.js?v=' + V); }).then(function () { return run('/assets/study.js?v=' + V); });
  }

  function enter(user) {
    show('wait');
    var cached = ls.get(WHO) === user.id ? ls.get(CACHE) : null;
    var slow = function () { return start(user, JSON.parse(cached)); };   // 인터넷이 없거나 느리면 지난번에 받은 내용으로 엶
    if (cached && !navigator.onLine) return slow();
    if (cached) setTimeout(function () { if (!started && !gate.hidden && form.hidden && $('[data-not-member]').hidden) slow(); }, 4000);
    return sb.from('study_keys').select('secret').eq('id', 'content').then(function (r) {
      if (r.error) throw r.error;
      if (!r.data.length) { ls.del(CACHE); show('stranger'); $('[data-me]').textContent = user.email; return; }
      return open(r.data[0].secret).then(function (p) { return start(user, p); });
    }).catch(function () {
      if (started) return;
      if (cached) return slow();
      show('form', '지금은 연결할 수 없어요. 인터넷을 확인하고 다시 시도해 주세요.');
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements; btn.disabled = true; btn.textContent = '확인하는 중'; msg.textContent = '';
    sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value }).then(function (r) {
      if (r.error) {
        var c = r.error.code, s = r.error.status;
        show('form', c === 'invalid_credentials' ? '이메일이나 비밀번호가 맞지 않아요.' : c === 'email_not_confirmed' ? '아직 확인되지 않은 이메일이에요.' : s === 429 ? '너무 여러 번 시도했어요. 잠시 뒤에 다시 해 주세요.' : '지금은 로그인할 수 없어요. 잠시 뒤에 다시 시도해 주세요.');
        return;
      }
      f.password.value = ''; enter(r.data.user);
    });
  });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-leave]')) sb.auth.signOut({ scope: 'local' }).then(function () { wipe(); location.replace('/'); }); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});

  show('wait');
  sb.auth.getSession().then(function (r) { var s = r.data && r.data.session; if (s) enter(s.user); else show('form'); }, function () { show('form'); });
})();
