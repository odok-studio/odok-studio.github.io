"""오독 사이트 빌드: 공통 헤더·푸터를 붙여 루트에 HTML 페이지를 만듭니다.

사용법: python3 tools/build.py
페이지 본문은 아래 PAGES에서 고치고, 상품 정보는 assets/products.js에서 고치세요.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# style.css·app.js·products.js를 고치면 이 값을 바꾸세요. 방문자 브라우저가 새 파일을 바로 받습니다.
VER = "20261215b"

NAV = [("index.html", "홈"), ("shop.html", "상품"), ("bookend.html", "북엔드"), ("next.html", "다음 드롭"), ("about.html", "오독 이야기")]

HEAD = """<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css?v={ver}">
<link rel="icon" href="assets/logo/favicon.svg" type="image/svg+xml">
<link rel="icon" href="assets/logo/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="assets/logo/apple-touch-icon.png">
<meta name="theme-color" content="#234235">
<meta property="og:type" content="website">
<meta property="og:site_name" content="오독">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://www.odokstudio.com/assets/logo/og-image.png">
</head>
<body>
<a class="skip" href="#main">본문으로 건너뛰기</a>
<div class="notice">첫 번째 드롭을 열었어요<span class="notice-extra"> — 책상 위 독서 도구 여섯 가지</span> · <a href="shop.html">보러 가기</a></div>
<header class="header">
<div class="wrap">
<a class="logo" href="index.html" aria-label="오독 홈"><img src="assets/logo/odok-logo-compact.svg" alt="오독" width="742" height="220"></a>
<nav class="nav" id="main-nav" aria-label="주 메뉴">
{nav}
</nav>
<div class="tools">
<button class="menu-btn" aria-label="메뉴 열기" aria-expanded="false" aria-controls="main-nav">메뉴</button>
<button class="cart-btn" data-open-cart aria-label="장바구니 열기">장바구니 <span class="cart-count" data-cart-count>0</span></button>
</div>
</div>
</header>
<main id="main">
"""

FOOT = """</main>
<footer class="footer">
<div class="wrap">
<div class="foot-top">
<div class="foot-brand">
<img src="assets/logo/odok-logo-compact-white.svg" alt="오독" width="742" height="220">
<p>오독(午讀), 오후의 독서.<br>책상 위에서 읽는 사람을 위한 물건을 만듭니다.</p>
</div>
<div class="foot-cols">
<nav aria-label="쇼핑"><span class="foot-h">쇼핑</span><a href="shop.html">전체 상품</a><a href="shop.html?cat=note">기록</a><a href="shop.html?cat=read">독서 도구</a><a href="shop.html?cat=set">세트</a><a href="bookend.html">북엔드</a><a href="next.html">다음 드롭</a></nav>
<nav aria-label="오독"><span class="foot-h">오독</span><a href="about.html">오독 이야기</a><a href="about.html#routine">읽는 순서</a><a href="about.html#materials">소재</a></nav>
<nav aria-label="도움말"><span class="foot-h">도움말</span><a href="about.html#help">배송 · 교환</a><a href="about.html#help">문의하기</a></nav>
</div>
</div>
<div class="foot-info">
<span>상호 [상호명] · 대표 [대표자] · 사업자등록번호 [000-00-00000] · 통신판매업 신고 [제0000-지역-0000호]</span>
<span>주소 [사업장 주소] · 고객센터 [이메일] · 운영시간 [평일 00:00–00:00]</span>
<span><a href="#">이용약관</a> · <a href="#">개인정보처리방침</a></span>
</div>
</div>
</footer>

<div class="overlay"></div>
<aside class="drawer" id="cart" role="dialog" aria-modal="true" aria-label="장바구니" aria-hidden="true">
<div class="drawer-head"><h2>장바구니</h2><button class="icon-btn" data-close-cart aria-label="장바구니 닫기"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<div class="drawer-body"></div>
<div class="drawer-foot">
<div class="ship-progress" data-ship-progress hidden><div class="bar"><i data-ship-bar></i></div></div>
<div class="sum"><span>합계</span><span data-total>0원</span></div>
<span class="ship-note" data-ship></span>
<button class="btn btn-dark" data-checkout>주문하기</button>
<a class="btn btn-line" href="shop.html">계속 둘러보기</a>
</div>
</aside>
<div class="toast" role="status" aria-live="polite"><span data-toast-msg></span><button type="button" data-toast-cart>장바구니 보기</button></div>
<button class="icon-btn to-top" aria-label="맨 위로"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
<script src="assets/products.js?v={ver}"></script>
<script src="assets/app.js?v={ver}"></script>
</body>
</html>
"""

SIGNUP = """<section class="section"><div class="wrap"><div class="signup">
<div class="signup-copy"><h2>{h}</h2><p>{p}</p></div>
<form data-signup="{k}" novalidate>
<div class="field"><label for="email-{k}">이메일</label><input id="email-{k}" type="email" placeholder="you@example.com" autocomplete="email" required></div>
<div class="consent">
<label><input type="checkbox" data-consent required><span>(필수) 개인정보 수집·이용에 동의해요</span></label>
<label><input type="checkbox" data-consent required><span>(필수) 신제품·출시 소식 메일(광고 포함) 수신에 동의해요</span></label>
<details><summary>개인정보 안내 보기</summary>
<ul>
<li>수집하는 정보: 이메일 주소, 신청한 페이지, 신청 시각</li>
<li>쓰는 곳: 오독의 제품·출시 소식 메일 발송</li>
<li>보관 기간: 알림을 취소하거나 삭제를 요청할 때까지</li>
<li>보관 장소: Supabase 데이터베이스(서울)</li>
<li>동의하지 않아도 돼요. 다만 알림은 받을 수 없어요.</li>
<li>취소·삭제·문의: <a href="mailto:higladihigh@gmail.com">higladihigh@gmail.com</a></li>
</ul></details>
</div>
<button class="btn btn-dark" type="submit">알림 받기</button>
<div class="sr" aria-hidden="true"><label>비워 두세요<input type="text" data-trap tabindex="-1" autocomplete="off"></label></div>
<p class="form-msg" role="status" aria-live="polite"></p>
</form>
</div></div></section>"""

# 로고 글자 도형 (assets/logo/odok-wordmark.svg와 같은 좌표, 1 = 1mm)
LETTERS = [
    ("0 -146 106 146", '<path d="M35.4 0 A53 53 0 1 1 70.6 0 Z" fill="#8DA37F"/>', "동그란 o", "10.6 × 10.3 cm · <span class=\"nb\">약 1.2 kg</span>",
     "d 뒤에서 무게를 더해요. 구르지 않게 바닥을 <span class=\"nb\">3 mm만</span> 평평하게 다듬었어요."),
    ("125 -146 94 146", '<path d="M125 -82 A18 18 0 0 1 143 -100 L188 -100 L188 -146 L219 -146 L219 0 L125 0 Z M156 -69 L156 -31 L188 -31 L188 -69 Z" fill="#234235" fill-rule="evenodd"/>', "d", "9.4 × 14.6 cm · <span class=\"nb\">약 1.3 kg</span>",
     "곧게 선 기둥이 책의 왼쪽을 받쳐요."),
    ("234 -146 94 146", '<path d="M234 -100 L328 -100 L328 -18 A18 18 0 0 1 310 0 L234 0 Z M265 -69 L265 -31 L297 -31 L297 -69 Z" fill="#234235" fill-rule="evenodd"/>', "네모난 o", "9.4 × 10 cm · <span class=\"nb\">약 1.1 kg</span>",
     "평평한 옆면이 책의 오른쪽을 받쳐요."),
    ("343 -146 90 146", '<path d="M343 -146 L374 -146 L374 0 L343 0 Z M395.8 -100 L416.8 -100 Q433 -100 426.94 -84.98 L411.2 -46 L374 -46 Z M374 -46 L411.2 -46 L433 0 L395.8 0 Z" fill="#234235"/>', "k", "9 × 14.6 cm · <span class=\"nb\">약 1.2 kg</span>",
     "네모난 o 옆에서 힘을 더해요. 기둥과 팔은 뒤쪽에서 한 덩어리로 이었어요."),
]
LETTER_LIST = "\n".join(
    f'<li><svg viewBox="{box}" aria-hidden="true">{shape}</svg><b>{name}</b><span class="spec">{spec}</span><span>{role}</span></li>'
    for box, shape, name, spec, role in LETTERS
)

PAGES = {
"index.html": dict(
title="오독 | 책상 위에서 시작하는 하루 20분 독서",
desc="책상 위 독서 루틴을 위한 기록 문구와 독서 도구. 오독 첫 번째 드롭.",
body="""
<div class="wrap">
<section class="hero">
<div class="hero-copy">
<p class="kicker">첫 번째 드롭 · 여섯 가지</p>
<h1>책상 위에서,<br>하루 20분.</h1>
<p class="lede">오독(午讀)은 오후의 독서라는 뜻이에요. 읽던 페이지를 펼쳐 두는 북클립, 어디까지 왔는지 보이는 책갈피, 한 줄 남기는 메모지처럼 책상 앞에서 읽는 시간을 돕는 물건을 만듭니다.</p>
<div class="hero-actions"><a class="btn btn-dark" href="shop.html">첫 드롭 둘러보기</a><a class="text-link" href="about.html">오독 이야기</a></div>
</div>
<figure class="hero-visual">
<div class="ph tone-oak"><span>사진 준비 중</span></div>
<figcaption>오크 북클립으로 펼쳐 둔 책. 오후 세 시쯤의 책상.</figcaption>
</figure>
</section>
</div>

<section class="section"><div class="wrap">
<div class="toc">
<h2 class="toc-title">차례</h2>
<ol class="toc-list">
<li><a href="shop.html?cat=note"><span class="toc-name">기록</span><span class="toc-items">북트래커 책갈피, 한 줄 감상 떡메모지, 문장 스티커팩</span><span class="toc-num">3</span></a></li>
<li><a href="shop.html?cat=read"><span class="toc-name">독서 도구</span><span class="toc-items">원목 북클립, 진도 눈금 책갈피</span><span class="toc-num">2</span></a></li>
<li><a href="shop.html?cat=set"><span class="toc-name">세트</span><span class="toc-items">독서 기록 키트 — 선물하기 좋아요</span><span class="toc-num">1</span></a></li>
<li><a href="next.html"><span class="toc-name">다음 드롭</span><span class="toc-items">로고 북엔드, 북스탠드, 데스크 트레이, 캔버스 북커버</span><span class="toc-num">준비 중</span></a></li>
</ol>
</div>
</div></section>

<section class="section"><div class="wrap">
<div class="section-head"><h2>이번 드롭에서 먼저 보면 좋은 것</h2><a class="text-link" href="shop.html">전체 6개</a></div>
<div class="grid" data-products="reading-kit,progress-mark,book-tracker"></div>
</div></section>

<section class="note-band">
<div class="wrap">
<p class="note-quote">점심을 먹고 난 오후, 책상 위에 책 한 권을 펼쳐 두는 것.<br>오독은 거기서 시작했어요.</p>
<p class="note-sign">— 오독 <a class="text-link" href="about.html">오독 이야기 읽기</a></p>
</div>
</section>

<section class="section"><div class="wrap">
<div class="section-head"><h2>로고로 북엔드를 만들고 있어요</h2><a class="text-link" href="bookend.html">북엔드 보기</a></div>
<figure class="photo">
<a href="bookend.html"><img src="assets/bookend/books.jpg" alt="왼쪽에 o와 d, 오른쪽에 o와 k 모양 북엔드가 책 일곱 권을 받치고 있는 모습" width="1680" height="794" loading="lazy"></a>
<figcaption>글자 네 개가 양쪽에서 책을 받쳐요. 만들기 전에 그려 본 3D 이미지예요.</figcaption>
</figure>
</div></section>

<section class="section"><div class="wrap">
<div class="next-row">
<div><p class="kicker">다음 드롭</p><h2>펼쳐 두는 자리를 만드는 중이에요</h2><p>오크 북스탠드와 데스크 트레이, 세이지 캔버스 북커버를 준비하고 있어요. 이름과 구성은 바뀔 수 있어요.</p></div>
<a class="btn btn-line" href="next.html">미리 보기</a>
</div>
</div></section>
"""),

"shop.html": dict(
title="상품 | 오독",
desc="오독 첫 번째 드롭 전체 상품: 기록 문구, 독서 도구, 세트.",
body="""
<div class="wrap">
<nav class="crumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>/</span><span>상품</span></nav>
<div class="page-head"><h1 class="page-title" data-shop-title>전체 상품</h1><p>첫 번째 드롭. 책상 위에서 읽고, 표시하고, 남기는 데 쓰는 물건들이에요.</p></div>
<div class="shop-bar">
<div class="filters" role="group" aria-label="분류">
<button class="chip" data-cat="all" aria-pressed="true">전체</button>
<button class="chip" data-cat="note" aria-pressed="false">기록</button>
<button class="chip" data-cat="read" aria-pressed="false">독서 도구</button>
<button class="chip" data-cat="set" aria-pressed="false">세트</button>
</div>
<div class="shop-tools">
<label class="search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span class="sr">상품 검색</span><input type="search" data-search placeholder="이름으로 찾기" autocomplete="off"></label>
<label class="sort"><span class="sr">정렬</span><select data-sort><option value="rec">추천순</option><option value="low">낮은 가격순</option><option value="high">높은 가격순</option></select></label>
</div>
</div>
<div class="result-row"><p class="result-count" data-result-count aria-live="polite"></p><button type="button" class="reset" data-reset hidden>조건 지우기</button></div>
<div class="grid" data-shop></div>
<p class="after-grid"><a class="text-link" href="next.html">다음 드롭 미리 보기</a></p>
</div>
"""),

"product.html": dict(
title="상품 상세 | 오독",
desc="오독 상품 상세",
body="""
<div class="wrap">
<nav class="crumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>/</span><a href="shop.html">상품</a><span>/</span><span data-crumb-cat></span><span>/</span><span data-crumb-name></span></nav>
<div class="detail" data-detail></div>
<section class="section">
<div class="section-head"><h2>같이 쓰면 좋아요</h2><a class="text-link" href="shop.html">전체 상품</a></div>
<div class="grid" data-pair></div>
</section>
<nav class="pager" data-pager aria-label="다른 상품"></nav>
</div>
"""),

"bookend.html": dict(
title="로고 북엔드 | 오독",
desc="오독 로고의 o, d, o, k가 하나씩 북엔드가 돼요. 책을 꽂으면 받침, 책을 빼면 로고.",
body="""
<div class="wrap">
<nav class="crumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>/</span><span>북엔드</span></nav>
<div class="page-head"><p class="kicker">다음 드롭 · 샘플 준비 중</p><h1 class="page-title">글자 네 개가<br>책을 받쳐요</h1>
<p>오독 로고의 o, d, o, k를 하나씩 떼어 북엔드로 만들고 있어요. 책을 꽂으면 양쪽에서 받치고, 책을 빼고 모으면 다시 로고가 돼요.</p></div>
<figure class="photo photo-lead">
<img src="assets/bookend/books.jpg" alt="왼쪽에 o와 d, 오른쪽에 o와 k 모양 북엔드가 책 일곱 권을 받치고 있는 모습" width="1680" height="794">
<figcaption>만들기 전에 그려 본 3D 이미지예요. 실제 제품은 색과 질감이 다를 수 있어요.</figcaption>
</figure>

<section class="section">
<div class="section-head"><h2>로고 모양 그대로</h2></div>
<div class="compare">
<figure class="photo"><div class="logo-plate"><img src="assets/logo/odok-wordmark.svg" alt="odok 로고"></div><figcaption>오독 로고</figcaption></figure>
<figure class="photo"><img src="assets/bookend/front.jpg" alt="정면에서 본 네 글자 북엔드" width="1680" height="580" loading="lazy"><figcaption>정면에서 본 북엔드</figcaption></figure>
</div>
</section>

<section class="section">
<div class="section-head"><h2>글자마다 맡은 일이 있어요</h2></div>
<ul class="letters">
""" + LETTER_LIST + """
</ul>
</section>

<section class="section">
<div class="section-head"><h2>크기와 소재</h2></div>
<figure class="photo">
<img src="assets/bookend/angle.jpg" alt="비스듬히 위에서 본 네 글자 북엔드" width="1680" height="780" loading="lazy">
</figure>
<dl class="info-list info-after">
<div><dt>크기</dt><dd>높이 10~14.6 cm, 깊이 8 cm. 네 글자를 모으면 길이 약 43 cm예요.</dd></div>
<div><dt>무게</dt><dd>한 개에 약 1.1~1.3 kg으로 예상해요. 샘플이 나오면 실제 무게로 바꿔 적을게요.</dd></div>
<div><dt>소재</dt><dd>제스모나이트. 석고 계열 가루와 수성 아크릴 수지를 섞어 굳히는, 돌 같은 질감의 소재예요.</dd></div>
<div><dt>색</dt><dd>동그란 o는 세이지, 나머지는 딥 그린</dd></div>
<div><dt>출시</dt><dd>지금은 샘플을 준비하고 있어요. 가격과 판매 구성, 출시일은 정해지면 알려 드릴게요.</dd></div>
</dl>
</section>
</div>
""" + SIGNUP.format(h="북엔드가 나오면 알려 드릴게요", p="샘플과 출시 소식을 메일로 보내 드려요.", k="bookend") + """
<section class="section"><div class="wrap after-links">
<a class="btn btn-dark" href="next.html">다음 드롭 모두 보기</a><a class="text-link" href="shop.html">지금 살 수 있는 상품</a>
</div></section>
"""),

"next.html": dict(
title="다음 드롭 | 오독",
desc="오독 다음 드롭 미리 보기: 책상 위 오브제.",
body="""
<div class="wrap">
<nav class="crumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>/</span><span>다음 드롭</span></nav>
<div class="page-head"><p class="kicker">두 번째 드롭 · 준비 중</p><h1 class="page-title">펼쳐 두는 자리를 만드는 중이에요</h1>
<p>북스탠드와 북커버는 펀딩으로 먼저 열 생각이에요. 이름과 구성은 바뀔 수 있어요.</p></div>
<ul class="coming" data-next></ul>
</div>
""" + SIGNUP.format(h="열리면 먼저 알려 드릴게요", p="펀딩이 열리는 날, 얼리버드 소식을 메일로 보내 드려요.", k="next") + """
<section class="section"><div class="wrap after-links">
<a class="btn btn-dark" href="shop.html">지금 살 수 있는 상품</a><a class="text-link" href="about.html">오독 이야기</a>
</div></section>
"""),

"about.html": dict(
title="오독 이야기 | 오독",
desc="오독 이야기: 펼치고, 표시하고, 남기는 하루 20분 독서 루틴과 소재.",
body="""
<div class="wrap">
<nav class="crumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>/</span><span>오독 이야기</span></nav>
<div class="page-head"><p class="kicker">오독(午讀) · 오후의 독서</p><h1 class="page-title">하루 20분,<br>책상 위에서 읽는 사람을 위해</h1>
<p>책 한 권을 끝까지 읽는 건 생각보다 어려워요. 거창한 결심 대신, 책상 위에 책을 펼쳐 두는 것부터 시작하면 어떨까요. 오독은 그 작은 습관을 돕는 물건을 만듭니다.</p></div>

<section class="section" id="routine">
<div class="section-head"><h2>읽는 순서는 이렇게 단순해요</h2></div>
<ol class="steps">
<li><span class="n" aria-hidden="true">1</span><b>펼쳐 둔다</b><span>읽던 페이지를 북클립으로 펼쳐 두면, 앉는 순간 바로 이어 읽게 돼요.</span><a class="text-link" href="product.html?id=book-clip">원목 북클립</a></li>
<li><span class="n" aria-hidden="true">2</span><b>표시한다</b><span>진도 눈금 책갈피로 오늘 어디까지 왔는지 한눈에 봐요.</span><a class="text-link" href="product.html?id=progress-mark">진도 눈금 책갈피</a></li>
<li><span class="n" aria-hidden="true">3</span><b>한 줄 남긴다</b><span>북트래커와 떡메모지에 날짜와 한 줄 감상을 적어 꽂아 둬요.</span><a class="text-link" href="shop.html?cat=note">기록 문구</a></li>
</ol>
</section>

<section class="section" id="materials">
<div class="section-head"><h2>오래 쓰는 세 가지 소재</h2></div>
<div class="mats">
<div class="mat"><i style="background:#D8BE96"></i><b>밝은 오크</b><span>북클립과 북스탠드, 트레이의 몸체. 모서리를 둥글게 깎았어요.</span></div>
<div class="mat"><i style="background:#C9D4BF"></i><b>세이지 캔버스</b><span>북커버와 북파우치에. 쓸수록 부드러워지는 코튼 캔버스예요.</span></div>
<div class="mat"><i style="background:#C9C8C3"></i><b>무광 알루미늄</b><span>진도 눈금 책갈피와 작은 부품에. 가볍고 녹슬지 않아요.</span></div>
</div>
</section>

<section class="section" id="help">
<div class="section-head"><h2>배송 · 교환</h2></div>
<dl class="info-list">
<div><dt>배송</dt><dd>[출고 기준 · 택배사 · 배송비]를 정해서 적어 주세요.</dd></div>
<div><dt>교환 · 반품</dt><dd>[교환·반품 기간과 방법]을 적어 주세요.</dd></div>
<div><dt>문의</dt><dd>[이메일 또는 카카오톡 채널]</dd></div>
</dl>
</section>
</div>
""" + SIGNUP.format(h="새 드롭 소식 받기", p="새 드롭과 재입고 소식을 메일로 알려 드릴게요.", k="about")),
}


def build():
    for name, page in PAGES.items():
        nav = "\n".join(
            f'<a href="{href}"' + (' aria-current="page"' if href == name or (name == "product.html" and href == "shop.html") else "") + f">{label}</a>"
            for href, label in NAV
        )
        html = HEAD.format(title=page["title"], desc=page["desc"], nav=nav, ver=VER) + page["body"] + FOOT.replace("{ver}", VER)
        (ROOT / name).write_text(html, encoding="utf-8")
        print("built", name)


if __name__ == "__main__":
    build()
