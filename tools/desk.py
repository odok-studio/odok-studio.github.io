"""서재 소품 정보: 이름·설명·크기를 바꾸려면 여기만 고친 뒤 python3 tools/build.py 를 실행하세요.

홈, 서재 소품 목록, 상품별 상세 페이지에 모두 반영됩니다.
가격이 정해지기 전이라 가격은 넣지 않았습니다.
"""

DESK = [
    dict(page="bookend.html", name="로고 북엔드", img="bookend.jpg", size=(1200, 900),
         desc="o, d, o, k 글자 하나하나가 책을 받치는 북엔드"),
    dict(page="weight.html", name="오독 문진", img="weight-green.jpg", size=(1200, 900),
         desc="펼친 책 위에 가로로 올려 두는 막대 문진",
         lead="펼친 페이지를 손 대신 잡아 주는 막대예요. 가운데 접힌 곳을 가로질러 올려 두면 두 손이 자유로워져요. 필사를 하거나 차를 마시면서도 읽을 수 있어요.",
         colors=[("딥 그린 + 종이색 끝", "#234235", "#F6F3EC", "weight-green.jpg"), ("세이지 + 딥 그린 끝", "#8DA37F", "#234235", "weight-sage.jpg")],
         feats=[("양쪽 페이지를 한 번에", "길이 16.6cm라 왼쪽과 오른쪽 페이지에 함께 걸쳐요. 아주 두껍거나 새로 산 빳빳한 책은 덜 눌릴 수 있어요."),
                ("연필이 눕는 홈", "윗면에 얕은 홈을 길게 팠어요. 밑줄 긋던 연필을 눕혀 두면 굴러가지 않아요."),
                ("시계와 같은 70도", "한쪽 끝과 색이 만나는 선을 70도로 비스듬히 잘랐어요. 오독 시계가 기운 각도와 같아서 나란히 두면 한 벌처럼 보여요.")],
         img2="weight-sage.jpg", alt2="윗면 홈에 연필을 올려 둔 세이지색 오독 문진", size2=(1200, 900),
         spec=[("크기", "길이 16.6 × 폭 4.6 × 높이 2.6 cm"), ("무게", "약 270 g으로 예상해요"), ("바닥", "종이가 긁히지 않게 얇은 천을 붙일 예정이에요"), ("관리", "마른 천으로 닦아 주세요. 떨어뜨리면 깨질 수 있어요.")],
         pair=["clock.html", "stand.html", "tray.html"]),
    dict(page="clock.html", name="오독 시계", img="clock-paper.jpg", size=(1120, 840),
         desc="앉은 눈높이로 70도 기울인 무소음 탁상시계",
         lead="읽다가 고개만 들면 시간이 보여요. 원기둥을 눕히고 바닥을 비스듬히 깎아, 시계판이 의자에 앉은 눈높이를 바라봅니다.",
         colors=[("종이색 몸체 + 딥 그린 바늘", "#F6F3EC", "#234235", "clock-paper.jpg"), ("딥 그린 몸체 + 종이색 바늘", "#234235", "#F6F3EC", "clock-green.jpg"), ("세이지 몸체 + 딥 그린 바늘", "#8DA37F", "#234235", "clock-sage.jpg")],
         feats=[("20분이면 충분해서, 바늘은 두 개", "초침은 넣지 않았어요. 시침과 분침만 보면 하루 20분은 잴 수 있으니까요. 무소음 무브먼트를 써서 조용한 방에서도 책에 집중할 수 있게 만들고 있어요."),
                ("깊게 들어간 시계판", "시계판을 앞 테두리보다 1cm 안쪽에 두었어요. 바늘이 밖으로 나오지 않아 닦거나 옮길 때 걸리지 않아요."),
                ("앞에서 보면 온전한 원", "앞면은 깎지 않고 그대로 두고 그 뒤부터 바닥을 깎았어요. 원이 책상 위에 살짝 떠 있는 것처럼 보여요.")],
         img2="clock-low.jpg", alt2="낮은 눈높이에서 본 딥 그린 오독 시계", size2=(1120, 840),
         spec=[("크기", "가로 10 × 깊이 11.8 × 높이 9.6 cm"), ("무게", "본체 약 550 g으로 예상해요"), ("전원", "건전지로 움직여요. 종류는 샘플을 확인한 뒤 적을게요."), ("관리", "마른 천으로 닦아 주세요. 물에 담그거나 젖은 채로 두지 마세요.")],
         pair=["weight.html", "cup.html", "bookend.html"]),
    dict(page="cup.html", name="오독 펜꽂이", img="cup-paper.jpg", size=(1200, 900),
         desc="입구를 앞으로 기울여 펜이 잘 보이는 펜꽂이",
         lead="입구가 앉은 사람 쪽으로 조금 기울어 있어요. 깊이 꽂힌 연필도 위에서 들여다보지 않고 바로 골라 꺼낼 수 있어요.",
         colors=[("종이색 + 딥 그린 바닥", "#F6F3EC", "#234235", "cup-paper.jpg"), ("딥 그린 + 종이색 바닥", "#234235", "#F6F3EC", "cup-green.jpg")],
         feats=[("꺼내기 쉬운 14도", "몸통을 앞으로 14도 기울였어요. 바닥을 넓고 묵직하게 잡아 펜을 앞쪽에 몰아 꽂아도 쉽게 넘어지지 않게 설계했어요."),
                ("책상과 나란한 색 경계", "몸통은 기울어도 두 색이 만나는 선은 책상과 나란해요. 컵에 물이 담긴 것처럼 보이는 자리예요."),
                ("연필부터 짧은 가위까지", "안쪽 지름은 6cm, 깊이는 약 9cm예요. 짧은 가위와 자도 함께 꽂을 수 있어요.")],
         img2="cup-green.jpg", alt2="딥 그린 색 오독 펜꽂이", size2=(1200, 900),
         spec=[("크기", "지름 8 cm, 깊이 10.3 × 높이 10.4 cm"), ("무게", "약 430 g으로 예상해요"), ("바닥", "미끄럼을 막는 얇은 패드를 붙일 예정이에요"), ("관리", "마른 천으로 닦아 주세요. 물을 담는 용도로는 쓸 수 없어요.")],
         pair=["tray.html", "clock.html", "weight.html"]),
    dict(page="tray.html", name="오독 트레이", img="tray-green.jpg", size=(1200, 900),
         desc="펜은 길게, 클립은 동그란 접시에 담는 트레이",
         lead="책을 덮고 나면 펜, 책갈피, 클립이 책상에 남아요. 긴 것은 트레이에, 작은 것은 둥근 접시에 두는 자리를 만들었어요.",
         colors=[("딥 그린 + 종이색 접시", "#234235", "#F6F3EC", "tray-green.jpg"), ("종이색 + 딥 그린 접시", "#F6F3EC", "#234235", "tray-paper.jpg")],
         feats=[("긴 자리와 둥근 자리", "펜과 책갈피는 길게 눕히고, 클립과 지우개는 지름 8cm 접시에 모아요. 접시는 고정하지 않아 따로 꺼내 쓸 수 있어요."),
                ("접시를 빼면 안경 자리", "접시를 들어내면 안쪽이 24.8 × 8.4cm로 넓어져요. 접은 안경도 둘 수 있는 크기예요."),
                ("로고의 동그라미에서", "오독 로고의 첫 글자는 동그란 o예요. 트레이 끝에 앉은 접시가 그 동그라미예요.")],
         img2="tray-paper.jpg", alt2="종이색 오독 트레이와 딥 그린 접시", size2=(1200, 900),
         spec=[("크기", "길이 26 × 폭 9.6 × 높이 2 cm"), ("무게", "트레이 약 330 g, 접시 약 70 g으로 예상해요"), ("구성", "트레이 1개, 접시 1개"), ("관리", "마른 천으로 닦아 주세요. 음식이나 젖은 컵은 올리지 마세요.")],
         pair=["cup.html", "stand.html", "weight.html"]),
    dict(page="stand.html", name="오독 문장꽂이", img="stand-green.jpg", size=(1200, 900),
         desc="오늘 남긴 한 줄을 해처럼 세워 두는 종이꽂이",
         lead="오늘 남긴 한 줄을 책 사이에 묻어 두지 말고 세워 두세요. 반원 뒤 홈에 종이를 꽂으면, 문장이 해처럼 올라와요.",
         colors=[("딥 그린 + 세이지 반원", "#234235", "#8DA37F", "stand-green.jpg"), ("종이색 + 딥 그린 반원", "#F6F3EC", "#234235", "stand-paper.jpg")],
         feats=[("메모지 한 장이면 돼요", "한 줄 감상 떡메모지를 뜯어 그대로 꽂아요. 엽서나 사진, 북트래커 책갈피도 세워 둘 수 있어요."),
                ("뒤로 기운 홈", "종이가 앉은 눈높이를 바라보도록 홈을 70도로 눕혔어요. 오독 시계와 같은 각도예요."),
                ("키보드 앞 작은 자리", "폭 4.4cm라 모니터 아래나 책장 앞 좁은 곳에도 놓여요.")],
         img2="stand-paper.jpg", alt2="종이색 받침에 딥 그린 반원을 올린 오독 문장꽂이", size2=(1200, 900),
         spec=[("크기", "길이 12 × 폭 4.4 × 높이 5.8 cm"), ("무게", "약 220 g으로 예상해요"), ("꽂는 종이", "홈 너비 2.6 mm. 엽서 몇 장을 겹쳐 꽂을 수 있어요."), ("관리", "마른 천으로 닦아 주세요. 떨어뜨리면 깨질 수 있어요.")],
         pair=["weight.html", "tray.html", "clock.html"]),
]
BY_PAGE = {d["page"]: d for d in DESK}
MATERIAL = ("소재", "제스모나이트. 석고 계열 가루와 수성 아크릴 수지를 섞어 굳히는, 돌 같은 질감의 소재예요.")
NOTE_3D = "만들기 전에 그려 본 3D 이미지예요. 실제 제품은 색과 질감이 다를 수 있어요."


def josa(word, a, b):
    """받침이 있으면 a, 없으면 b"""
    return a if (ord(word[-1]) - 0xAC00) % 28 else b


def card(d):
    w, h = d["size"]
    return (f'<article class="card"><a class="card-link" href="{d["page"]}">'
            f'<img class="card-img" src="assets/desk/{d["img"]}" alt="" width="{w}" height="{h}" loading="lazy">'
            f'<p class="card-meta"><span>서재 소품</span><span class="soon">준비 중</span></p>'
            f'<h3>{d["name"]}</h3><p class="card-desc">{d["desc"]}</p></a></article>')


def grid(pages=None):
    items = DESK if pages is None else [BY_PAGE[p] for p in pages]
    return '<div class="grid">\n' + "\n".join(card(d) for d in items) + "\n</div>"


def detail_body(d, signup):
    w, h = d["size"]
    w2, h2 = d["size2"]
    name = d["name"]
    swatches = "\n".join(
        f'<button type="button" class="swatch" data-img="assets/desk/{img}" data-name="{label}" aria-label="{label}" aria-pressed="{"true" if i == 0 else "false"}">'
        f'<i style="background:linear-gradient(110deg,{c1} 60%,{c2} 60%)"></i></button>'
        for i, (label, c1, c2, img) in enumerate(d["colors"]))
    feats = "\n".join(f"<li><h3>{t}</h3><p>{p}</p></li>" for t, p in d["feats"])
    rows = d["spec"][:2] + [MATERIAL] + d["spec"][2:]
    spec = "\n".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in rows)
    return f"""
<div class="wrap">
<nav class="crumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>/</span><a href="desk.html">서재 소품</a><span>/</span><span>{name}</span></nav>
<div class="detail" data-colors>
<figure class="photo detail-photo"><img data-color-img src="assets/desk/{d['img']}" alt="{name}, {d['colors'][0][0]}" width="{w}" height="{h}"><figcaption>{NOTE_3D}</figcaption></figure>
<div class="detail-info">
<p class="card-meta"><span>서재 소품</span><span class="soon">샘플 준비 중</span></p>
<h1>{name}</h1>
<p class="desc">{d['desc']}</p>
<p class="lead">{d['lead']}</p>
<div class="colors" role="group" aria-label="색 고르기"><p>색 <b data-color-name aria-live="polite">{d['colors'][0][0]}</b></p><div class="swatches">
{swatches}
</div></div>
<a class="btn btn-dark" href="#notify">출시 알림 받기</a>
<p class="ship-note">가격과 출시일은 정해지면 알려 드릴게요. 색과 구성은 바뀔 수 있어요.</p>
</div>
</div>

<section class="section">
<ul class="feats">
{feats}
</ul>
</section>

<section class="section">
<div class="spec-row">
<figure class="photo"><img src="assets/desk/{d['img2']}" alt="{d['alt2']}" width="{w2}" height="{h2}" loading="lazy"></figure>
<div><h2 class="spec-title">크기와 소재</h2>
<dl class="info-list">
{spec}
</dl></div>
</div>
</section>

<section class="section">
<div class="section-head"><h2>같이 두면 좋은 물건</h2><a class="text-link" href="desk.html">서재 소품 전체</a></div>
{grid(d['pair'])}
</section>
</div>
""" + signup.format(h=f"{name}{josa(name, '이', '가')} 나오면 알려 드릴게요", p="샘플과 출시 소식을 메일로 보내 드려요.", k=d["page"].removesuffix(".html"))
