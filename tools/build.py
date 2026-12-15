"""오독 사이트 빌드: 공통 헤더·푸터를 붙여 루트에 HTML 페이지를 만듭니다.

사용법: python3 tools/build.py
페이지 본문은 아래 PAGES에서 고치고, 상품 정보는 assets/products.js에서 고치세요.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

NAV = [("index.html", "홈"), ("shop.html", "상품"), ("next.html", "다음 드롭"), ("about.html", "브랜드")]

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
<link rel="stylesheet" href="assets/style.css">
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
<div class="notice">DROP 01 OPEN<span class="notice-extra"> · 하루 20분 독서 루틴</span> · <a href="shop.html">상품 보러 가기</a></div>
<header class="header">
<div class="wrap">
<a class="logo" href="index.html" aria-label="오독 홈"><img src="assets/logo/odok-logo-compact.svg" alt="오독" width="742" height="220"></a>
<nav class="nav" id="main-nav" aria-label="주 메뉴">
{nav}
</nav>
<div class="tools">
<button class="icon-btn menu-btn" aria-label="메뉴 열기" aria-expanded="false" aria-controls="main-nav"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
<button class="cart-btn" data-open-cart aria-label="장바구니 열기"><svg class="cart-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2L5 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg><span class="cart-label">CART</span><span class="cart-count" data-cart-count>0</span></button>
</div>
</div>
</header>
<main id="main">
"""

FOOT = """</main>
<footer class="footer">
<div class="wrap">
<div class="foot-top">
<div style="display:flex;flex-direction:column;gap:8px">
<img src="assets/logo/odok-logo-compact-white.svg" alt="오독" width="742" height="220" style="height:48px;width:auto;margin-left:-5px;align-self:flex-start">
<span style="font-size:15px">책상 위에서 시작하는 하루 20분 독서</span>
</div>
<div class="foot-cols">
<nav aria-label="쇼핑"><span class="label">SHOP</span><a href="shop.html">전체 상품</a><a href="shop.html?cat=note">기록</a><a href="shop.html?cat=read">독서 도구</a><a href="shop.html?cat=set">세트</a><a href="next.html">다음 드롭</a></nav>
<nav aria-label="브랜드"><span class="label">BRAND</span><a href="about.html">브랜드 이야기</a><a href="about.html#routine">독서 루틴</a><a href="about.html#materials">소재</a></nav>
<nav aria-label="고객지원"><span class="label">HELP</span><a href="about.html#help">배송 · 교환 안내</a><a href="about.html#help">문의하기</a></nav>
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
<a class="btn btn-white" href="shop.html">쇼핑 계속하기</a>
</div>
</aside>
<div class="toast" role="status" aria-live="polite"><span data-toast-msg></span><button type="button" data-toast-cart>장바구니 보기</button></div>
<button class="icon-btn to-top" aria-label="맨 위로"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
<script src="assets/products.js"></script>
<script src="assets/app.js"></script>
</body>
</html>
"""

SIGNUP = """<section class="section"><div class="wrap"><div class="signup">
<div style="flex:1 1 320px"><h2>{h}</h2><p>{p}</p></div>
<form data-signup novalidate>
<div class="field"><label for="email-{k}">이메일</label><input id="email-{k}" type="email" placeholder="you@example.com" autocomplete="email" required></div>
<button class="btn btn-dark" type="submit">알림 받기</button>
<p class="form-msg" role="status" aria-live="polite"></p>
</form>
</div></div></section>"""

RING = """<div class="badge-ring" aria-hidden="true"><svg width="132" height="132" viewBox="0 0 132 132"><defs><path id="ring" d="M66,66 m-48,0 a48,48 0 1,1 96,0 a48,48 0 1,1 -96,0"/></defs><text fill="#C9D4BF" font-family="Bricolage Grotesque, sans-serif" font-size="12" font-weight="700" letter-spacing="2.6"><textPath href="#ring">READ · MARK · NOTE · READ · MARK · NOTE ·</textPath></text><text x="66" y="72" text-anchor="middle" fill="#C9D4BF" font-family="Bricolage Grotesque, sans-serif" font-size="18" font-weight="700">01</text></svg></div>"""

PAGES = {
"index.html": dict(
title="오독 | 책상 위에서 시작하는 하루 20분 독서",
desc="책상 위 독서 루틴을 위한 기록 문구와 독서 도구. 오독 DROP 01.",
body=f"""
<div class="wrap">
<section class="hero">
<div class="hero-copy">
<span class="label" style="color:#C9D4BF">Reading objects — Drop 01</span>
<h1>책상 위에서<br>시작하는 독서</h1>
<div class="big-num"><span>20 minutes</span><span>하루 딱 이만큼</span></div>
<p>밝은 오크와 세이지 캔버스로 만든 독서 도구. 펼쳐 두고, 표시하고, 한 줄 남기는 루틴을 책상 위에 세팅합니다.</p>
<div class="hero-actions"><a class="btn btn-dark" href="shop.html">상품 보러 가기 →</a><a class="btn btn-light" href="about.html">브랜드 이야기</a></div>
</div>
<div class="hero-visual">
<div class="ph">대표 컷: 오크 북스탠드 위 펼친 책</div>
{RING}
<a class="now-card" href="product.html?id=progress-mark"><div class="row"><span>지금 읽는 중</span><span class="en">p.142 / 320</span></div><div class="bar"><i></i></div><span class="go">진도 눈금 책갈피 보기 →</span></a>
</div>
</section>
</div>

<section class="section"><div class="wrap">
<div class="section-head"><div><span class="label">(02) FIND</span><h2>무엇을 찾으세요?</h2></div></div>
<div class="tiles">
<a class="tile" href="shop.html?cat=note"><span class="label">NOTE</span><b>기록</b><small>북트래커 · 떡메모지 · 스티커</small><span class="go">3개 보기 →</span></a>
<a class="tile" href="shop.html?cat=read"><span class="label">READ</span><b>독서 도구</b><small>원목 북클립 · 진도 책갈피</small><span class="go">2개 보기 →</span></a>
<a class="tile dark" href="shop.html?cat=set"><span class="label">SET</span><b>세트 · 선물</b><small>독서 기록 키트</small><span class="go">보러 가기 →</span></a>
</div>
</div></section>

<section class="section"><div class="wrap">
<div class="section-head"><div><span class="label">(03) PICK</span><h2>먼저 만나 보세요</h2></div><a class="link-more" href="shop.html">전체 6개 보기 →</a></div>
<div class="grid" data-products="reading-kit,progress-mark,book-tracker"></div>
</div></section>

<section class="section"><div class="wrap">
<div class="banner">
<div><span class="label">(04) DROP 02 — COMING SOON</span><h2>다음은 책상 위 오브제</h2><p>북스탠드, 트레이, 캔버스 북커버를 준비하고 있어요.</p></div>
<a class="btn btn-yellow" href="next.html">미리 보기 →</a>
</div>
</div></section>
"""),

"shop.html": dict(
title="상품 | 오독",
desc="오독 DROP 01 전체 상품: 기록 문구, 독서 도구, 세트.",
body="""
<div class="wrap">
<nav class="crumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>›</span><span>상품</span></nav>
<div class="page-head"><span class="label">DROP 01 — NOW OPEN</span><h1 class="page-title" data-shop-title>전체 상품</h1></div>
<div class="shop-bar">
<div class="filters" role="group" aria-label="분류">
<button class="chip" data-cat="all" aria-pressed="true">전체</button>
<button class="chip" data-cat="note" aria-pressed="false">기록</button>
<button class="chip" data-cat="read" aria-pressed="false">독서 도구</button>
<button class="chip" data-cat="set" aria-pressed="false">세트</button>
</div>
<div class="shop-tools">
<label class="search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span class="sr">상품 검색</span><input type="search" data-search placeholder="상품 이름으로 찾기" autocomplete="off"></label>
<label class="sort"><span class="sr">정렬</span><select data-sort><option value="rec">추천순</option><option value="low">낮은 가격순</option><option value="high">높은 가격순</option></select></label>
</div>
</div>
<div class="result-row"><p class="result-count" data-result-count aria-live="polite"></p><button type="button" class="reset" data-reset hidden>조건 지우기</button></div>
<div class="grid" data-shop></div>
<p style="margin:48px 0 0"><a class="link-more" href="next.html">다음 드롭 미리 보기 →</a></p>
</div>
"""),

"product.html": dict(
title="상품 상세 | 오독",
desc="오독 상품 상세",
body="""
<div class="wrap">
<nav class="crumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>›</span><a href="shop.html">상품</a><span>›</span><span data-crumb-cat></span><span>›</span><span data-crumb-name></span></nav>
<div class="detail" data-detail></div>
<section class="section">
<div class="section-head"><div><span class="label">PAIR WITH</span><h2>같이 쓰면 좋아요</h2></div><a class="link-more" href="shop.html">전체 상품 →</a></div>
<div class="grid" data-pair></div>
</section>
<nav class="pager" data-pager aria-label="다른 상품"></nav>
</div>
"""),

"next.html": dict(
title="다음 드롭 | 오독",
desc="오독 DROP 02 미리 보기: 책상 위 오브제.",
body="""
<div class="wrap">
<nav class="crumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>›</span><span>다음 드롭</span></nav>
<div class="page-head"><span class="label">DROP 02 — COMING SOON</span><h1 class="page-title">다음은 책상 위 오브제</h1>
<p>북스탠드와 북커버는 펀딩으로 먼저 엽니다. 이름과 구성은 바뀔 수 있어요.</p></div>
<ul class="coming" data-next style="margin-top:28px"></ul>
</div>
""" + SIGNUP.format(h="오픈 소식, 제일 먼저", p="펀딩이 열리면 얼리버드 소식을 가장 먼저 보내 드릴게요.", k="next") + """
<section class="section"><div class="wrap" style="display:flex;flex-wrap:wrap;gap:10px">
<a class="btn btn-dark" href="shop.html">지금 살 수 있는 상품 보기 →</a><a class="btn btn-white" href="about.html">브랜드 이야기</a>
</div></section>
"""),

"about.html": dict(
title="브랜드 | 오독",
desc="오독 이야기: 펼치고, 표시하고, 남기는 하루 20분 독서 루틴과 소재.",
body="""
<div class="wrap">
<nav class="crumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>›</span><span>브랜드</span></nav>
<div class="page-head"><span class="label">ABOUT</span><h1 class="page-title">하루 20분,<br>책상 위에서 읽는 사람을 위해</h1>
<p>오독(午讀), 오후의 독서. 책을 펼쳐 두고, 표시하고, 한 줄 남기는 작은 루틴을 돕는 물건을 만듭니다.</p></div>

<section class="section" id="routine">
<div class="section-head"><div><span class="label">ROUTINE</span><h2>펼치고, 표시하고, 남기기</h2></div></div>
<ol class="steps">
<li><span class="n" aria-hidden="true">01</span><b>READ · 펼쳐 둔다</b><span style="color:#4B564E">읽던 페이지를 북클립으로 펼쳐 두면, 앉는 순간 바로 이어 읽게 돼요.</span><a class="link-more" style="align-self:flex-start" href="product.html?id=book-clip">원목 북클립 →</a></li>
<li class="y"><span class="n" aria-hidden="true">02</span><b>MARK · 표시한다</b><span style="color:#3A453D">진도 눈금 책갈피로 오늘 어디까지 왔는지 한눈에 봐요.</span><a class="link-more" style="align-self:flex-start" href="product.html?id=progress-mark">진도 눈금 책갈피 →</a></li>
<li><span class="n" aria-hidden="true">03</span><b>NOTE · 한 줄 남긴다</b><span style="color:#4B564E">북트래커와 떡메모지에 날짜와 한 줄 감상을 적어 꽂아 둬요.</span><a class="link-more" style="align-self:flex-start" href="shop.html?cat=note">기록 문구 →</a></li>
</ol>
</section>

<section class="section" id="materials">
<div class="section-head"><div><span class="label">MATERIALS</span><h2>매일 손이 가는 세 가지 소재</h2></div></div>
<div class="mats">
<div class="mat"><i style="background:#D8BE96"></i><b>밝은 오크</b><span>북클립과 북스탠드, 트레이의 몸체. 모서리를 둥글게 깎았어요.</span></div>
<div class="mat"><i style="background:#C9D4BF"></i><b>세이지 캔버스</b><span>북커버와 북파우치에. 쓸수록 부드러워지는 코튼 캔버스예요.</span></div>
<div class="mat"><i style="background:#C9C8C3"></i><b>무광 알루미늄</b><span>진도 눈금 책갈피와 포인트 부품에. 가볍고 녹슬지 않아요.</span></div>
</div>
</section>

<section class="section" id="help">
<div class="section-head"><div><span class="label">HELP</span><h2>배송 · 교환 안내</h2></div></div>
<div class="mats">
<div class="mat"><b>배송</b><span>[출고 기준 · 택배사 · 배송비]를 정해서 적어 주세요.</span></div>
<div class="mat"><b>교환 · 반품</b><span>[교환·반품 기간과 방법]을 적어 주세요.</span></div>
<div class="mat"><b>문의</b><span>[이메일 또는 카카오톡 채널]</span></div>
</div>
</section>
</div>
""" + SIGNUP.format(h="드롭 소식 받기", p="새 드롭과 재입고 소식을 메일로 알려 드릴게요.", k="about")),
}


def build():
    for name, page in PAGES.items():
        nav = "\n".join(
            f'<a href="{href}"' + (' aria-current="page"' if href == name or (name == "product.html" and href == "shop.html") else "") + f">{label}</a>"
            for href, label in NAV
        )
        html = HEAD.format(title=page["title"], desc=page["desc"], nav=nav) + page["body"] + FOOT
        (ROOT / name).write_text(html, encoding="utf-8")
        print("built", name)


if __name__ == "__main__":
    build()
