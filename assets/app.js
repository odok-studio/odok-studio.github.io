(function () {
  'use strict';
  var P = window.ODOK_PRODUCTS || [];
  var CATS = window.ODOK_CATS || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var won = function (n) { return n.toLocaleString('ko-KR') + '원'; };
  var byId = function (id) { for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i]; return null; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- 장바구니 저장 ---------- */
  var KEY = 'odok-cart';
  var memCart = {};
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return memCart; } }
  function save(c) { memCart = c; try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} renderCart(); }
  function add(id, q) { var c = load(); c[id] = (c[id] || 0) + (q || 1); save(c); }
  function setQty(id, q) { var c = load(); if (q <= 0) delete c[id]; else c[id] = Math.min(q, 99); save(c); }
  function count() { var c = load(), n = 0; for (var k in c) if (byId(k)) n += c[k]; return n; }

  /* ---------- 상품 카드 ---------- */
  function card(p) {
    var cat = CATS[p.cat] || { en: '' };
    return '<article class="card">' +
      '<a class="card-link" href="product.html?id=' + p.id + '">' +
      '<div class="ph"' + (p.best ? ' style="background:#234235;color:#C9D4BF"' : '') + '>' + esc(p.name) + ' 사진</div>' +
      '<div class="tags"><span>' + cat.en + '</span>' + (p.best ? '<span class="hl">대표 세트</span>' : '') + '</div>' +
      '<h3>' + esc(p.name) + '</h3><p>' + esc(p.desc) + '</p></a>' +
      '<div class="card-foot"><span class="price">' + won(p.price) + '</span>' +
      '<button class="btn btn-dark btn-sm" data-add="' + p.id + '" aria-label="' + esc(p.name) + ' 장바구니에 담기">담기</button></div>' +
      '</article>';
  }

  /* 홈: 추천 상품 */
  $$('[data-products]').forEach(function (el) {
    var ids = el.getAttribute('data-products').split(',');
    el.innerHTML = ids.map(byId).filter(Boolean).map(card).join('');
  });

  /* 상품 목록 + 필터 */
  var shop = $('[data-shop]');
  if (shop) {
    var params = new URLSearchParams(location.search);
    var current = CATS[params.get('cat')] ? params.get('cat') : 'all';
    var chips = $$('.filters .chip');
    var countEl = $('[data-result-count]');
    var titleEl = $('[data-shop-title]');
    function apply(cat) {
      current = cat;
      var list = cat === 'all' ? P : P.filter(function (p) { return p.cat === cat; });
      shop.innerHTML = list.map(card).join('');
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-cat') === cat)); });
      if (countEl) countEl.textContent = (cat === 'all' ? '전체' : CATS[cat].name) + ' ' + list.length + '개';
      if (titleEl) titleEl.textContent = cat === 'all' ? '전체 상품' : CATS[cat].name;
      var url = cat === 'all' ? 'shop.html' : 'shop.html?cat=' + cat;
      try { history.replaceState(null, '', url); } catch (e) {}
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { apply(c.getAttribute('data-cat')); }); });
    apply(current);
  }

  /* 상품 상세 */
  var detail = $('[data-detail]');
  if (detail) {
    var id = new URLSearchParams(location.search).get('id');
    var p = byId(id) || P[0];
    var idx = P.indexOf(p);
    var prev = P[(idx - 1 + P.length) % P.length], next = P[(idx + 1) % P.length];
    var cat = CATS[p.cat];
    document.title = p.name + ' | 오독';
    $('[data-crumb-cat]').innerHTML = '<a href="shop.html?cat=' + p.cat + '">' + cat.name + '</a>';
    $('[data-crumb-name]').textContent = p.name;
    var qty = 1;
    detail.innerHTML =
      '<div class="detail-media"><div class="ph"' + (p.best ? ' style="background:#234235;color:#C9D4BF"' : '') + '>' + esc(p.name) + ' 대표 사진</div>' +
      '<div class="thumbs"><div class="ph">사진 2</div><div class="ph">사진 3</div><div class="ph">사진 4</div><div class="ph">사용 컷</div></div></div>' +
      '<div class="detail-info">' +
      '<div class="tags"><span>' + cat.en + '</span>' + (p.best ? '<span class="hl">대표 세트</span>' : '') + '</div>' +
      '<h1>' + esc(p.name) + '</h1><p style="margin:0;font-size:17px;color:#3A453D">' + esc(p.desc) + '</p>' +
      '<span class="price">' + won(p.price) + '</span>' +
      '<ul>' + p.points.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '<div class="buy-row"><div class="qty" role="group" aria-label="수량"><button type="button" data-q="-1" aria-label="수량 빼기">−</button><output data-qty>1</output><button type="button" data-q="1" aria-label="수량 더하기">+</button></div>' +
      '<button class="btn btn-dark" data-add-detail>장바구니 담기</button>' +
      '<button class="btn btn-line" data-buy-now>바로 구매</button></div>' +
      '<p class="ship-note" style="margin:0">' + shipText() + '</p>' +
      '</div>';
    $$('[data-q]', detail).forEach(function (b) {
      b.addEventListener('click', function () { qty = Math.max(1, Math.min(99, qty + Number(b.getAttribute('data-q')))); $('[data-qty]', detail).textContent = qty; });
    });
    $('[data-add-detail]', detail).addEventListener('click', function () { add(p.id, qty); toast(p.name + ' ' + qty + '개, 장바구니에 담았어요'); });
    $('[data-buy-now]', detail).addEventListener('click', function () { add(p.id, qty); openCart(); });
    var pair = $('[data-pair]');
    if (pair) pair.innerHTML = p.pair.map(byId).filter(Boolean).map(card).join('');
    var pager = $('[data-pager]');
    if (pager) pager.innerHTML =
      '<a href="product.html?id=' + prev.id + '"><small>← 이전 상품</small><b>' + esc(prev.name) + '</b></a>' +
      '<a href="product.html?id=' + next.id + '"><small>다음 상품 →</small><b>' + esc(next.name) + '</b></a>';
  }

  /* 다음 드롭 목록 */
  $$('[data-next]').forEach(function (el) {
    el.innerHTML = (window.ODOK_NEXT || []).map(function (n) {
      return '<li><div class="ph">' + esc(n.name) + '</div><span class="label">' + n.cat + '</span><b>' + esc(n.name) + '</b><span style="font-size:14px;color:#4B564E">' + esc(n.desc) + '</span></li>';
    }).join('');
  });

  /* ---------- 담기 버튼 (모든 페이지) ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]');
    if (!b) return;
    var p = byId(b.getAttribute('data-add'));
    if (!p) return;
    add(p.id, 1);
    toast(p.name + ', 장바구니에 담았어요');
  });

  /* ---------- 장바구니 서랍 ---------- */
  var drawer = $('#cart'), overlay = $('.overlay'), lastFocus = null;
  function shipText() {
    var f = window.ODOK_FREE_SHIP;
    return f ? won(f) + ' 이상 무료배송' : '무료배송 기준은 곧 안내할게요';
  }
  function renderCart() {
    var n = count();
    $$('[data-cart-count]').forEach(function (el) { el.textContent = n; });
    if (!drawer) return;
    var c = load(), body = $('.drawer-body', drawer), total = 0, html = '';
    for (var k in c) {
      var p = byId(k); if (!p) continue;
      total += p.price * c[k];
      html += '<div class="line"><div class="ph">' + esc(p.name) + '</div><div class="line-info">' +
        '<a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a><small>' + won(p.price) + '</small>' +
        '<div style="display:flex;align-items:center;gap:8px"><div class="qty" role="group" aria-label="' + esc(p.name) + ' 수량">' +
        '<button type="button" data-line="' + p.id + '" data-d="-1" aria-label="수량 빼기">−</button><output>' + c[k] + '</output>' +
        '<button type="button" data-line="' + p.id + '" data-d="1" aria-label="수량 더하기">+</button></div>' +
        '<button type="button" class="remove" data-remove="' + p.id + '">삭제</button></div></div></div>';
    }
    body.innerHTML = html || '<div class="empty"><b style="color:#234235;font-size:18px">장바구니가 비어 있어요</b><a class="btn btn-dark btn-sm" href="shop.html">상품 보러 가기</a></div>';
    $('[data-total]', drawer).textContent = won(total);
    $('[data-ship]', drawer).textContent = shipText();
    $('[data-checkout]', drawer).disabled = total === 0;
  }
  function openCart() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    drawer.classList.add('open'); overlay.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    $('[data-close-cart]', drawer).focus();
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    if (!drawer) return;
    drawer.classList.remove('open'); overlay.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  $$('[data-open-cart]').forEach(function (b) { b.addEventListener('click', openCart); });
  if (drawer) {
    $('[data-close-cart]', drawer).addEventListener('click', closeCart);
    overlay.addEventListener('click', closeCart);
    drawer.addEventListener('click', function (e) {
      var l = e.target.closest('[data-line]'), r = e.target.closest('[data-remove]');
      var c = load();
      if (l) setQty(l.getAttribute('data-line'), (c[l.getAttribute('data-line')] || 0) + Number(l.getAttribute('data-d')));
      if (r) setQty(r.getAttribute('data-remove'), 0);
    });
    $('[data-checkout]', drawer).addEventListener('click', function () { toast('결제는 곧 연결돼요. 조금만 기다려 주세요'); });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeCart(); closeMenu(); } });

  /* ---------- 토스트 ---------- */
  var toastEl = $('.toast'), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    $('[data-toast-msg]', toastEl).textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2800);
  }
  if (toastEl) $('[data-toast-cart]', toastEl).addEventListener('click', function () { toastEl.classList.remove('show'); openCart(); });

  /* ---------- 헤더·메뉴·위로 ---------- */
  var header = $('.header'), toTop = $('.to-top');
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (toTop) toTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0 }); });

  var menuBtn = $('.menu-btn'), nav = $('.nav');
  function closeMenu() { if (nav) { nav.classList.remove('open'); if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false'); } }
  if (menuBtn) menuBtn.addEventListener('click', function () {
    var open = !nav.classList.contains('open');
    nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', function (e) {
    if (nav && nav.classList.contains('open') && !e.target.closest('.nav') && !e.target.closest('.menu-btn')) closeMenu();
  });

  /* ---------- 알림 신청 폼 ---------- */
  $$('[data-signup]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = $('input', f), msg = $('.form-msg', f);
      if (!input.value || !input.checkValidity()) { msg.textContent = '이메일 주소를 다시 확인해 주세요.'; input.focus(); return; }
      msg.textContent = '고마워요! 알림 신청은 곧 열려요. 그때 이 주소로 다시 신청해 주세요.';
      f.reset();
    });
  });

  renderCart();
})();
