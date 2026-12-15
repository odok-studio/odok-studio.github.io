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
    size = {"240": 10, "346": 12}.get(box.split()[2], 8)  # 넓은 그림은 휴대폰에서도 읽히게 글자를 키움
    return f'<figure class="draw"><svg viewBox="{box}" style="--fs:{size}px" role="img" aria-label="{label}">{body}</svg><figcaption>{cap}</figcaption></figure>'


_ticks = "".join(
    f'<path d="M0 {-38}V{-33.5 if i % 3 else -30}" transform="rotate({i * 30})" stroke="{G}" stroke-width="{2 if i % 3 else 2.6}"/>'
    for i in range(12))

DRAWINGS = {
    "weight": "\n".join([
        fig("-100 -62 240 96", ground(-96, 110) + f'<path d="M-85 0H34L43.3 -25.5H-85Z" fill="{G}"/><path d="M34 0H72L81.3 -25.5H43.3Z" fill="{P}" stroke="{R}" stroke-width=".7"/>' + logo(-46, -12, 32, True)
            + dim_h(-85, 81.3, 13, "16.6 cm") + dim_v(96, -25.5, 0, "2.6 cm"), "앞에서 본 모습", "앞에서 본 오독 문진. 길이 16.6cm, 높이 2.6cm"),
        fig("-120 -62 240 96", ground(-40, 40) + f'<path d="M-23 0A23.2 23.2 0 0 1 -5 -25.5A6 6 0 0 0 5 -25.5A23.2 23.2 0 0 1 23 0Z" fill="{G}"/><path d="M3.8 -28.2L0 -30.4L-3.8 -28.2V-23.9L0 -22.9L3.8 -23.9Z" fill="#E6D9C3" stroke="{R}" stroke-width=".5"/>'
            + dim_h(-23, 23, 13, "4.6 cm"), "끝에서 본 모습. 홈에 연필을 올렸어요.", "끝에서 본 오독 문진. 폭 4.6cm"),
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
