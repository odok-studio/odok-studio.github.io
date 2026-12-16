"""수능 공부 페이지 빌드: 홈, 과목 5개, 스케줄러.

사용법: python3 tools/study.py
콘텐츠는 study_math.py, study_lang.py(국어·영어), study_inquiry.py(통합과학·통합사회)에서 고치세요.
일정은 assets/study-plan.js, 화면 동작은 assets/study.js, 모양은 assets/study.css에 있습니다.
"""
import json
import re
import sys
from pathlib import Path

sys.dont_write_bytecode = True
from study_inquiry import SCIENCE, SOCIETY  # noqa: E402
from study_lang import ENGLISH, KOREAN  # noqa: E402
from study_math import MATH  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
VER = "20261216a"  # study*.js·study.css를 고치면 바꾸세요

SUBJECTS = [
    dict(id="korean", name="국어", units=KOREAN, exam="45문항 · 80분",
         lede="화법과 언어, 독서와 작문, 문학을 모두가 같은 시험지로 봐요.",
         how=["평일에는 하루에 지문 2~3개를 꾸준히 읽어요. 몰아서 하면 감이 남지 않아요.", "문법은 단원을 끝낼 때마다 백지에 정리해요.", "틀린 문제는 답의 근거가 되는 문장에 밑줄을 치고 끝내요."]),
    dict(id="math", name="수학", units=MATH, exam="30문항 · 100분 · 단답형 9문항",
         lede="대수, 미적분Ⅰ, 확률과 통계. 평가원 예시문항은 11·11·8문항으로 나왔어요.",
         how=["풀기 전에 조건을 한 줄로 옮겨 적고, 첫 줄을 왜 그렇게 썼는지 설명해요.", "고난도 문제는 25분까지 고민한 뒤 해설을 막힌 줄까지만 봐요.", "공통수학1·2에서 막히면 그날 바로 복습해요. 간접 출제 범위예요."]),
    dict(id="english", name="영어", units=ENGLISH, exam="45문항 · 70분 · 듣기 17문항 포함",
         lede="절대평가예요. 원점수 90점 이상이면 1등급이에요.",
         how=["단어는 매일, 듣기는 일주일에 세 번이 기본이에요.", "빈칸·순서·삽입은 정답의 근거를 우리말로 적어요.", "시험에서는 쉬운 유형을 먼저 풀고 어려운 유형에 시간을 남겨요."]),
    dict(id="science", name="통합과학", units=SCIENCE, exam="25문항 · 40분",
         lede="물리·화학·생명과학·지구과학이 한 시험지에 나와요. 배점은 1.5점, 2점, 2.5점이에요.",
         how=["단원마다 핵심 낱말을 그림이나 표로 바꿔 정리해요.", "자료를 읽는 문제가 많아요. 축의 이름과 단위부터 확인해요.", "문항당 평균 96초예요. 계산 문제는 식을 세우는 속도를 길러요."]),
    dict(id="society", name="통합사회", units=SOCIETY, exam="25문항 · 40분",
         lede="지리·일반사회·윤리·역사의 관점이 섞여 나와요. 배점은 1.5점, 2점, 2.5점이에요.",
         how=["용어의 뜻과 예를 짝지어 외워요.", "사상가는 '무엇을 가장 중요하게 봤는지' 한 줄로 정리해요.", "표와 그래프는 비율인지 실제 수인지 먼저 확인해요."]),
]

PHASES = [
    dict(id="p0", name="진단", **{"from": "2026-12-21", "to": "2026-12-27"}, what="수학 시험 세 번으로 약점 단원을 찾아요.", goal="약점 단원 3개 확정"),
    dict(id="p1", name="개념 다지기", **{"from": "2026-12-28", "to": "2027-02-28"}, what="다섯 과목의 개념을 한 바퀴 돌아요. 수학은 확률과 통계부터 시작해요.", goal="수학 전범위 시험 90점"),
    dict(id="p2", name="기출 완성", **{"from": "2027-03-01", "to": "2027-06-06"}, what="수학은 평가원 기출 18회분을 두 번, 나머지 과목은 유형별로 풀어요.", goal="수학 기출 4점 90%를 힌트 없이 설명"),
    dict(id="p3", name="고난도 확장", **{"from": "2027-06-07", "to": "2027-08-29"}, what="어려운 문제와 EBS 교재를 풀고 일주일에 한 번 모의고사를 봐요.", goal="수학 모의고사 평균 94점"),
    dict(id="p4", name="실전", **{"from": "2027-08-30", "to": "2027-10-17"}, what="일주일에 두세 번 실제 시험 시간에 맞춰 풀어요.", goal="수학 모의고사 평균 96점"),
    dict(id="p5", name="마무리", **{"from": "2027-10-18", "to": "2027-11-17"}, what="새 문제를 줄이고 오답과 기출을 다시 봐요.", goal="실수로 잃는 점수 0점"),
]

NAV = [(s["id"] + ".html", s["name"]) for s in SUBJECTS] + [("planner.html", "스케줄러")]

KATEX = """<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/contrib/auto-render.min.js"></script>
"""


def page(name, title, desc, body, math=False):
    nav = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h == name else ""}>{n}</a>' for h, n in NAV)
    return f"""<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" rel="stylesheet">
<link rel="preload" href="assets/fonts/Paperlogy-8ExtraBold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/study.css?v={VER}">
{KATEX if math else ""}<link rel="icon" href="assets/logo/favicon.svg" type="image/svg+xml">
<link rel="icon" href="assets/logo/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="assets/logo/apple-touch-icon.png">
<meta name="theme-color" content="#F6F3EC">
<meta property="og:type" content="website">
<meta property="og:site_name" content="오독">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
</head>
<body>
<a class="skip" href="#main">본문으로 건너뛰기</a>
<header class="top"><div class="wrap">
<a class="logo" href="index.html" aria-label="오독 홈"><img src="assets/logo/odok-logo-compact.svg" alt="오독" width="742" height="220"></a>
<span class="top-day" data-dday-short></span>
<nav class="menu" aria-label="주 메뉴">{nav}</nav>
</div></header>
<main id="main">
{body}
</main>
<footer class="foot"><div class="wrap">
<p>시험 구성은 2025년에 나온 평가원 예시문항과 교육부 발표를 따랐어요. 자세한 출제 원칙은 2027년 3월에 나올 시행 기본계획에서 확인하세요.</p>
<p class="foot-links"><a href="https://www.suneung.re.kr/" rel="noopener">수능 누리집(기출문제)</a><a href="https://www.ebsi.co.kr/" rel="noopener">EBSi</a><a href="goods.html">오독 서재 소품</a></p>
</div></footer>
<script src="assets/study-data.js?v={VER}"></script>
<script src="assets/study-plan.js?v={VER}"></script>
<script src="assets/study.js?v={VER}"></script>
</body>
</html>
"""


def tex(s):
    """$...$ 안의 <, >, &는 HTML 태그로 읽히지 않게 바꿉니다."""
    return re.sub(r"\$[^$]+\$", lambda m: m[0].replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"), s)


def unit_html(subj, u):
    key = f"{subj}-{u['id']}"
    li = lambda xs: "".join(f"<li>{tex(x)}</li>" for x in xs)  # noqa: E731
    quiz = "".join(
        f'<li><p>{tex(q)}</p><details class="ans"><summary>답과 풀이 보기</summary><p class="ans-a"><b>답</b> {tex(a)}</p><p>{tex(ex)}</p>'
        f'<button type="button" class="btn btn-s" data-wrong-add data-subj="{subj}" data-unit="{u["id"]}" data-src="{u["title"]} 확인 문제 {i}">틀렸어요, 오답 노트에 넣기</button></details></li>'
        for i, (q, a, ex) in enumerate(u["quiz"], 1))
    return f"""<details class="unit" id="{key}">
<summary><span class="unit-t">{u['title']}</span><span class="unit-s">{u['sum']}</span><span class="lv-mark" data-lv-mark="{key}"></span></summary>
<div class="unit-body">
<h4>핵심</h4><ul class="pts">{li(u['points'])}</ul>
<h4>자주 틀리는 곳</h4><ul class="pts traps">{li(u['traps'])}</ul>
<h4>확인 문제</h4><ol class="quiz">{quiz}</ol>
<div class="lv" role="group" aria-label="{u['title']} 자신감" data-lv="{key}"><span>이 단원, 지금 어때요?</span><button type="button" data-v="1">아직</button><button type="button" data-v="2">보통</button><button type="button" data-v="3">자신 있음</button></div>
</div>
</details>"""


def subject_html(s):
    groups = []
    for u in s["units"]:
        if not groups or groups[-1][0] != u["group"]:
            groups.append((u["group"], []))
        groups[-1][1].append(unit_html(s["id"], u))
    body = "\n".join(f'<section class="grp"><h2>{g}</h2>\n' + "\n".join(us) + "</section>" for g, us in groups)
    how = "".join(f"<li>{h}</li>" for h in s["how"])
    return f"""<div class="wrap">
<div class="subj-head s-{s['id']}">
<h1>{s['name']}</h1>
<p class="exam">{s['exam']}</p>
<p class="lede">{s['lede']}</p>
</div>
<div class="subj-grid">
<aside class="side">
<section class="next" data-subject-next="{s['id']}"></section>
<section><h2 class="h-s">공부하는 법</h2><ul class="pts">{how}</ul></section>
</aside>
<div class="units">
{body}
</div>
</div>
</div>"""


def span(p):
    f = lambda d: f"{int(d[5:7])}월 {int(d[8:])}일"  # noqa: E731
    return f"{f(p['from'])}~{f(p['to'])}"


def home_html():
    rows = "".join(
        f'<li class="s-{s["id"]}"><a href="{s["id"]}.html"><span class="row-n">{s["name"]}</span><span class="row-d">{s["exam"]}</span><span class="row-p" data-progress="{s["id"]}">단원 {len(s["units"])}개</span></a></li>'
        for s in SUBJECTS)
    ph = "".join(
        f'<li data-phase="{p["id"]}"><div class="ph-h"><h3>{p["name"]}</h3><span>{span(p)}</span></div><p>{p["what"]}</p><div class="suns" data-suns="{p["id"]}"></div><p class="goal">목표: {p["goal"]}</p></li>'
        for p in PHASES)
    return f"""<div class="wrap">
<section class="hero">
<div class="hero-day">
<h1><span data-dday-label>2028학년도 수능까지</span><strong data-dday>2027.11.18</strong></h1>
<p class="lede" data-phase-now>대수부터 통합사회까지, 1년 계획을 하루 할 일로 나눠 뒀어요.</p>
</div>
<section class="today" aria-labelledby="today-h">
<div class="today-h"><h2 id="today-h" data-today-title>오늘 할 일</h2><a class="link" href="planner.html">스케줄러 열기</a></div>
<div data-home-tasks><p class="empty">스케줄러에서 오늘 할 일을 볼 수 있어요.</p></div>
</section>
</section>

<section class="sec"><h2>과목</h2><ol class="rows">{rows}</ol></section>

<section class="sec"><h2>수능까지 여섯 단계</h2><p class="note">동그라미 하나가 일주일이에요. 할 일을 끝낼수록 해가 차올라요.</p><ol class="phases">{ph}</ol></section>
</div>"""


PLANNER = """<div class="wrap planner" data-planner>
<h1 class="sr">스케줄러</h1>
<nav class="tabs" aria-label="스케줄러 보기"><a href="#today">하루</a><a href="#week">한 주</a><a href="#all">전체</a><a href="#wrong">오답</a><a href="#set">설정</a></nav>
<div data-view><noscript><p>스케줄러를 쓰려면 브라우저에서 자바스크립트를 켜 주세요.</p></noscript></div>
<p class="live sr" role="status" aria-live="polite"></p>
</div>"""


def build():
    out = {
        "index.html": page("index.html", "오독 | 2028학년도 수능 공부", "국어, 수학, 영어, 통합과학, 통합사회 핵심 정리와 하루 할 일을 알려 주는 수능 스케줄러.", home_html()),
        "planner.html": page("planner.html", "스케줄러 | 오독", "2027년 11월 18일 수능까지 하루 할 일, 오답 복습, 단계별 목표를 관리해요.", PLANNER),
    }
    for s in SUBJECTS:
        html = subject_html(s)
        out[s["id"] + ".html"] = page(s["id"] + ".html", f'{s["name"]} | 오독 수능 공부', f'2028학년도 수능 {s["name"]} 단원별 핵심 정리와 확인 문제.', html, math="$" in html)
    for name, html in out.items():
        (ROOT / name).write_text(html, encoding="utf-8")
        print("built", name)
    data = dict(subjects=[dict(id=s["id"], name=s["name"]) for s in SUBJECTS], phases=PHASES,
                units={s["id"]: [dict(id=u["id"], title=u["title"]) for u in s["units"]] for s in SUBJECTS})
    (ROOT / "assets/study-data.js").write_text("/* tools/study.py가 만드는 파일입니다. 직접 고치지 마세요. */\nwindow.STUDY=" + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
    print("built assets/study-data.js")


if __name__ == "__main__":
    build()
