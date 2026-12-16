/* 로그인 → 회원 확인 → 암호화된 콘텐츠 열기 → 공부 앱 시작.
   여기 있는 키는 공개용입니다. 회원 명단·열쇠·기록은 데이터베이스의 접근 규칙(RLS)이 지킵니다. */
(function () {
  'use strict';
  var URL_ = 'https://nnjeputbeimrxjkflpmk.supabase.co', KEY = 'sb_publishable_conGCHLMU_fqdB0k-djiRg_f6sb7_BY';
  var V = document.documentElement.getAttribute('data-v'), CACHE = 'odok-content', WHO = 'odok-user';
  var $ = function (s) { return document.querySelector(s); };
  var sb = window.supabase.createClient(URL_, KEY, { auth: { storageKey: 'odok-login', detectSessionInUrl: false } });
  var gate = $('[data-gate]'), form = $('[data-login]'), msg = $('[data-login-msg]'), btn = $('[data-login] .btn'), join = $('[data-join]'), joinBtn = $('[data-join] .btn'), sentTo = '', started = false;
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del: function (k) { try { localStorage.removeItem(k); } catch (e) {} } };

  function show(state, text) {
    gate.hidden = false;
    form.hidden = state !== 'form';
    join.hidden = state !== 'join';
    $('[data-sent]').hidden = state !== 'sent';
    $('[data-wait]').hidden = state !== 'wait';
    $('[data-not-member]').hidden = state !== 'stranger';
    $('[data-gate] h1').textContent = state === 'join' ? '회원가입' : '수능 공부';
    msg.textContent = text || '';
    if (state === 'form') { btn.disabled = false; btn.textContent = '로그인'; }
    if (state === 'join') { joinBtn.disabled = false; joinBtn.textContent = '가입하기'; }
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

  /* 관리자만: 가입한 사람 보기, 승인, 승인 취소. 권한은 데이터베이스가 다시 확인함 */
  function unwrap(r) { if (r.error) throw r.error; return r.data; }
  var admin = { list: function () { return sb.rpc('study_admin_list').then(unwrap); }, set: function (id, on) { return sb.rpc('study_admin_set', { p_user: id, p_member: on }).then(unwrap); } };

  function start(user, pack) {
    if (started) return; started = true;
    if (ls.get(WHO) && ls.get(WHO) !== user.id) { var keep = ls.get(CACHE); wipe(); if (keep) ls.set(CACHE, keep); }
    ls.set(WHO, user.id);
    var db = store(user);
    window.claude = { use: function (n) { return Promise.resolve(n === 'db' ? db : n === 'downloads' ? files : null); } };
    window.StudyAuth = { email: user.email, signOut: function () { return sb.auth.signOut({ scope: 'local' }).catch(function () {}).then(function () { wipe(); location.replace('/'); }); } };
    sb.from('study_members').select('is_admin').eq('user_id', user.id).then(function (r) { if (r.data && r.data[0] && r.data[0].is_admin) { window.StudyAuth.admin = admin; window.dispatchEvent(new Event('study-admin')); } }, function () {});
    var app = $('[data-app-root]'); app.innerHTML = pack.html;
    gate.remove(); app.hidden = false;
    return inline(pack.js).then(function () { return run('/assets/study-sync.js?v=' + V); }).then(function () { return run('/assets/study.js?v=' + V); });
  }

  function enter(user) {
    show('wait');
    var cached = ls.get(WHO) === user.id ? ls.get(CACHE) : null;
    var slow = function () { return start(user, JSON.parse(cached)); };   // 인터넷이 없거나 느리면 지난번에 받은 내용으로 엶
    if (cached && !navigator.onLine) return slow();
    if (cached) setTimeout(function () { if (!started && !$('[data-wait]').hidden) slow(); }, 4000);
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
        show('form', c === 'invalid_credentials' ? '이메일이나 비밀번호가 맞지 않아요.' : c === 'email_not_confirmed' ? '메일로 보낸 링크를 먼저 눌러 주세요.' : s === 429 ? '너무 여러 번 시도했어요. 잠시 뒤에 다시 해 주세요.' : '지금은 로그인할 수 없어요. 잠시 뒤에 다시 시도해 주세요.');
        return;
      }
      f.password.value = ''; enter(r.data.user);
    });
  });
  /* 회원가입 */
  var HOME = 'https://www.odokstudio.com/';
  function why(e) {
    var c = e.code, s = e.status;
    return c === 'user_already_exists' || c === 'email_exists' ? '이미 가입한 이메일이에요. 로그인해 주세요.' : c === 'weak_password' ? '비밀번호가 너무 쉬워요. 더 길게 만들어 주세요.' : c === 'email_address_invalid' || c === 'validation_failed' ? '이메일 주소를 다시 확인해 주세요.' :
      c === 'signup_disabled' || c === 'email_provider_disabled' || c === 'email_address_not_authorized' ? '지금은 새 가입을 받지 않아요.' : s === 429 ? '메일을 너무 자주 보냈어요. 한 시간쯤 뒤에 다시 해 주세요.' : '지금은 가입할 수 없어요. 잠시 뒤에 다시 시도해 주세요.';
  }
  join.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = join.elements, mail = f.email.value.trim();
    if (f.password.value !== f.again.value) { msg.textContent = '비밀번호 두 개가 서로 달라요.'; f.again.focus(); return; }
    joinBtn.disabled = true; joinBtn.textContent = '가입하는 중'; msg.textContent = '';
    sb.auth.signUp({ email: mail, password: f.password.value, options: { emailRedirectTo: HOME, data: { consent_version: '2026-12-16' } } }).then(function (r) {
      if (r.error) { show('join', why(r.error)); return; }
      f.password.value = f.again.value = '';
      if (r.data.session) { enter(r.data.user); return; }
      sentTo = mail; $('[data-sent-to]').textContent = mail; form.elements.email.value = mail; show('sent');
    });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-go')) { var to = b.getAttribute('data-go'), from = (to === 'join' ? form : join).elements.email.value; if (from) (to === 'join' ? join : form).elements.email.value = from; show(to); }
    if (b.hasAttribute('data-resend')) { b.disabled = true; sb.auth.resend({ type: 'signup', email: sentTo, options: { emailRedirectTo: HOME } }).then(function (r) { b.disabled = false; msg.textContent = r.error ? why(r.error) : '다시 보냈어요. 스팸함도 확인해 주세요.'; }); }
    if (b.hasAttribute('data-again')) sb.auth.getSession().then(function (r) { if (r.data.session) enter(r.data.session.user); else show('form'); });
  });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-leave]')) sb.auth.signOut({ scope: 'local' }).then(function () { wipe(); location.replace('/'); }); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});

  /* 확인 메일의 링크로 돌아왔을 때: 주소에 붙은 값은 쓰지 않고 바로 지움 */
  var back = /[#&?](access_token|error_code|error|type)=/.test(location.hash + location.search), failed = /error/.test(location.hash + location.search);
  if (back) history.replaceState(null, '', '/');
  show('wait');
  sb.auth.getSession().then(function (r) { var s = r.data && r.data.session; if (s) enter(s.user); else show('form', !back ? '' : failed ? '링크가 만료됐거나 이미 쓴 링크예요. 로그인해 보고, 안 되면 다시 가입해 주세요.' : '이메일을 확인했어요. 이제 로그인해 주세요.'); }, function () { show('form'); });
})();
