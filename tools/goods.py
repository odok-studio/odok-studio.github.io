"""첫 드롭 상품 상세 페이지 내용. 고친 뒤 python3 tools/build.py 를 실행하세요.

이름·가격·한 줄 설명은 assets/products.js에서 가져옵니다. 여기에는 사진과 긴 설명만 둡니다.
"""
import re
from pathlib import Path

from desk import picture
from drawings import CLIP, MARK

ROOT = Path(__file__).resolve().parent.parent
CAT = {"read": "독서 도구", "note": "기록", "set": "선물 세트"}
NOTE = "제품 사진을 찍기 전에 그려 본 3D 이미지예요. 실제 제품은 크기와 색, 질감이 조금 다를 수 있어요."


def read_products():
    """assets/products.js에서 상품의 분류, 이름, 가격, 설명을 읽음"""
    js = (ROOT / "assets/products.js").read_text(encoding="utf-8")
    js = js[js.index("window.ODOK_PRODUCTS"):js.index("];", js.index("window.ODOK_PRODUCTS"))]
    out = {}
    for m in re.finditer(r"id: '([\w-]+)', cat: '(\w+)', name: '([^']+)', price: (\d+).*?desc: '([^']+)'", js, re.S):
        out[m[1]] = dict(cat=m[2], name=m[3], price=int(m[4]), desc=m[5])
    return out


def sheet(name, cap, w, h):
    """인쇄물 앞뒤를 그대로 보여 주는 그림"""
    return f'<figure class="draw sheet"><img src="assets/goods/{name}.png" alt="{cap}" width="{w}" height="{h}" loading="lazy"><figcaption>{cap}</figcaption></figure>'


GOODS = {
    "book-clip": dict(
        key="clip",
        lead="펼친 책 위쪽에 끼우면 왼쪽과 오른쪽 페이지를 함께 잡아 줘요. 책을 누르고 있던 손을 떼도 읽던 자리가 그대로예요.",
        facts=[("크기", "13 × 2 × 1 cm"), ("무게", "약 15 g"), ("소재", "오크 원목")],
        shots=[("clip-close", "책에 끼운 모습"), ("clip-slot", "종이가 들어가는 틈"), ("clip-travel", "책 위에 올린 모습")],
        scene=("clip-use", "펼친 책 위쪽에 끼운 원목 북클립과 펜꽂이", "두 손이 필요한 순간에",
               "필사를 하거나 간식을 먹거나, 요리책을 보며 반죽을 할 때가 있어요. 그때마다 책 귀퉁이에 휴대폰을 올려 두지 않아도 돼요."),
        details=[("clip-close", "양쪽을 잇는 막대 하나", "책이 덮이는 건 왼쪽과 오른쪽 종이가 서로 가까워지기 때문이에요. 북클립은 양쪽 종이를 한 막대에 끼워 벌어진 채로 붙들어요. 가운데는 둥글게 파서 책등 쪽이 솟아도 걸리지 않아요."),
                 ("clip-slot", "1.6mm 틈", "스프링이나 자석 없이 틈에 종이를 끼우는 방식이에요. 한쪽에 열 장 안팎을 모아 끼우면 알맞게 물려요. 헐거우면 몇 장 더, 빡빡하면 몇 장 덜 끼우면 돼요."),
                 ("clip-travel", "책과 함께 다니는 크기", "두께 1cm, 무게 15g이라 책과 같이 가방에 넣기 좋아요. 끝을 둥글게 깎아 종이가 긁히지 않아요.")],
        uses=[("양쪽에서 열 장씩", "읽을 쪽을 펴고, 위쪽 가장자리에서 양쪽 종이를 열 장쯤씩 모아요."), ("틈에 밀어 넣기", "둥글게 파인 쪽이 아래로 오게 잡고 위에서 아래로 끼워요. 글자 위 여백 1.3cm만 가려요."), ("넘길 때는 한쪽만", "한쪽을 살짝 빼서 넘기고 다시 끼워요. 열 장쯤 읽은 뒤 새로 잡아 주세요.")],
        draws=CLIP,
        spec=[("크기", "길이 13 × 폭 2 × 두께 1 cm"), ("무게", "약 15 g"), ("소재", "밝은 오크 원목. 나뭇결은 하나하나 달라요."), ("종이 틈", "너비 1.6 mm, 깊이 1.3 cm. 보통 두께의 책 종이 열 장 안팎"), ("구성", "북클립 1개")],
        care=["물에 담그지 말고 마른 천으로 닦아 주세요.", "틈에 억지로 많이 끼우면 나무가 갈라질 수 있어요. 부드럽게 들어가는 만큼만 끼워 주세요.", "얇고 오래된 종이는 찢어지기 쉬우니 여러 장을 모아 끼워 주세요."],
        faq=[("어떤 책에 잘 맞나요?", "시집부터 두꺼운 소설까지, 위쪽 여백이 1.5cm 넘는 책이면 잘 맞아요. 손바닥만 한 문고본은 글자를 조금 가릴 수 있어요."),
             ("책의 첫 장이나 끝 장에서도 쓸 수 있나요?", "한쪽 종이가 몇 장 안 되는 자리에서는 덜 물려요. 표지 안쪽 종이까지 함께 끼우면 한결 나아요."),
             ("전자책이나 악보에도 쓸 수 있나요?", "악보집처럼 낱장이 얇은 책에는 쓸 수 있어요. 태블릿이나 전자책 단말기용은 아니에요.")],
        pair=["progress-mark", "memo-pad", "reading-kit"]),
    "progress-mark": dict(
        key="mark",
        lead="얼마나 읽었는지 눈금에 고리를 맞춰 두는 책갈피예요. 뒤집으면 밑줄 그을 때 쓰는 15cm 자가 돼요.",
        facts=[("크기", "16.8 × 2 × 0.08 cm"), ("무게", "약 8 g"), ("소재", "무광 알루미늄, 실리콘 고리")],
        shots=[("mark-ring", "눈금과 고리"), ("mark-back", "뒷면의 자"), ("mark-in", "책에 꽂은 모습")],
        scene=("mark-use", "책에 꽂아 둔 진도 눈금 책갈피와 시계, 펜꽂이", "어제보다 조금 더 온 자리",
               "두꺼운 책은 읽어도 읽어도 제자리 같아요. 덮기 전에 고리를 한 칸 옮겨 두면, 다음에 펼 때 얼마나 왔는지 먼저 보여요."),
        details=[("mark-ring", "0에서 100까지", "앞면에는 0부터 100까지 눈금이 있어요. 300쪽 책을 120쪽까지 읽었다면 40이에요. 세이지색 고리를 거기에 맞춰 두면 돼요. 고리는 얇은 실리콘이라 종이에 자국이 남지 않아요."),
                 ("mark-back", "뒤집으면 15cm 자", "밑줄을 긋거나 줄을 맞춰 읽을 때 써요. 자를 따로 찾지 않아도 책 안에 늘 들어 있어요. 1mm 간격 눈금이라 종이를 자를 때도 쓸 만해요."),
                 ("mark-in", "둥근 머리만 쏙", "책에 꽂으면 둥근 머리만 위로 나와요. 어디를 읽던 중인지 바로 찾고, 손끝으로 집어 빼기 쉬워요. 구멍에는 끈이나 리본을 묶을 수 있어요.")],
        uses=[("읽던 쪽에 꽂기", "둥근 머리가 책 위로 나오게 꽂아요."), ("고리 옮기기", "덮기 전에 읽은 만큼 고리를 옮겨요. 쪽수를 전체 쪽수로 나누면 정확하고, 어림으로 맞춰도 충분해요."), ("멈춘 줄에 맞추기", "진도 대신 읽다 멈춘 줄에 고리를 맞춰 두는 방법도 있어요.")],
        draws=MARK,
        spec=[("크기", "길이 16.8 × 폭 2 × 두께 0.08 cm"), ("무게", "약 8 g"), ("소재", "무광 알루미늄에 딥 그린 인쇄, 고리는 세이지색 실리콘"), ("눈금", "앞면 0~100, 뒷면 15 cm 자(1 mm 간격)"), ("구성", "책갈피 1개, 고리 1개")],
        care=["부드러운 마른 천으로 닦아 주세요.", "얇은 금속이라 세게 구부리면 휜 자국이 남아요. 책 밖으로 길게 빼 둔 채 가방에 넣지 마세요.", "고리가 헐거워지면 물에 씻어 말린 뒤 다시 끼우면 덜 미끄러워요."],
        faq=[("책장이 상하지 않나요?", "두께가 1mm가 안 되고 모서리를 다듬을 거예요. 고리가 있는 부분도 2mm를 넘지 않아요."),
             ("작은 책에도 맞나요?", "길이가 16.8cm라 문고본(약 17~18cm)부터 편하게 쓸 수 있어요. 그보다 작은 책에서는 위로 조금 더 나와요."),
             ("고리만 따로 살 수 있나요?", "아직은 따로 팔지 않아요. 필요하면 메일로 알려 주세요.")],
        pair=["book-clip", "book-tracker", "memo-pad"]),
    "book-tracker": dict(
        key="tracker",
        lead="책 한 권에 한 장씩 꽂아 두는 기록지예요. 책갈피로 쓰다가, 다 읽으면 그 책의 기록이 돼요. 열 장이 한 묶음이에요.",
        facts=[("크기", "5.5 × 18 cm"), ("수량", "10장 (같은 디자인)"), ("종이", "도톰한 무광지, 앞뒤 인쇄")],
        shots=[("tracker-close", "20분 동그라미"), ("tracker-back", "뒷면의 기록 표"), ("tracker-in", "책에 꽂은 모습")],
        scene=("tracker-use", "펼친 책 옆에 놓인 북트래커 책갈피와 연필", "앱을 켜지 않아도 되는 기록",
               "독서 기록을 남기려고 휴대폰을 들면 다른 화면부터 보게 돼요. 책에 꽂힌 종이에 적으면 책을 덮기 전에 끝나요."),
        details=[("tracker-close", "20분에 동그라미 하나", "앞면에 동그라미 쉰 개가 있어요. 20분 읽을 때마다 하나씩 칠해요. 몇 쪽을 읽었는지보다 책상에 앉은 시간을 세는 표예요. 쉰 칸을 채우면 16시간 40분이에요."),
                 ("tracker-back", "날짜, 쪽, 한 줄", "뒷면은 열여섯 줄짜리 표예요. 날짜와 쪽수, 짧은 한 줄만 적을 수 있게 칸을 나눴어요. 길게 쓸 자리가 없어서 오히려 매일 적기 쉬워요."),
                 ("tracker-in", "책 크기에 맞춘 길이", "보통 단행본(A5)에 꽂으면 안에 쏙 들어가고, 손가락 두 개 너비라 글을 가리지 않아요. 코팅하지 않은 종이라 연필과 볼펜이 잘 써져요.")],
        uses=[("첫 장을 펼 때", "책 이름과 시작한 날을 적어 책에 꽂아요."), ("덮기 전에", "20분마다 동그라미 하나를 칠하고, 마음에 남은 것이 있으면 뒷면에 한 줄 적어요."), ("다 읽으면", "다 읽은 날을 적고 책 사이에 그대로 꽂아 두거나, 문장꽂이에 세워 둬요.")],
        draws="\n".join([sheet("tracker-front", "앞면 5.5 × 18 cm", 550, 1800), sheet("tracker-back-art", "뒷면", 550, 1800)]),
        spec=[("크기", "5.5 × 18 cm"), ("수량", "10장 한 묶음. 모두 같은 디자인이에요."), ("종이", "도톰한 무광지(300 g), 앞뒤 한 가지 색 인쇄"), ("적는 칸", "앞면 책 정보와 20분 동그라미 50개, 뒷면 16줄 표")],
        care=["물에 젖으면 휠 수 있어요. 컵 옆에 둘 때는 책 안에 꽂아 주세요.", "젤펜은 마르는 데 몇 초 걸려요. 바로 덮으면 맞은편 쪽에 묻을 수 있어요."],
        faq=[("열 장이면 얼마나 쓰나요?", "책 열 권을 읽을 수 있어요. 한 달에 한 권이면 열 달쯤이에요."),
             ("동그라미 쉰 개를 다 못 채우면요?", "괜찮아요. 얇은 책은 스무 개쯤에서 끝나기도 해요. 남은 칸은 그대로 두면 돼요."),
             ("만년필로 써도 되나요?", "가는 촉은 잘 써지고, 굵은 촉은 조금 번질 수 있어요. 연필과 볼펜이 가장 편해요.")],
        pair=["memo-pad", "progress-mark", "reading-kit"]),
    "memo-pad": dict(
        key="memo",
        lead="하루 한 장, 날짜와 책 이름과 한 줄만 적는 메모지예요. 적은 종이는 책에 꽂거나 책상에 세워 둬요.",
        facts=[("크기", "9 × 13 cm"), ("수량", "100장"), ("종이", "코팅하지 않은 흰 종이")],
        shots=[("memo-close", "적은 모습"), ("memo-stand", "문장꽂이에 세운 모습"), ("memo-use", "책상 위에 둔 모습")],
        scene=("memo-use", "문장꽂이에 세운 메모와 떡메모지, 책", "오늘의 한 줄은 오늘 적기",
               "나중에 정리하려고 접어 둔 귀퉁이는 대개 그대로 남아요. 덮기 전에 한 줄만 옮겨 적으면, 그걸로 충분한 날이 많아요."),
        details=[("memo-close", "위에는 정보, 가운데는 문장", "날짜와 쪽, 책 이름을 적는 칸을 맨 위에 모으고 그 아래에 넉넉한 줄 네 개를 두었어요. 줄 사이가 1.1cm라 크게 써도 편해요."),
                 ("memo-stand", "세워도 글이 가려지지 않게", "적는 자리를 모두 위쪽에 두고 아래 5cm는 비웠어요. 오독 문장꽂이에 꽂으면 빈 자리만 반원 뒤로 들어가요. 종이에 그려진 반원이 그 자리 표시예요."),
                 ("memo-main", "한 장씩 깔끔하게", "위쪽에만 풀을 발라 한 장씩 뜯어 써요. 100장이라 하루 한 장이면 석 달 넘게 쓸 수 있어요.")],
        uses=[("덮기 전에 한 장", "날짜, 쪽, 책 이름을 적고 오늘 남기고 싶은 문장을 옮겨요."), ("뜯어서 세우기", "문장꽂이에 꽂아 며칠 동안 다시 봐요."), ("책으로 돌려보내기", "새 문장을 적으면 앞 장은 그 책 사이에 꽂아 둬요.")],
        draws="\n".join([sheet("memo-front", "빈 종이 9 × 13 cm", 900, 1300), sheet("memo-written", "적은 모습", 900, 1300)]),
        spec=[("크기", "9 × 13 cm, 두께 약 1 cm"), ("수량", "100장 한 권"), ("종이", "코팅하지 않은 흰 종이(80 g), 한 가지 색 인쇄"), ("묶음", "위쪽 풀 제본. 뒤에 접착은 없어요.")],
        care=["햇빛이 바로 드는 곳에 오래 두면 종이가 누레질 수 있어요.", "풀칠한 쪽을 세게 꺾으면 여러 장이 한꺼번에 떨어질 수 있어요."],
        faq=[("벽이나 모니터에 붙나요?", "접착이 없는 메모지예요. 붙이고 싶다면 문장 스티커팩의 동그라미로 위쪽을 살짝 고정해 주세요."),
             ("엽서 크기인가요?", "흔히 쓰는 엽서(10 × 15cm)보다 조금 작아요. 작은 액자나 사진첩에도 들어가는 크기예요."),
             ("뒷면에도 쓸 수 있나요?", "뒷면은 비어 있어요. 볼펜이나 연필로 이어 써도 돼요.")],
        pair=["book-tracker", "sticker-pack", "reading-kit"]),
    "sticker-pack": dict(
        key="sticker",
        lead="예쁘기만 한 스티커보다 책 읽을 때 손이 가는 것만 모았어요. 다시 찾을 곳을 표시하고, 떼어도 자국이 덜 남아요.",
        facts=[("크기", "한 장 9 × 13 cm"), ("수량", "3장, 모두 120개"), ("종류", "문장 라벨, 옆 표시, 동그라미")],
        shots=[("sticker-close", "문장 라벨"), ("sticker-tabs", "책 옆에 붙인 표시"), ("sticker-dots", "줄 옆 동그라미")],
        scene=("sticker-use", "옆 표시를 붙인 책과 스티커 두 장", "다시 펼 이유를 남겨 두기",
               "좋았던 문장은 어디였는지가 늘 문제예요. 붙여 두면 한 달 뒤에도 그 쪽이 바로 펴져요."),
        details=[("sticker-tabs", "옆으로 나오는 표시 20개", "흰 쪽을 종이에 붙이고 색이 있는 쪽이 책 밖으로 나오게 해요. 좋은 문장, 모르는 낱말, 다시 볼 곳, 질문. 색마다 뜻이 정해져 있어 나중에 헷갈리지 않아요. 흰 쪽에는 짧게 적을 수 있어요."),
                 ("sticker-dots", "줄 옆에 붙이는 동그라미 88개", "밑줄을 긋기 아까운 책에는 동그라미를 줄 끝에 붙여요. 지름 8.6mm라 여백에 쏙 들어가요. 메모지를 벽에 살짝 고정할 때도 써요."),
                 ("sticker-close", "책에 붙이는 문장 12개", "‘빌려주지 않을 책’, ‘두 번 읽은 책’, ‘다음에 읽을 책’처럼 책장을 정리할 때 쓰는 문장이에요. 책 안쪽이나 노트 표지에 붙여요.")],
        uses=[("읽는 동안", "마음이 가는 줄 옆에 동그라미를 붙여요."), ("덮을 때", "꼭 다시 볼 쪽에만 옆 표시를 붙여요. 한 권에 다섯 개쯤이 찾기 좋아요."), ("꽂을 때", "문장 라벨을 책 안쪽에 붙이고 책장에 꽂아요.")],
        draws="\n".join([sheet("sticker-a", "문장 라벨 12개", 900, 1300), sheet("sticker-b", "옆 표시 20개", 900, 1300), sheet("sticker-c", "동그라미 88개", 900, 1300)]),
        spec=[("크기", "한 장 9 × 13 cm"), ("수량", "3장 한 묶음, 모두 120개"), ("종이", "떼어 낼 수 있는 리무버블 종이 스티커"), ("하나 크기", "문장 라벨 3.8 × 1.5 cm, 옆 표시 3.8 × 0.9 cm, 동그라미 0.86 cm")],
        care=["오래된 책이나 얇은 종이에는 눈에 띄지 않는 곳에 먼저 붙였다 떼어 보세요.", "오래 붙여 두거나 뜨거운 곳에 두면 자국이 남을 수 있어요.", "빌린 책에는 붙이지 않는 편이 좋아요."],
        faq=[("정말 자국 없이 떨어지나요?", "보통 책 종이에서는 깨끗이 떨어지는 접착제를 쓸 거예요. 종이 종류와 붙여 둔 기간에 따라 다를 수 있어서, 아끼는 책은 먼저 시험해 주세요."),
             ("물에 젖어도 되나요?", "종이 스티커라 물에는 약해요. 텀블러보다는 책과 노트에 붙여 주세요."),
             ("옆 표시에 글을 쓸 수 있나요?", "흰 부분에 볼펜이나 연필로 쓸 수 있어요. 쪽수나 낱말 하나 정도가 알맞아요.")],
        pair=["book-tracker", "memo-pad", "reading-kit"]),
    "reading-kit": dict(
        key="kit",
        lead="독서 기록을 시작할 때 필요한 네 가지를 한 상자에 담았어요. 책 한 권만 있으면 오늘부터 쓸 수 있어요.",
        facts=[("구성", "네 가지, 선물 상자"), ("상자", "20.5 × 19.5 × 2.8 cm"), ("가격", "따로 사면 23,500원")],
        shots=[("kit-items", "구성품 네 가지"), ("kit-lid", "상자를 연 모습"), ("kit-closed", "닫은 모습")],
        scene=("kit-use", "세이지색 선물 상자와 북트래커, 떡메모지, 북클립", "책 선물이 망설여질 때",
               "좋아하는 책은 이미 갖고 있을 수 있고, 취향도 다를 수 있어요. 무슨 책을 읽든 쓸 수 있는 물건이라 고르기 쉬워요."),
        details=[("kit-items", "네 가지가 하는 일이 달라요", "북클립으로 펼쳐 두고, 북트래커로 시간을 세고, 떡메모지에 한 줄 적고, 스티커로 표시해요. 겹치는 것 없이 읽는 순서대로 골랐어요."),
                 ("kit-lid", "열면 바로 보이는 자리", "물건마다 자리를 나눠 담았어요. 다 쓴 뒤에는 편지나 사진, 영수증을 넣는 납작한 상자로 쓸 수 있어요."),
                 ("kit-closed", "그대로 건네는 상자", "세이지색 뚜껑에 종이 띠를 둘렀어요. 포장지를 따로 사지 않아도 돼요. 띠에 이름이나 짧은 인사를 적을 수 있어요.")],
        uses=[("읽을 쪽을 편다", "북클립을 끼워 두 손을 비워요."), ("20분마다 칠한다", "북트래커의 동그라미를 하나씩 칠해요."), ("한 줄 남긴다", "떡메모지에 적고, 다시 볼 쪽에는 스티커를 붙여요.")],
        draws=f'<figure class="draw sheet wide">{picture("kit-main.jpg", "키트 상자를 연 모습", folder="goods")}<figcaption>상자 안쪽. 떡메모지 옆에 스티커 세 장이 함께 들어 있어요.</figcaption></figure>',
        spec=[("원목 북클립", "1개 (9,000원)"), ("북트래커 책갈피", "10장 (4,500원)"), ("한 줄 감상 떡메모지", "100장 (5,000원)"), ("문장 스티커팩", "3장 (5,000원)"), ("상자", "20.5 × 19.5 × 2.8 cm, 종이 띠 포함")],
        care=["상자는 종이라 물에 약해요.", "구성품 관리법은 각 상품 페이지에 적어 두었어요."],
        faq=[("구성을 바꿀 수 있나요?", "지금은 정해진 구성으로만 준비해요. 다른 조합이 필요하면 낱개로 골라 담아 주세요."),
             ("메시지 카드를 넣을 수 있나요?", "카드는 따로 없어요. 종이 띠나 떡메모지 첫 장에 적어 주셔도 좋아요."),
             ("받는 사람에게 바로 보낼 수 있나요?", "주문할 때 받는 분 주소를 적을 수 있게 준비하고 있어요.")],
        pair=["book-clip", "progress-mark", "memo-pad"]),
}


def body(pid, p):
    d, key, name = GOODS[pid], GOODS[pid]["key"], p["name"]
    img = lambda n, alt, w=1200, h=900: picture(n + ".jpg", alt, w, h, folder="goods")
    main = f"{key}-main"
    thumbs = (f'<button type="button" class="shot" data-shot-main data-img="assets/goods/{main}.jpg" data-alt="{name}" aria-label="대표 사진" aria-pressed="true"><img src="assets/goods/{main}.jpg" alt="" width="1200" height="900"></button>\n'
              + "\n".join(f'<button type="button" class="shot" data-img="assets/goods/{n}.jpg" data-alt="{name}, {label}" aria-label="{label}" aria-pressed="false"><img src="assets/goods/{n}.jpg" alt="" width="1200" height="900"></button>' for n, label in d["shots"]))
    dl = lambda rows: "\n".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in rows)
    simg, salt, stitle, stext = d["scene"]
    details = "\n".join(f'<div class="story"><figure class="photo">{img(n, name + ": " + t)}</figure><div class="story-copy"><h3>{t}</h3><p>{x}</p></div></div>' for n, t, x in d["details"])
    uses = "\n".join(f'<li><span class="n" aria-hidden="true">{i}</span><b>{t}</b><span>{x}</span></li>' for i, (t, x) in enumerate(d["uses"], 1))
    care = "\n".join(f"<li>{c}</li>" for c in d["care"])
    faq = "\n".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in d["faq"])
    size = "상자에 든 것" if pid == "reading-kit" else "크기와 구성"
    won = f'{p["price"]:,}원'
    return f"""
<div class="wrap">
<nav class="crumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>/</span><a href="shop.html?cat={p['cat']}">{CAT[p['cat']]}</a><span>/</span><span>{name}</span></nav>
<div class="detail" data-colors data-buy="{pid}">
<figure class="photo detail-photo"><img data-color-img src="assets/goods/{main}.jpg" alt="{name}" width="1200" height="900">
<div class="shots" role="group" aria-label="사진 고르기">
{thumbs}
</div>
<figcaption>{NOTE}</figcaption></figure>
<div class="detail-info">
<p class="card-meta"><span>{CAT[p['cat']]}</span></p>
<h1>{name}</h1>
<p class="desc">{p['desc']}</p>
<span class="price">{won}</span>
<p class="lead">{d['lead']}</p>
<dl class="facts">
{dl(d['facts'])}
</dl>
<div class="buy-row" data-buy-row><div class="qty" role="group" aria-label="수량"><button type="button" data-q="-1" aria-label="수량 빼기" disabled>−</button><output data-qty aria-live="polite">1</output><button type="button" data-q="1" aria-label="수량 더하기">+</button></div><button type="button" class="btn btn-dark" data-add-detail>장바구니 담기</button><button type="button" class="btn btn-line" data-buy-now>바로 구매</button></div>
<span class="line-total" data-line-total>합계 {won}</span>
<p class="ship-note" data-ship-text></p>
</div>
</div>
<nav class="page-toc" aria-label="이 페이지 차례"><a href="#details">디테일</a><a href="#use">쓰는 법</a><a href="#size">{size}</a><a href="#care">관리</a><a href="#faq">자주 묻는 질문</a></nav>

<section class="section scene">
<figure class="photo">{img(simg, salt, 1600, 800)}</figure>
<div class="scene-copy"><h2>{stitle}</h2><p>{stext}</p></div>
</section>

<section class="section" id="details">
<div class="section-head"><h2>가까이 보면</h2></div>
<div class="stories">
{details}
</div>
</section>

<section class="section" id="use">
<div class="section-head"><h2>이렇게 써요</h2></div>
<ol class="steps">
{uses}
</ol>
</section>

<section class="section" id="size">
<div class="section-head"><h2>{size}</h2></div>
<div class="draws draws-{d['draws'].count('<figure')}">
{d['draws']}
</div>
<dl class="info-list info-after">
{dl(d['spec'])}
</dl>
</section>

<section class="section" id="care">
<div class="section-head"><h2>오래 쓰려면</h2></div>
<ul class="care">
{care}
</ul>
</section>

<section class="section" id="faq">
<div class="section-head"><h2>자주 묻는 질문</h2></div>
<div class="faq">
{faq}
</div>
</section>

<section class="section">
<div class="section-head"><h2>같이 쓰면 좋아요</h2><a class="text-link" href="shop.html">전체 상품</a></div>
<div class="grid" data-products="{','.join(d['pair'])}"></div>
</section>
</div>
"""
