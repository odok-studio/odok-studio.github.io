(function () {
  'use strict';
  var P = window.ODOK_PRODUCTS || [];
  var CATS = window.ODOK_CATS || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var won = function (n) { return n.toLocaleString('ko-KR') + '원'; };
  var byId = function (id) { for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i]; return null; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var FOCUSABLE = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';

  /* ---------- 장바구니 저장 ---------- */
  var KEY = 'odok-cart';
  var memCart = {};
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return memCart; } }
  function save(c) { memCart = c; try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} renderCart(); }
  function add(id, q) { var c = load(); c[id] = Math.min(99, (c[id] || 0) + (q || 1)); save(c); bump(); }
  function setQty(id, q) { var c = load(); if (q <= 0) delete c[id]; else c[id] = Math.min(q, 99); save(c); }
  function count() { var c = load(), n = 0; for (var k in c) if (byId(k)) n += c[k]; return n; }
  function bump() {
    $$('[data-cart-count]').forEach(function (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
  }

  /* 주 메뉴에서 지금 보는 분류 표시 */
  function markNav(cat, id) {
    var want = id ? 'product.html?id=' + id : 'shop.html?cat=' + cat;
    $$('#main-nav .group').forEach(function (g) {
      var mine = g.getAttribute('data-group') === cat;
      g.classList.toggle('has-current', mine);
      $$('a', g).forEach(function (a) {
        if (a.getAttribute('href') === want) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    });
    openGroup($('#main-nav [data-group="' + cat + '"]'));
  }
  /* 하위 메뉴는 한 번에 하나만 펼침. g가 없으면 모두 접음 */
  function openGroup(g) {
    $$('#main-nav .group').forEach(function (x) {
      var on = x === g;
      x.classList.toggle('open', on);
      $('.group-btn', x).setAttribute('aria-expanded', String(on));
    });
  }

  /* ---------- 준비 중인 물건 ---------- */
  var SOON_NAMES = { DESK: '서재 소품', READ: '독서 도구', NOTE: '기록' };
  function soonItem(n) {
    var pic = n.img ? '<img class="coming-img" src="' + esc(n.img) + '" alt="" loading="lazy">' : '<div class="ph tone-paper"><span>스케치 준비 중</span></div>';
    var body = pic + '<p class="card-meta"><span>' + (SOON_NAMES[n.cat] || '') + '</span><span class="soon">준비 중</span></p><b>' + esc(n.name) + '</b><span class="card-desc">' + esc(n.desc) + '</span>';
    return '<li>' + (n.href ? '<a class="coming-link" href="' + esc(n.href) + '">' + body + '</a>' : body) + '</li>';
  }

  /* ---------- 상품 카드 ---------- */
  var TONES = ['tone-sage', 'tone-stone', 'tone-paper', 'tone-oak', 'tone-stone'];
  function tone(p) { return p.best ? 'tone-ink' : TONES[P.indexOf(p) % TONES.length]; }
  function card(p) {
    var cat = CATS[p.cat] || { name: '' };
    return '<article class="card">' +
      '<a class="card-link" href="product.html?id=' + p.id + '">' +
      '<div class="ph ' + tone(p) + '"><span>사진 준비 중</span></div>' +
      '<p class="card-meta"><span>' + esc(cat.name) + '</span>' + (p.best ? '<span class="pick">오독이 고른 세트</span>' : '') + '</p>' +
      '<h3>' + esc(p.name) + '</h3><p class="card-desc">' + esc(p.desc) + '</p></a>' +
      '<div class="card-foot"><span class="price">' + won(p.price) + '</span>' +
      '<button type="button" class="btn btn-line btn-sm" data-add="' + p.id + '" aria-label="' + esc(p.name) + ' 장바구니에 담기">담기</button></div>' +
      '</article>';
  }

  /* 담기 버튼: 잠깐 '담았어요 ✓'로 바뀌어 눌렸다는 걸 보여줌 */
  function flashAdded(btn, label) {
    if (!btn) return;
    var orig = btn.getAttribute('data-label') || btn.textContent;
    btn.setAttribute('data-label', orig);
    btn.textContent = label || '담았어요';
    btn.classList.add('is-added');
    clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.textContent = orig; btn.classList.remove('is-added'); }, 1600);
  }

  /* 홈: 추천 상품 */
  $$('[data-products]').forEach(function (el) {
    var ids = el.getAttribute('data-products').split(',');
    el.innerHTML = ids.map(byId).filter(Boolean).map(card).join('');
  });

  /* ---------- 상품 목록: 분류 + 검색 + 정렬 ---------- */
  var shop = $('[data-shop]');
  if (shop) {
    var params = new URLSearchParams(location.search);
    var state = {
      cat: CATS[params.get('cat')] ? params.get('cat') : 'all',
      q: params.get('q') || '',
      sort: ['rec', 'low', 'high'].indexOf(params.get('sort')) > -1 ? params.get('sort') : 'rec'
    };
    var chips = $$('.filters .chip');
    var search = $('[data-search]'), sortSel = $('[data-sort]'), resetBtn = $('[data-reset]');
    var countEl = $('[data-result-count]'), titleEl = $('[data-shop-title]'), introEl = $('[data-shop-intro]');
    var soonEl = $('[data-soon]'), soonList = $('[data-soon-list]'), introAll = introEl ? introEl.textContent : '';
    if (search) search.value = state.q;
    if (sortSel) sortSel.value = state.sort;

    function apply() {
      var q = state.q.trim().toLowerCase();
      var list = P.filter(function (p) {
        if (state.cat !== 'all' && p.cat !== state.cat) return false;
        if (!q) return true;
        return (p.name + ' ' + p.desc + ' ' + (CATS[p.cat] || {}).name).toLowerCase().indexOf(q) > -1;
      });
      if (state.sort === 'low') list = list.slice().sort(function (a, b) { return a.price - b.price; });
      else if (state.sort === 'high') list = list.slice().sort(function (a, b) { return b.price - a.price; });
      else list = list.slice().sort(function (a, b) { return (b.best ? 1 : 0) - (a.best ? 1 : 0); });

      shop.innerHTML = list.length ? list.map(card).join('') :
        '<div class="no-result"><b>찾는 상품이 없어요</b><span style="color:var(--muted)">다른 이름으로 찾거나 조건을 지워 보세요.</span><button type="button" class="btn btn-dark btn-sm" data-reset-inline>조건 지우기</button></div>';
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-cat') === state.cat)); });
      var catName = state.cat === 'all' ? '전체' : CATS[state.cat].name;
      if (countEl) countEl.textContent = catName + (q ? ' · "' + state.q.trim() + '" 검색' : '') + ' ' + list.length + '개';
      var title = state.cat === 'all' ? '전체 상품' : CATS[state.cat].name;
      if (titleEl) titleEl.textContent = title;
      if (introEl) introEl.textContent = (state.cat !== 'all' && CATS[state.cat].intro) || introAll;
      document.title = title + ' | 오독';
      markNav(state.cat);
      if (soonEl) {
        var soon = q ? [] : (window.ODOK_NEXT || []).filter(function (n) { return state.cat === 'all' ? n.cat !== 'DESK' : n.cat === state.cat.toUpperCase(); });
        soonEl.hidden = !soon.length;
        soonList.innerHTML = soon.map(soonItem).join('');
      }
      var dirty = state.cat !== 'all' || q || state.sort !== 'rec';
      if (resetBtn) resetBtn.hidden = !dirty;
      var u = new URLSearchParams();
      if (state.cat !== 'all') u.set('cat', state.cat);
      if (q) u.set('q', state.q.trim());
      if (state.sort !== 'rec') u.set('sort', state.sort);
      try { history.replaceState(null, '', 'shop.html' + (u.toString() ? '?' + u.toString() : '')); } catch (e) {}
    }
    function reset() { state = { cat: 'all', q: '', sort: 'rec' }; if (search) search.value = ''; if (sortSel) sortSel.value = 'rec'; apply(); }
    chips.forEach(function (c) { c.addEventListener('click', function () { state.cat = c.getAttribute('data-cat'); apply(); }); });
    var tmr;
    if (search) search.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(function () { state.q = search.value; apply(); }, 150); });
    if (sortSel) sortSel.addEventListener('change', function () { state.sort = sortSel.value; apply(); });
    if (resetBtn) resetBtn.addEventListener('click', reset);
    shop.addEventListener('click', function (e) { if (e.target.closest('[data-reset-inline]')) reset(); });
    apply();
  }

  /* ---------- 상품 상세 ---------- */
  var detail = $('[data-detail]');
  if (detail) {
    var id = new URLSearchParams(location.search).get('id');
    var p = byId(id) || P[0];
    var idx = P.indexOf(p);
    var prev = P[(idx - 1 + P.length) % P.length], next = P[(idx + 1) % P.length];
    var cat = CATS[p.cat];
    document.title = p.name + ' | 오독';
    markNav(p.cat, p.id);
    $('[data-crumb-cat]').innerHTML = '<a href="shop.html?cat=' + p.cat + '">' + cat.name + '</a>';
    $('[data-crumb-name]').textContent = p.name;
    var qty = 1;
    var shots = ['대표 사진', '디테일 컷', '사용 컷', '패키지'];
    detail.innerHTML =
      '<div class="detail-media"><div class="ph main-ph ' + tone(p) + '" data-main aria-live="polite"><span>' + esc(p.name) + ' · 대표 사진 (준비 중)</span></div>' +
      '<div class="thumbs" role="group" aria-label="사진 고르기">' + shots.map(function (s, i) {
        return '<button type="button" class="thumb" data-shot="' + esc(s) + '" aria-pressed="' + (i === 0) + '">' + esc(s) + '</button>';
      }).join('') + '</div></div>' +
      '<div class="detail-info">' +
      '<p class="card-meta"><span>' + esc(cat.name) + '</span>' + (p.best ? '<span class="pick">오독이 고른 세트</span>' : '') + '</p>' +
      '<h1>' + esc(p.name) + '</h1><p class="desc">' + esc(p.desc) + '</p>' +
      '<span class="price">' + won(p.price) + '</span>' +
      '<ul class="points">' + p.points.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '<div class="buy-row" data-buy-row><div class="qty" role="group" aria-label="수량"><button type="button" data-q="-1" aria-label="수량 빼기" disabled>−</button><output data-qty aria-live="polite">1</output><button type="button" data-q="1" aria-label="수량 더하기">+</button></div>' +
      '<button type="button" class="btn btn-dark" data-add-detail>장바구니 담기</button>' +
      '<button type="button" class="btn btn-line" data-buy-now>바로 구매</button></div>' +
      '<span class="line-total" data-line-total>합계 ' + won(p.price) + '</span>' +
      '<p class="ship-note" style="margin:0">' + shipText() + '</p>' +
      '</div>';

    var mainPh = $('[data-main]', detail);
    $$('.thumb', detail).forEach(function (t) {
      t.addEventListener('click', function () {
        $$('.thumb', detail).forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); });
        mainPh.firstChild.textContent = p.name + ' · ' + t.getAttribute('data-shot') + ' (준비 중)';
      });
    });
    function setQ(v) {
      qty = Math.max(1, Math.min(99, v));
      $('[data-qty]', detail).textContent = qty;
      $('[data-q="-1"]', detail).disabled = qty <= 1;
      $('[data-line-total]', detail).textContent = '합계 ' + won(p.price * qty);
    }
    $$('[data-q]', detail).forEach(function (b) {
      b.addEventListener('click', function () { setQ(qty + Number(b.getAttribute('data-q'))); });
    });
    var addBtn = $('[data-add-detail]', detail);
    addBtn.addEventListener('click', function () { add(p.id, qty); flashAdded(addBtn); toast(p.name + ' ' + qty + '개, 장바구니에 담았어요'); });
    $('[data-buy-now]', detail).addEventListener('click', function () { add(p.id, qty); openCart(); });

    // 구매 버튼이 화면 밖으로 나가면 아래에 고정 구매 바
    var bar = document.createElement('div');
    bar.className = 'buy-bar';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<div class="wrap"><div class="name"><b>' + esc(p.name) + '</b><span>' + won(p.price) + '</span></div>' +
      '<button type="button" class="btn btn-dark btn-sm" data-bar-add tabindex="-1">장바구니 담기</button></div>';
    document.body.appendChild(bar);
    var barBtn = $('[data-bar-add]', bar);
    barBtn.addEventListener('click', function () { add(p.id, qty); flashAdded(barBtn); toast(p.name + ' ' + qty + '개, 장바구니에 담았어요'); });
    var buyRow = $('[data-buy-row]', detail);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (ents) {
        var hidden = !ents[0].isIntersecting && ents[0].boundingClientRect.top < 0;
        bar.classList.toggle('show', hidden);
        bar.setAttribute('aria-hidden', String(!hidden));
        barBtn.tabIndex = hidden ? 0 : -1;
        document.body.classList.toggle('has-buy-bar', hidden);
      }).observe(buyRow);
    }

    var pair = $('[data-pair]');
    if (pair) pair.innerHTML = p.pair.map(byId).filter(Boolean).map(card).join('');
    var pager = $('[data-pager]');
    if (pager) pager.innerHTML =
      '<a href="product.html?id=' + prev.id + '"><small>이전 상품</small><b>' + esc(prev.name) + '</b></a>' +
      '<a href="product.html?id=' + next.id + '"><small>다음 상품</small><b>' + esc(next.name) + '</b></a>';
  }

  /* ---------- 서재 소품 상세: 사진과 색 고르기 ---------- */
  $$('[data-colors]').forEach(function (box) {
    var img = $('[data-color-img]', box), label = $('[data-color-name]', box), base = img.alt.split(',')[0];
    var shots = $$('.shot', box), mainShot = $('[data-shot-main]', box);
    function show(shot) {
      img.src = shot.getAttribute('data-img');
      img.alt = shot.getAttribute('data-alt');
      shots.forEach(function (x) { x.setAttribute('aria-pressed', String(x === shot)); });
    }
    shots.forEach(function (b) { b.addEventListener('click', function () { show(b); }); });
    $$('.swatch', box).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.swatch', box).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        label.textContent = b.getAttribute('data-name');
        if (!mainShot) return;
        mainShot.setAttribute('data-img', b.getAttribute('data-img'));
        mainShot.setAttribute('data-alt', base + ', ' + b.getAttribute('data-name'));
        $('img', mainShot).src = b.getAttribute('data-img');
        show(mainShot);
      });
    });
  });

  /* 준비 중인 물건 목록 */
  $$('[data-next]').forEach(function (el) {
    el.innerHTML = (window.ODOK_NEXT || []).map(soonItem).join('');
  });

  /* ---------- 담기 버튼 (목록 카드) ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]');
    if (!b) return;
    var p = byId(b.getAttribute('data-add'));
    if (!p) return;
    add(p.id, 1);
    flashAdded(b);
    toast(p.name + ', 장바구니에 담았어요');
  });

  /* ---------- 포커스 가두기 (서랍·메뉴) ---------- */
  function trap(container, e) {
    if (e.key !== 'Tab') return;
    var f = $$(FOCUSABLE, container).filter(function (el) { return el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden'; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- 장바구니 서랍 ---------- */
  var drawer = $('#cart'), overlay = $('.overlay'), lastFocus = null;
  function shipText(total) {
    var f = window.ODOK_FREE_SHIP;
    if (!f) return '무료배송 기준은 곧 안내할게요';
    if (typeof total === 'number' && total > 0) return total >= f ? '무료배송이에요' : won(f - total) + ' 더 담으면 무료배송';
    return won(f) + ' 이상 무료배송';
  }
  function renderCart() {
    var n = count();
    $$('[data-cart-count]').forEach(function (el) { el.textContent = n; });
    $$('[data-open-cart]').forEach(function (b) { b.setAttribute('aria-label', '장바구니 열기, ' + n + '개 담김'); });
    if (!drawer) return;
    var c = load(), body = $('.drawer-body', drawer), total = 0, html = '';
    for (var k in c) {
      var p = byId(k); if (!p) continue;
      total += p.price * c[k];
      html += '<div class="line"><div class="ph ' + tone(p) + '"></div><div class="line-info">' +
        '<a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a><small>' + won(p.price) + ' · ' + c[k] + '개 = ' + won(p.price * c[k]) + '</small>' +
        '<div class="line-ctrl"><div class="qty" role="group" aria-label="' + esc(p.name) + ' 수량">' +
        '<button type="button" data-line="' + p.id + '" data-d="-1" aria-label="' + esc(p.name) + ' 수량 빼기">−</button><output>' + c[k] + '</output>' +
        '<button type="button" data-line="' + p.id + '" data-d="1" aria-label="' + esc(p.name) + ' 수량 더하기">+</button></div>' +
        '<button type="button" class="remove" data-remove="' + p.id + '" aria-label="' + esc(p.name) + ' 삭제">삭제</button></div></div></div>';
    }
    body.innerHTML = html || '<div class="empty"><b>장바구니가 비어 있어요</b><span>책상 위에 둘 물건을 하나 골라 보세요.</span><a class="btn btn-dark btn-sm" href="shop.html">상품 보기</a></div>';
    $('[data-total]', drawer).textContent = won(total);
    $('[data-ship]', drawer).textContent = shipText(total);
    var f = window.ODOK_FREE_SHIP, prog = $('[data-ship-progress]', drawer);
    if (prog) {
      prog.hidden = !f || total === 0;
      if (f) $('[data-ship-bar]', drawer).style.width = Math.min(100, Math.round(total / f * 100)) + '%';
    }
    $('[data-checkout]', drawer).disabled = total === 0;
  }
  function openCart() {
    if (!drawer) return;
    closeMenu();
    if (toastEl) toastEl.classList.remove('show');
    lastFocus = document.activeElement;
    drawer.classList.add('open'); overlay.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { $('[data-close-cart]', drawer).focus(); }, 50);
  }
  function closeCart() {
    if (!drawer || !drawer.classList.contains('open')) return;
    drawer.classList.remove('open'); overlay.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  $$('[data-open-cart]').forEach(function (b) { b.addEventListener('click', openCart); });
  if (drawer) {
    $('[data-close-cart]', drawer).addEventListener('click', closeCart);
    overlay.addEventListener('click', closeCart);
    drawer.addEventListener('keydown', function (e) { trap(drawer, e); });
    drawer.addEventListener('click', function (e) {
      var l = e.target.closest('[data-line]'), r = e.target.closest('[data-remove]');
      var c = load();
      if (l) {
        var lid = l.getAttribute('data-line'), d = Number(l.getAttribute('data-d'));
        setQty(lid, (c[lid] || 0) + d);
        var again = $('[data-line="' + lid + '"][data-d="' + d + '"]', drawer);
        (again || $('[data-close-cart]', drawer)).focus();
      }
      if (r) {
        var p = byId(r.getAttribute('data-remove'));
        setQty(r.getAttribute('data-remove'), 0);
        $('[data-close-cart]', drawer).focus();
        if (p) toast(p.name + '을(를) 뺐어요');
      }
    });
    $('[data-checkout]', drawer).addEventListener('click', function () { toast('결제는 곧 연결돼요. 조금만 기다려 주세요'); });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeCart(); closeMenu(true); } });

  /* ---------- 토스트 ---------- */
  var toastEl = $('.toast'), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    $('[data-toast-msg]', toastEl).textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3000);
  }
  if (toastEl) {
    $('[data-toast-cart]', toastEl).addEventListener('click', function () { toastEl.classList.remove('show'); openCart(); });
    toastEl.addEventListener('mouseenter', function () { clearTimeout(toastTimer); });
    toastEl.addEventListener('mouseleave', function () { toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 1500); });
  }

  /* ---------- 헤더: 내리면 숨고, 올리면 나타남 ---------- */
  var header = $('.header'), toTop = $('.to-top'), lastY = window.scrollY || 0, ticking = false;
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) {
      header.classList.toggle('scrolled', y > 8);
      var menuOpen = nav && nav.classList.contains('open');
      var hide = y > 240 && y > lastY + 4 && !menuOpen;
      var show = y < lastY - 4 || y <= 240;
      if (hide) { header.classList.add('hide'); document.body.classList.add('header-hidden'); }
      else if (show) { header.classList.remove('hide'); document.body.classList.remove('header-hidden'); }
    }
    if (toTop) toTop.classList.toggle('show', y > 600);
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    var skip = $('.skip'); if (skip) skip.focus({ preventScroll: true });
  });

  /* ---------- 왼쪽 메뉴: 누르면 하위 메뉴가 차례로 펼쳐짐 ---------- */
  var menuBtn = $('.menu-btn'), nav = $('.nav');
  function closeMenu(returnFocus) {
    if (!nav || !nav.classList.contains('open')) return;
    nav.classList.remove('open');
    document.body.classList.remove('menu-open');
    if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', '메뉴 열기'); $('[data-menu-text]', menuBtn).textContent = '메뉴'; if (returnFocus) menuBtn.focus(); }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () {
    var open = !nav.classList.contains('open');
    if (!open) { closeMenu(); return; }
    nav.classList.add('open');
    document.body.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', '메뉴 닫기');
    $('[data-menu-text]', menuBtn).textContent = '닫기';
  });
  if (nav) {
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('.group-btn');
      if (b) { var g = b.parentNode; openGroup(g.classList.contains('open') ? null : g); return; }
      if (e.target.closest('a')) closeMenu();
    });
    nav.addEventListener('keydown', function (e) { if (nav.classList.contains('open')) trap(nav.parentNode, e); });
  }
  document.addEventListener('click', function (e) {
    if (nav && nav.classList.contains('open') && !e.target.closest('.nav') && !e.target.closest('.menu-btn')) closeMenu();
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1100) closeMenu(); });
  /* 처음 열 때는 움직임 없이, 그다음부터 부드럽게 */
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.add('ready'); }); });

  /* ---------- 알림 신청 폼 ---------- */
  /* 공개용 키라서 코드에 있어도 괜찮아요. 이 키로는 신청 추가만 되고, 목록 조회·수정·삭제는 막혀 있어요. */
  var SIGNUP_URL = 'https://nnjeputbeimrxjkflpmk.supabase.co/rest/v1/signups';
  var SIGNUP_KEY = 'sb_publishable_conGCHLMU_fqdB0k-djiRg_f6sb7_BY';
  var CONSENT_VERSION = '2026-12-15'; /* 개인정보 안내 문구를 바꾸면 이 날짜도 바꾸세요 */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  $$('[data-signup]').forEach(function (f) {
    var input = $('input[type="email"]', f), msg = $('.form-msg', f), btn = $('button[type="submit"]', f);
    var consents = $$('[data-consent]', f), trapEl = $('[data-trap]', f), btnText = btn.textContent, sending = false;
    function clear(el) { el.removeAttribute('aria-invalid'); msg.textContent = ''; }
    function fail(el, text) { el.setAttribute('aria-invalid', 'true'); msg.textContent = text; el.focus(); }
    function done() { f.reset(); msg.textContent = '신청됐어요. 소식이 생기면 이 주소로 알려 드릴게요.'; }
    function busy(on) { sending = on; btn.disabled = on; btn.textContent = on ? '신청하는 중' : btnText; }
    input.addEventListener('input', function () { clear(input); });
    consents.forEach(function (c) { c.addEventListener('change', function () { clear(c); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      var email = input.value.trim();
      if (!input.checkValidity() || !EMAIL_RE.test(email) || email.length > 254) { fail(input, '이메일 주소를 다시 확인해 주세요. 예: you@example.com'); return; }
      var missing = consents.filter(function (c) { return !c.checked; })[0];
      if (missing) { fail(missing, '필수 동의 두 가지를 확인해 주세요.'); return; }
      if (trapEl && trapEl.value) { done(); return; } /* 자동 입력 프로그램은 저장하지 않음 */
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 12000);
      busy(true); msg.textContent = '';
      fetch(SIGNUP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: SIGNUP_KEY, Prefer: 'return=minimal' },
        body: JSON.stringify({ email: email, source: f.getAttribute('data-signup'), consent_version: CONSENT_VERSION }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (!r.ok) throw new Error('signup ' + r.status);
        done();
      }).catch(function () {
        msg.textContent = '신청이 저장되지 않았어요. 잠시 뒤에 다시 눌러 주세요.';
      }).then(function () { clearTimeout(timer); busy(false); });
    });
  });

  renderCart();
  onScroll();
})();
