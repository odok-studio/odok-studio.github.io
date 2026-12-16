"""서재 소품 치수 그림. 단위는 mm이고 실제 모양을 비율 그대로 그렸습니다. 크기를 바꾸면 여기 숫자도 바꾸세요."""
G, P, S, R = "#234235", "#F6F3EC", "#8DA37F", "#A9B3A4"


def dim_h(x1, x2, y, text, tick=3):
    return (f'<path d="M{x1} {y}H{x2}M{x1} {y - tick}v{2 * tick}M{x2} {y - tick}v{2 * tick}" class="dl"/>'
            f'<text x="{(x1 + x2) / 2}" y="{y + 11}" text-anchor="middle">{text}</text>')


def dim_v(x, y1, y2, text, tick=3):
    return (f'<path d="M{x} {y1}V{y2}M{x - tick} {y1}h{2 * tick}M{x - tick} {y2}h{2 * tick}" class="dl"/>'
            f'<text x="{x + 6}" y="{(y1 + y2) / 2 + 3}">{text}</text>')


def ground(x1, x2):
    return f'<path d="M{x1} 0H{x2}" class="gl"/>'


def logo(cx, cy, w, white=False):
    w = w * 498 / 450  # 로고 파일의 여백만큼 키움
    h = w * 220 / 498
    return f'<image href="assets/logo/odok-wordmark{"-white" if white else ""}.svg" x="{cx - w / 2}" y="{cy - h / 2}" width="{w}" height="{h}"/>'


def logo_mono(cx, cy, w, color):
    """한 가지 색 로고. 세이지 바탕처럼 로고의 동그라미가 묻히는 자리에 씀"""
    k = w / 433
    return (f'<g transform="translate({cx - w / 2} {cy + 73 * k}) scale({k})" fill="{color}"><circle cx="53" cy="-50" r="53"/>'
            '<path fill-rule="evenodd" d="M125 -82A18 18 0 0 1 143 -100H188V-146H219V0H125ZM156 -69V-31H188V-69ZM234 -100H328V-18A18 18 0 0 1 310 0H234ZM265 -69V-31H297V-69Z"/>'
            '<path d="M343 -146H374V0H343ZM395.8 -100H416.8Q433 -100 426.94 -84.98L411.2 -46H374ZM374 -46H411.2L433 0H395.8Z"/></g>')


def fig(box, body, cap, label):
    """box = 왼쪽, 위, 너비, 높이. y는 아래가 0, 위가 음수"""
    size = {"240": 10, "250": 10, "346": 12, "160": 7, "190": 8, "180": 8}.get(box.split()[2], 8)  # 넓은 그림은 휴대폰에서도 읽히게 글자를 키움
    return f'<figure class="draw"><svg viewBox="{box}" style="--fs:{size}px" role="img" aria-label="{label}">{body}</svg><figcaption>{cap}</figcaption></figure>'


_ticks = "".join(
    f'<path d="M0 {-38}V{-33.5 if i % 3 else -30}" transform="rotate({i * 30})" stroke="{G}" stroke-width="{2 if i % 3 else 2.6}"/>'
    for i in range(12))

# ---- 오독 문진: 렌더(3D)와 같은 식으로 곡선을 계산 (mm) ----
import math as _m

_WL, _WW, _WH, _WCAP = 220, 24, 16, 42


def _page_top(x):
    x = abs(x) / 10
    return 2.5 + 14 * (0.42 + 0.58 * (1 - _m.exp(-x / 1.5))) - 2.5 * (x / 14.5) ** 2


def _under(x):
    fl, b, k = _page_top(22), _page_top(x), 5
    b = (b + fl + _m.sqrt((b - fl) ** 2 + k * k)) / 2
    e = abs(x) - (_WL / 2 - 20)
    return b + (3.2 * (e / 20) ** 2 if e > 0 else 0)


def _weight_front():
    z0 = _under(0)
    xs = [-_WL / 2 + 9 + i * (_WL - 18) / 80 for i in range(81)]
    top = " ".join(f"L{x:.1f} {-(_under(x) - z0) - _WH:.1f}" for x in xs)
    bot = " ".join(f"L{x:.1f} {-(_under(x) - z0):.1f}" for x in reversed(xs))
    r = _WH / 2
    yl, yr = -(_under(xs[0]) - z0), -(_under(xs[-1]) - z0)
    d = (f"M{xs[0]:.1f} {yl - _WH:.1f}" + top[top.index(" L") if " L" in top else 0:] +
         f"A{r} {r} 0 0 1 {xs[-1]:.1f} {yr:.1f}" + bot + f"A{r} {r} 0 0 1 {xs[0]:.1f} {yl - _WH:.1f}Z")
    x0 = _WL / 2 - _WCAP
    zc = -(_under(x0) - z0) - _WH / 2
    t = 1 / _m.tan(_m.radians(70))
    clip = f'<clipPath id="wcap"><path d="M{x0 + 20 * t:.1f} {zc - 20:.1f}L{x0 - 20 * t:.1f} {zc + 20:.1f}H130V-60Z"/></clipPath>'
    page = " ".join(("M" if i == 0 else "L") + f"{x:.1f} {-(_page_top(x) - z0):.1f}" for i, x in enumerate(range(-118, 119, 2)))
    yb = -(_under(-_WL / 2 + 9) - z0)
    return (f'<defs>{clip}</defs><path d="{page}" class="gl" fill="none"/>'
            f'<path d="{d}" fill="{G}"/><path d="{d}" fill="{P}" stroke="{R}" stroke-width=".7" clip-path="url(#wcap)"/>'
            + logo(-58, -(_under(-58) - z0) - _WH / 2, 30, True)
            + f''
            + dim_h(-_WL / 2, _WL / 2, 18, "22 cm")
            + f'<path d="M{x0 + 16:.1f} {zc - 4:.1f}a10 10 0 0 0 -4 -8" class="dl"/><text x="{x0 + 18:.1f}" y="{zc - 10:.1f}">70°</text>')


def _weight_end():
    pts = []
    for i in range(64):
        a = 2 * _m.pi * i / 64
        c, s_ = _m.cos(a), _m.sin(a)
        ex = 2.6 if s_ >= 0 else 7.0
        y = (_WW / 2) * _m.copysign(abs(c) ** (2 / ex), c)
        z = (_WH / 2) + (_WH / 2) * _m.copysign(abs(s_) ** (2 / ex), s_)
        pts.append(f"{y:.2f} {-z:.2f}")
    d = "M" + "L".join(pts) + "Z"
    return (ground(-34, 34) + f'<path d="{d}" fill="{G}"/><path d="M-10 -0.4H10" stroke="#9CA893" stroke-width="1.4"/>'
            + dim_h(-_WW / 2, _WW / 2, 11, "2.4 cm") + dim_v(22, -_WH, 0, "1.6 cm"))


DRAWINGS = {
    "weight": "\n".join([
        fig("-120 -40 240 70", _weight_front(), "앞에서 본 모습. 아래 회색 선은 펼친 책의 곡선이에요.", "앞에서 본 오독 문진. 길이 22cm, 가운데가 낮고 양 끝이 살짝 들린 곡선"),
        fig("-90 -46 180 80", _weight_end(), "끝에서 본 모습. 바닥에는 얇은 천을 붙여요.", "끝에서 본 오독 문진. 폭 2.4cm, 높이 1.6cm"),
    ]),
    "clock": "\n".join([
        fig("-105 -122 210 150", ground(-75, 75) + f'<g transform="translate(0 -50)"><circle r="50" fill="{P}" stroke="{R}" stroke-width=".8"/><circle r="42" fill="#EFEBE1"/>{_ticks}<path d="M4.9 3.4L-18.8 -13.2" stroke="{G}" stroke-width="4.2"/><path d="M-6 3.5L29.9 -17.2" stroke="{G}" stroke-width="3"/><circle r="3.8" fill="{G}"/></g>'
            + dim_h(-50, 50, 13, "10 cm"), "시계판을 마주 본 모습", "마주 본 오독 시계. 지름 10cm"),
        fig("-44 -122 210 150", ground(-15, 135) + f'<path d="M0 -2.7L7.5 0H94.8L118.8 -65.9L34.2 -96.7Z" fill="{P}" stroke="{R}" stroke-width=".8"/><path d="M0 -2.7L34.2 -96.7" stroke="{G}" stroke-width="1.6"/><path d="M27 0A27 27 0 0 0 9.2 -25.4" class="dl"/><text x="26" y="-14">70°</text>'
            + dim_h(0, 118.8, 13, "11.8 cm") + dim_v(128, -96.7, 0, "9.6 cm"), "옆에서 본 모습. 왼쪽이 시계판이에요.", "옆에서 본 오독 시계. 깊이 11.8cm, 높이 9.6cm, 시계판은 책상과 70도"),
    ]),
    "cup": "\n".join([
        fig("-102 -126 204 154", ground(-65, 65) + f'<path d="M-40 -95V-34H40V-95Z" fill="{P}" stroke="{R}" stroke-width=".8"/><path d="M-40 -34V0H40V-34Z" fill="{G}"/><ellipse cy="-95" rx="40" ry="9.7" fill="{P}" stroke="{R}" stroke-width=".8"/><ellipse cy="-95" rx="30" ry="7.3" fill="#CFCBC0"/>' + logo(0, -50, 30)
            + dim_h(-40, 40, 13, "8 cm") + dim_h(-30, 30, -112, "", 2.5) + '<text x="0" y="-116" text-anchor="middle">안쪽 6 cm</text>', "앞에서 본 모습", "앞에서 본 오독 펜꽂이. 지름 8cm, 안쪽 지름 6cm"),
        fig("-102 -126 204 154", ground(-80, 65) + f'<path d="M-62.5 -85.4L15.1 -104.8L32.7 -34H-49.7Z" fill="{P}" stroke="{R}" stroke-width=".8"/><path d="M-49.7 -34H32.7L41.2 0H-41.2Z" fill="{G}"/><path d="M-41.2 0V-60" class="gd"/><path d="M-41.2 -46A46 46 0 0 0 -52.3 -44.6" class="dl"/><text x="-72" y="-52">14°</text>'
            + dim_h(-62.5, 41.2, 13, "10.3 cm") + dim_v(54, -104.8, 0, "10.4 cm"), "옆에서 본 모습. 왼쪽이 앉은 사람 쪽이에요.", "옆에서 본 오독 펜꽂이. 앞뒤 10.3cm, 높이 10.4cm, 앞으로 14도 기울어짐"),
    ]),
    "tray": "\n".join([
        fig("-152 -74 346 150", f'<rect x="-130" y="-48" width="260" height="96" rx="48" fill="{G}"/><rect x="-124" y="-42" width="248" height="84" rx="42" fill="#2D5144"/><circle cx="82" r="40" fill="{P}"/><circle cx="82" r="34.5" fill="#E9E5DB"/>' + logo(-42, 9, 30, True)
            + dim_h(-130, 130, 58, "26 cm") + dim_v(140, -48, 48, "9.6 cm") + dim_h(42, 122, -56, "", 2.5) + '<text x="82" y="-60" text-anchor="middle">8 cm</text>', "위에서 본 모습", "위에서 본 오독 트레이. 길이 26cm, 폭 9.6cm, 접시 지름 8cm"),
        fig("-152 -74 346 150", f'<g transform="translate(0 10)">' + ground(-145, 145) + f'<path d="M-130 0V-18.8L-128.8 -20H128.8L130 -18.8V0Z" fill="{G}"/><path d="M43 -20V-22L44 -23H120L121 -22V-20Z" fill="{P}" stroke="{R}" stroke-width=".5"/>' + dim_v(140, -20, 0, "2 cm") + dim_h(-124, 124, 13, "안쪽 24.8 cm") + '</g>', "옆에서 본 모습. 접시가 테두리보다 3mm 올라와요.", "옆에서 본 오독 트레이. 높이 2cm, 안쪽 길이 24.8cm"),
    ]),
    "stand": "\n".join([
        fig("-104 -134 212 162", ground(-80, 80) + f'<path d="M-46 -122H46V-16H-46Z" fill="#FFFFFF" stroke="{R}" stroke-width=".8"/><path d="M-32 -106H26M-32 -95H32M-32 -84H8" stroke="{G}" stroke-width="1.4"/><path d="M-42 -16A42 42 0 0 1 42 -16Z" fill="{S}"/><rect x="-60" y="-16" width="120" height="16" rx="1.5" fill="{G}"/>' + logo_mono(0, -27, 32, G)
            + dim_h(-60, 60, 13, "12 cm") + dim_v(70, -58, 0, "5.8 cm"), "앞에서 본 모습", "앞에서 본 오독 문장꽂이. 길이 12cm, 높이 5.8cm"),
        fig("-104 -134 212 162", ground(-60, 80) + f'<path d="M8 -4L50.7 -121.5" stroke="{R}" stroke-width="2"/><path d="M-22 0V-15L-21 -16H11L6.6 -4L9.4 -3.4L14.1 -16H21L22 -15V0Z" fill="{G}"/><rect x="-17" y="-58" width="16" height="42" rx="1" fill="{S}"/><path d="M13 -16H34" class="gd"/><path d="M31 -16A18 18 0 0 0 18.6 -33" class="dl"/><text x="34" y="-24">70°</text>'
            + dim_h(-22, 22, 13, "4.4 cm"), "옆에서 본 모습. 왼쪽이 앞이에요.", "옆에서 본 오독 문장꽂이. 폭 4.4cm, 홈은 70도로 기울어짐"),
    ]),
}


# ---------- 첫 드롭 상품 ----------
OAK, OAK_D, ALU = "#D9BE95", "#B8946A", "#C9C8C3"

CLIP = "\n".join([
    fig("-80 -34 160 74", f'<path d="M-55 -10H55A10 10 0 0 1 55 10H12.1A13 13 0 0 0 -12.1 10H-55A10 10 0 0 1 -55 -10Z" fill="{OAK}" stroke="{OAK_D}" stroke-width=".5"/>' + logo_mono(0, -5, 20, G)
        + dim_h(-65, 65, 18, "13 cm", 2) + dim_v(70, -10, 10, "", 2) + '<text x="70" y="-14" text-anchor="middle">2 cm</text>', "위에서 본 모습. 파인 쪽이 책 안으로 들어가요.", "위에서 본 원목 북클립. 길이 13cm, 폭 2cm"),
    fig("-80 -34 160 74", f'<g transform="translate(0 16) scale(2.6)"><path d="M-9 0H8.8A1.2 1.2 0 0 0 10 -1.2V-8.8A1.2 1.2 0 0 0 8.8 -10H-8.8A1.2 1.2 0 0 0 -10 -8.8V-5.8H3V-4.2H-10V-1.2A1.2 1.2 0 0 0 -8.8 0Z" fill="{OAK}" stroke="{OAK_D}" stroke-width=".25"/><path d="M-27 -5.4H2.6M-27 -5H2.6M-27 -4.6H2.6" stroke="#7F8C80" stroke-width=".16"/></g>'
        + dim_h(-26, 7.8, 22, "틈 깊이 1.3 cm", 2) + dim_v(34, -10, 16, "1 cm", 2), "옆에서 본 모습. 왼쪽 틈으로 종이가 들어가요.", "옆에서 본 원목 북클립. 두께 1cm, 종이 틈 깊이 1.3cm"),
])


def _scale(step, n, big):
    return "".join(f'<path d="M{4 + i * step} 0v{5.2 if i % big == 0 else 3.8 if i % (big // 2) == 0 else 2.6}" stroke="{G}" stroke-width=".3"/>' for i in range(n + 1))


_bar = f'<path fill-rule="evenodd" d="M0 0H158A10 10 0 0 1 158 20H0ZM159.7 10a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0Z" fill="{ALU}" stroke="#9C9B95" stroke-width=".3"/>'
MARK = "\n".join([
    fig("-8 -12 190 54", _bar + _scale(3, 50, 5) + "".join(f'<text x="{4 + i * 15}" y="11" text-anchor="middle" style="font-size:4.6px">{i * 10}</text>' for i in range(11)) + f'<rect x="59.5" y="-1" width="9" height="22" rx="1" fill="{S}"/>'
        + dim_h(0, 168, 27, "16.8 cm", 2) + dim_v(172, 0, 20, "", 2) + '<text x="172" y="-4" text-anchor="middle">2 cm</text>', "앞면. 고리를 읽은 만큼 옮겨요.", "진도 눈금 책갈피 앞면. 0부터 100까지 눈금과 세이지색 고리, 길이 16.8cm, 폭 2cm"),
    fig("-8 -12 190 54", _bar + _scale(1, 150, 10) + "".join(f'<text x="{4 + i * 10}" y="11" text-anchor="middle" style="font-size:4.6px">{i}</text>' for i in range(16)) + dim_h(4, 154, 27, "15 cm 자", 2), "뒷면. 1mm 간격 자예요.", "진도 눈금 책갈피 뒷면. 15cm 자"),
])
