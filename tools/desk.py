"""서재 소품 정보: 이름·설명·크기를 바꾸려면 여기만 고친 뒤 python3 tools/build.py 를 실행하세요.

홈, 서재 소품 목록, 상품별 상세 페이지에 모두 반영됩니다.
가격이 정해지기 전이라 가격은 넣지 않았습니다.

상세 페이지 순서: 사진과 색 고르기(colors, shots) → 쓰는 장면(scene) → 디테일(details) → 쓰는 법(uses)
→ 색(tones) → 크기(drawing, spec) → 만드는 과정(MAKING) → 관리(care) → 자주 묻는 질문(faq) → 같이 두면 좋은 물건(pair)
"""
from drawings import DRAWINGS

DESK = [
    dict(page="bookend.html", name="로고 북엔드", img="bookend.jpg", size=(1200, 900),
         desc="o, d, o, k 글자 하나하나가 책을 받치는 북엔드"),
    dict(page="weight.html", name="오독 문진", img="weight-green.jpg", size=(1200, 900),
         desc="펼친 책의 곡선을 따라 휜 막대 문진",
         lead="펼친 책은 가운데가 꺼지고 양옆이 솟아 있어요. 오독 문진은 그 곡선을 따라 살짝 휘어 있어서, 가로로 올려 두면 양쪽 페이지를 고르게 눌러 줘요.",
         facts=[("크기", "22 × 2.4 × 2.1 cm"), ("무게", "약 180 g 예상"), ("소재", "제스모나이트, 스테인리스 심")],
         colors=[("딥 그린 + 종이색 끝", "#234235", "#F6F3EC", "weight-green.jpg"), ("세이지 + 딥 그린 끝", "#8DA37F", "#234235", "weight-sage.jpg")],
         shots=[("weight-curve.jpg", "책을 따라 휜 곡선"), ("weight-inside.jpg", "양 끝의 무게 심"), ("weight-end.jpg", "살짝 들린 끝")],
         scene=("weight-use.jpg", "책상 위 펼친 책을 가로질러 눌러 둔 오독 문진", "두 손을 비우고 읽는 시간",
                "문장을 옮겨 적으려면 한 손은 펜을, 한 손은 노트를 잡아야 해요. 그럼 책은 누가 잡아 줄까요. 오독 문진은 책장이 넘어가려는 그 자리에 가만히 누워 있어요."),
         details=[("weight-curve.jpg", "책의 곡선을 따라 휘었어요", "곧은 막대를 펼친 책에 올리면 솟은 두 곳에만 닿고 나머지는 떠요. 그 틈으로 페이지가 말려 올라오죠. 오독 문진은 가운데가 낮아 책등 쪽 골에 얹히고, 양쪽 날개가 페이지 위에 길게 닿아요."),
                  ("weight-inside.jpg", "무게는 양 끝에", "페이지가 말려 올라오는 곳은 책등이 아니라 바깥쪽이에요. 그래서 양 끝 안쪽에 스테인리스 막대를 하나씩 넣어 무게를 끝으로 모았어요. 폭을 2.4cm로 줄였지만 누르는 힘은 끝에서 더 세져요."),
                  ("weight-end.jpg", "손끝이 들어가는 끝", "양 끝이 3mm쯤 들려 있어서 손끝을 밀어 넣어 바로 집을 수 있어요. 페이지를 넘길 때 문진을 밀어내지 않고 들었다 내려놓으면 돼요."),
                  ("weight-joint.jpg", "색이 70도로 만나요", "한쪽 끝만 다른 색이에요. 두 색은 곧은 선이 아니라 오독 시계가 뒤로 기운 각도와 같은 70도 선에서 만나요. 들 때 어느 쪽을 잡을지 눈으로 바로 알 수 있어요.")],
         uses=[("책을 편다", "읽을 쪽을 펼치고 가운데를 손바닥으로 한 번 눌러 주세요."), ("가운데를 맞춘다", "문진의 낮은 가운데를 책등 위에 맞추고, 양쪽 페이지에 걸치게 가로로 올려요. 읽는 줄보다 조금 위에 두면 글자를 가리지 않아요."), ("끝을 집어 넘긴다", "페이지를 넘길 때는 들린 끝에 손끝을 넣어 살짝 들었다가 다시 내려놓아요.")],
         tones=[("딥 그린 + 종이색 끝", "흰 종이 위에서 또렷하게 보여요. 어두운 나무 책상에는 종이색 끝이 포인트가 돼요."), ("세이지 + 딥 그린 끝", "종이와 부드럽게 어울려요. 밝은 책상이나 흰 책상에 두기 좋아요.")],
         scale="A5 노트의 긴 변(21cm)보다 조금 길고, 폭은 엄지손가락 굵기 정도예요.",
         spec=[("크기", "길이 22 × 폭 2.4 × 높이 2.1 cm (막대 두께 1.6 cm)"), ("무게", "약 180 g으로 예상해요. 샘플이 나오면 실제 무게로 바꿔 적을게요."), ("속", "양 끝에 스테인리스 막대(지름 9mm, 길이 4cm)를 하나씩 넣어요."), ("구성", "문진 1개"), ("바닥", "종이가 긁히지 않게 얇은 천을 붙일 예정이에요.")],
         pour=("심을 넣고 붓는다", "틀 양 끝에 스테인리스 심을 먼저 고정해요. 가루와 수지를 저울로 재서 섞고 색을 넣어 부어요. 두 가지 색은 한 번에 섞지 않고 차례로 부어요."),
         care=["마른 천이나 부드러운 솔로 먼지를 털어 주세요.", "잉크나 커피가 묻으면 번지기 전에 바로 닦아 주세요.", "떨어뜨리면 모서리가 나가거나 깨질 수 있어요. 책을 들 때는 문진을 먼저 내려 주세요."],
         faq=[("두꺼운 책도 눌러 주나요?", "가운데 곡선은 300쪽 안팎의 단행본에 맞춰 잡았어요. 아주 두껍거나 새로 산 빳빳한 책, 앞부분과 끝부분은 덜 눌릴 수 있어요. 샘플이 나오면 여러 책에 올려 보고 결과를 적을게요."),
              ("글자를 가리지 않나요?", "폭이 2.4cm라 올려 둔 자리의 두세 줄만 가려요. 읽는 줄보다 위쪽에 두고 내려가며 읽으면 편해요."),
              ("책상 위에 그냥 두면 흔들리지 않나요?", "가운데가 낮아서 평평한 책상에서는 살짝 기우뚱해요. 책 위에 올렸을 때 가장 안정적이에요."),
              ("원목 북클립과 무엇이 다른가요?", "북클립은 책장을 집어서 잡고, 문진은 올려서 눌러요. 책을 들고 읽을 때는 북클립이, 책상에 내려놓고 손을 쓸 때는 문진이 편해요.")],
         pair=["clock.html", "stand.html", "tray.html"]),
    dict(page="clock.html", name="오독 시계", img="clock-paper.jpg", size=(1120, 840),
         og="clock/paper.jpg", note=False,  # 큰 사진은 assets/clock/. 목록 카드는 다른 물건과 맞추려고 img를 씀
         desc="앉은 눈높이로 70도 기울인 무소음 탁상시계",
         lead="읽다가 고개만 들면 시간이 보여요. 원기둥을 눕히고 바닥을 비스듬히 깎아, 시계판이 의자에 앉은 눈높이를 바라봅니다.",
         facts=[("크기", "10 × 11.8 × 9.6 cm"), ("무게", "본체 약 550 g 예상"), ("소재", "제스모나이트, 무소음 무브먼트")],
         colors=[("종이색 몸체 + 딥 그린 바늘", "#F6F3EC", "#234235", "clock/paper.jpg"), ("딥 그린 몸체 + 종이색 바늘", "#234235", "#F6F3EC", "clock/green.jpg"), ("세이지 몸체 + 딥 그린 바늘", "#8DA37F", "#234235", "clock/sage.jpg")],
         shots=[("clock/dial.jpg", "시계판"), ("clock/center.jpg", "바늘이 만나는 가운데"), ("clock/logo.jpg", "솟아 있는 로고"), ("clock/rim.jpg", "깊게 들어간 시계판"), ("clock/side.jpg", "옆모습"), ("clock/surface.jpg", "겉면의 질감"), ("clock/back.jpg", "뒷모습")],
         scene=("clock/use.jpg", "햇빛이 드는 책상, 펼친 책 옆에 놓인 종이색 오독 시계", "휴대폰을 엎어 두고 읽는 20분",
                "시간을 보려고 휴대폰을 들었다가 그대로 책을 덮은 적이 있나요. 시간만 알려 주는 물건이 책상에 하나 있으면, 휴대폰은 다른 방에 둬도 괜찮아요."),
         details=[("clock/dial.jpg", "바늘은 두 개면 충분해요", "초침을 넣지 않았어요. 움직이는 것이 없으니 글을 읽는 눈이 시계로 끌려가지 않아요. 숫자 대신 눈금 열두 개를 두고, 3시, 6시, 9시, 12시 눈금만 길게 했어요. 눈금은 바늘과 같은 색이에요."),
                  ("clock/rim.jpg", "깊게 들어간 시계판", "시계판이 앞 테두리보다 1cm 안쪽에 있어요. 바늘이 밖으로 나오지 않아 먼지를 닦거나 옮길 때 손에 걸리지 않고, 빛이 비스듬히 들면 테두리 그림자가 시계판에 내려앉아요."),
                  ("clock/logo.jpg", "빛이 들면 드러나는 로고", "시계판 아래쪽에 odok 로고가 1mm 솟아 있어요. 몸체와 같은 색이라 정면에서는 조용하고, 옆에서 빛이 들면 그림자가 글자를 그려요. 따로 붙이지 않고 몸체를 부을 때 함께 만들어요."),
                  ("clock/side.jpg", "뒤로 기운 70도", "책상 위 시계는 대부분 똑바로 서 있어서, 앉아서 보면 내려다보게 돼요. 바닥을 비스듬히 깎아 시계판을 뒤로 눕혔어요. 옆에서 보면 원기둥이 고개를 살짝 든 모양이에요.")],
         closeups=[("clock/center.jpg", "바늘이 만나는 곳", "가운데를 지름 2cm로 한 단 더 낮췄어요. 바늘을 잡아 주는 너트가 그 안으로 들어가고, 둥근 마개가 위를 덮어요."),
                   ("clock/float.jpg", "살짝 뜬 앞면", "앞면 아래 끝은 책상에서 약 3mm 떠 있어요. 동그라미가 바닥에 잘리지 않고 끝까지 이어져요."),
                   ("clock/surface.jpg", "돌 같은 겉면", "매끈하지만 번쩍이지 않아요. 손으로 부어 만들면 색이 은은하게 번지고, 작은 기포 자국이 남기도 해요."),
                   ("clock/back.jpg", "막힌 뒷면", "나사도 뚜껑도 보이지 않아요. 건전지와 시간 조절은 모두 바닥 안쪽에 있어서, 책상 가운데에 둬도 뒷모습이 깔끔해요.")],
         scene2=("clock/night.jpg", "스탠드 불빛 아래 책 더미 옆에 놓인 딥 그린 오독 시계", "밤에는 스탠드 하나만", "낮은 불빛이 옆에서 들면 테두리와 눈금에 그림자가 깊어져요. 바늘은 빛나지 않아요. 불을 끄면 시계도 함께 쉬어요."),
         spin=dict(dir="assets/clock/spin/", frames=120, start=6, v="1",  # 각도별 이미지. 바꾸면 v도 올림
                   text="앞면은 동그랗고, 옆은 비스듬하고, 뒤는 막혀 있어요. 손으로 돌려 가며 구석구석 살펴보세요.", kinds=["paper", "green", "sage"]),
         colors_img="clock/colors.jpg",
         uses=[("건전지를 넣는다", "바닥이 열려 있어요. 시계를 들어 아래쪽에서 건전지를 넣고, 시간도 여기서 맞춰요. 뒷면은 막혀 있어 어느 쪽에서 봐도 깔끔해요."), ("앉은 자리에서 본다", "의자에 앉아 팔을 뻗은 거리쯤에 두면 시계판이 눈과 마주 보는 각도가 돼요."), ("20분을 잰다", "긴바늘이 눈금 네 칸을 지나면 20분이에요. 알람 대신 눈금으로 읽는 시간을 재 보세요.")],
         tones=[("종이색 몸체 + 딥 그린 바늘", "가장 또렷하게 시간이 보여요. 책장이 빽빽한 책상에서도 답답해 보이지 않아요."), ("딥 그린 몸체 + 종이색 바늘", "밝은 바늘이 떠 보여요. 로고 북엔드의 d, o, k와 같은 색이에요."), ("세이지 몸체 + 딥 그린 바늘", "로고의 동그란 o와 같은 색이에요. 나무 책상과 부드럽게 어울려요.")],
         scale="앞면 원은 지름 10cm로, CD보다 조금 작아요.",
         spec=[("크기", "가로 10 × 깊이 11.8 × 높이 9.6 cm"), ("무게", "본체 약 550 g으로 예상해요. 샘플이 나오면 실제 무게로 바꿔 적을게요."), ("시계판", "지름 8.4 cm. 앞 테두리보다 1 cm 안쪽에 있어요."), ("로고", "가로 3 × 세로 1 cm, 높이 1 mm 양각"), ("움직임", "시침과 분침. 초침과 알람은 없어요."), ("전원", "건전지로 움직여요. 종류는 샘플을 확인한 뒤 적을게요.")],
         pour=("색을 넣어 붓는다", "가루와 수지를 저울로 재서 섞고 색을 넣어 부어요. 바늘은 몸체와 다른 색으로 따로 준비해 끼워요."),
         care=["마른 천으로 겉을 닦고, 시계판 안쪽은 부드러운 솔로 털어 주세요.", "바늘을 손으로 세게 누르거나 돌리지 마세요. 시간은 바닥 안쪽의 조절 손잡이로 맞춰요.", "물에 담그거나 젖은 채로 두지 마세요. 욕실처럼 습한 곳은 피해 주세요."],
         faq=[("소리가 정말 안 나나요?", "초침이 똑딱이지 않는 무소음 무브먼트를 쓸 예정이에요. 아주 조용한 방에서 귀를 가까이 대면 작은 소리가 들릴 수 있어요. 샘플로 확인한 뒤 다시 적을게요."),
              ("벽에 걸 수 있나요?", "책상에 놓는 시계예요. 걸 수 있는 고리는 없어요."),
              ("바늘 앞에 유리가 있나요?", "유리는 없어요. 대신 시계판을 깊게 넣어 바늘이 테두리 안쪽에 있어요.")],
         pair=["weight.html", "cup.html", "bookend.html"]),
    dict(page="cup.html", name="오독 펜꽂이", img="cup-paper.jpg", size=(1200, 900),
         desc="입구를 앞으로 기울여 펜이 잘 보이는 펜꽂이",
         lead="입구가 앉은 사람 쪽으로 조금 기울어 있어요. 깊이 꽂힌 연필도 위에서 들여다보지 않고 바로 골라 꺼낼 수 있어요.",
         facts=[("크기", "8 × 10.3 × 10.4 cm"), ("무게", "약 430 g 예상"), ("소재", "제스모나이트")],
         colors=[("종이색 + 딥 그린 바닥", "#F6F3EC", "#234235", "cup-paper.jpg"), ("딥 그린 + 종이색 바닥", "#234235", "#F6F3EC", "cup-green.jpg")],
         shots=[("cup-top.jpg", "위에서 본 입구"), ("cup-side.jpg", "옆모습"), ("cup-line.jpg", "색이 만나는 선")],
         scene=("cup-use.jpg", "메모지와 시계 옆에 놓인 딥 그린 오독 펜꽂이", "밑줄 그을 연필이 늘 같은 자리에",
                "읽다가 좋은 문장을 만났는데 연필이 안 보이면 그 문장은 그냥 지나가 버려요. 손이 기억하는 자리에 펜을 세워 두세요."),
         details=[("cup-side.jpg", "앞으로 14도", "몸통 전체를 앉은 사람 쪽으로 14도 기울였어요. 입구가 눈에 들어와서 어떤 펜이 어디에 있는지 바로 보여요. 바닥은 평평하게 깎아 흔들리지 않아요."),
                  ("cup-top.jpg", "손가락이 들어가는 입구", "안쪽 지름이 6cm라 펜을 여러 자루 꽂아도 손가락이 들어갈 틈이 남아요. 깊이는 약 9cm라서 짧은 연필도 끝이 밖으로 나와요."),
                  ("cup-line.jpg", "책상과 나란한 색 경계", "몸통은 기울었지만 두 색이 만나는 선은 책상과 나란해요. 컵에 물이 담긴 것처럼 잔잔하게 보여요.")],
         uses=[("자주 쓰는 펜만 꽂는다", "밑줄 긋는 연필, 메모하는 펜, 색연필 한 자루면 충분해요."), ("입구를 나에게 돌린다", "낮은 쪽이 앉은 자리를 보게 두면 펜이 부채처럼 펼쳐져 보여요."), ("짧은 도구도 함께", "15cm 자나 짧은 가위도 같이 꽂아 두세요.")],
         tones=[("종이색 + 딥 그린 바닥", "펜 색이 잘 드러나요. 색연필이나 형광펜을 많이 쓰는 책상에 어울려요."), ("딥 그린 + 종이색 바닥", "차분하게 가라앉아요. 나무 연필을 꽂으면 색이 따뜻하게 대비돼요.")],
         scale="손잡이 없는 머그컵과 비슷한 크기예요.",
         spec=[("크기", "지름 8 cm, 앞뒤 10.3 × 높이 10.4 cm"), ("안쪽", "지름 6 cm, 깊이 약 9 cm"), ("무게", "약 430 g으로 예상해요. 샘플이 나오면 실제 무게로 바꿔 적을게요."), ("구성", "펜꽂이 1개. 사진 속 펜은 포함되지 않아요."), ("바닥", "미끄럼을 막는 얇은 패드를 붙일 예정이에요.")],
         care=["안쪽에 쌓인 흑연 가루는 마른 솔로 털어 주세요.", "잉크가 새는 펜은 뚜껑을 닫아 꽂아 주세요. 한번 스민 잉크는 지우기 어려워요.", "물을 담는 화병이나 칫솔꽂이로는 쓰지 마세요."],
         faq=[("앞으로 넘어지지 않나요?", "설계 단계에서 펜 열 자루가 모두 앞쪽으로 기댄 상태까지 계산해 여유를 두었어요. 샘플이 나오면 실제로 꽂아 보고 다시 확인할게요."),
              ("몇 자루까지 들어가나요?", "보통 굵기의 연필이라면 열 자루 넘게 들어가는 넓이예요. 꺼내기 편하려면 예닐곱 자루 정도가 좋아요."),
              ("가위도 꽂을 수 있나요?", "손잡이가 입구 위로 나오는 짧은 사무용 가위라면 꽂을 수 있어요. 크고 무거운 가위는 한쪽으로 쏠릴 수 있어요.")],
         pair=["tray.html", "clock.html", "weight.html"]),
    dict(page="tray.html", name="오독 트레이", img="tray-green.jpg", size=(1200, 900),
         desc="펜은 길게, 클립은 동그란 접시에 담는 트레이",
         lead="책을 덮고 나면 펜, 책갈피, 클립이 책상에 남아요. 긴 것은 트레이에, 작은 것은 둥근 접시에 두는 자리를 만들었어요.",
         facts=[("크기", "26 × 9.6 × 2 cm"), ("구성", "트레이 1개, 둥근 접시 1개"), ("소재", "제스모나이트")],
         colors=[("딥 그린 + 종이색 접시", "#234235", "#F6F3EC", "tray-green.jpg"), ("종이색 + 딥 그린 접시", "#F6F3EC", "#234235", "tray-paper.jpg")],
         shots=[("tray-dish.jpg", "둥근 접시"), ("tray-glasses.jpg", "안경을 둔 모습"), ("tray-top.jpg", "위에서 본 모습")],
         scene=("tray-use.jpg", "책과 펜꽂이 앞에 놓인 딥 그린 오독 트레이", "책을 덮은 뒤의 책상",
                "읽기를 마치고 책을 덮으면 작은 물건들이 남아요. 전부 트레이에 올려 두면 책상은 비고, 내일 다시 앉았을 때 필요한 것이 한자리에 있어요."),
         details=[("tray-dish.jpg", "들어내는 둥근 접시", "지름 8cm 접시가 트레이 끝에 꼭 맞게 앉아요. 고정하지 않아서 접시만 들고 가서 쓰거나, 안을 비우고 다시 놓을 수 있어요. 오독 로고의 첫 글자, 동그란 o에서 가져온 모양이에요."),
                  ("tray-glasses.jpg", "접시를 빼면 안경 자리", "접시를 들어내면 안쪽이 24.8 × 8.4cm로 넓어져요. 읽을 때만 쓰는 안경을 접어 두기 좋은 크기예요."),
                  ("tray-top.jpg", "모서리가 없는 길쭉한 원", "양 끝이 둥글어서 먼지가 낄 구석이 없어요. 테두리는 바닥보다 1.4cm 높아서 펜이 굴러도 밖으로 나가지 않아요.")],
         uses=[("긴 것은 길게", "펜, 책갈피, 자를 트레이에 나란히 눕혀요."), ("작은 것은 접시에", "클립, 지우개, 스티커처럼 흩어지는 것을 모아요."), ("필요할 땐 나눠서", "접시를 따로 꺼내 침대 옆이나 현관에 두고 써도 돼요.")],
         tones=[("딥 그린 + 종이색 접시", "펜과 안경이 또렷하게 보여요. 로고 북엔드와 같은 색이에요."), ("종이색 + 딥 그린 접시", "책상이 넓어 보여요. 어두운 색 펜을 많이 쓰는 분에게 어울려요.")],
         scale="A4 용지의 긴 쪽보다 조금 짧고, 키보드 앞에 놓을 수 있는 폭이에요.",
         spec=[("크기", "길이 26 × 폭 9.6 × 높이 2 cm"), ("접시", "지름 8 × 높이 1.7 cm"), ("무게", "트레이 약 330 g, 접시 약 70 g으로 예상해요. 샘플이 나오면 실제 무게로 바꿔 적을게요."), ("구성", "트레이 1개, 둥근 접시 1개. 사진 속 펜과 안경은 포함되지 않아요."), ("바닥", "미끄럼을 막는 얇은 패드를 붙일 예정이에요.")],
         pour=("따로 붓는다", "가루와 수지를 저울로 재서 섞고 색을 넣어요. 트레이와 접시는 색이 달라 다른 틀에 따로 부어요."),
         care=["마른 천으로 닦고, 구석의 먼지는 부드러운 솔로 털어 주세요.", "음식이나 젖은 컵은 올리지 마세요. 물 자국이 남을 수 있어요.", "열쇠처럼 날카로운 금속은 겉면을 긁을 수 있어요."],
         faq=[("새 연필도 들어가나요?", "접시를 둔 채로는 길이 16cm 정도까지 편하게 들어가요. 깎지 않은 새 연필처럼 긴 것은 접시를 빼고 눕혀 주세요."),
              ("접시만 따로 살 수 있나요?", "판매 구성은 아직 정하는 중이에요. 정해지면 이 페이지에 적을게요."),
              ("향을 피우거나 초를 올려도 되나요?", "불이나 열이 닿는 용도로 만들지 않았어요. 초와 인센스는 올리지 마세요.")],
         pair=["cup.html", "stand.html", "weight.html"]),
    dict(page="stand.html", name="오독 문장꽂이", img="stand-green.jpg", size=(1200, 900),
         desc="오늘 남긴 한 줄을 해처럼 세워 두는 종이꽂이",
         lead="오늘 남긴 한 줄을 책 사이에 묻어 두지 말고 세워 두세요. 반원 뒤 홈에 종이를 꽂으면, 문장이 해처럼 올라와요.",
         facts=[("크기", "12 × 4.4 × 5.8 cm"), ("무게", "약 220 g 예상"), ("소재", "제스모나이트")],
         colors=[("딥 그린 + 세이지 반원", "#234235", "#8DA37F", "stand-green.jpg"), ("종이색 + 딥 그린 반원", "#F6F3EC", "#234235", "stand-paper.jpg")],
         shots=[("stand-sun.jpg", "반원과 로고"), ("stand-slot.jpg", "뒤로 기운 홈"), ("stand-mark.jpg", "책갈피를 꽂은 모습")],
         scene=("stand-use.jpg", "메모지와 시계 옆에 문장을 세워 둔 오독 문장꽂이", "적어 둔 문장을 다시 만나는 자리",
                "마음에 들어 적어 둔 문장은 대개 공책 속에서 잊혀요. 책상 위에 세워 두면 일하다가, 전화를 받다가, 문득 다시 읽게 돼요."),
         details=[("stand-sun.jpg", "떠오르는 반원", "종이 앞에 반원을 세웠어요. 종이를 꽂으면 문장이 해 뒤에서 올라오는 것처럼 보이고, 종이가 없을 때도 작은 오브제로 남아요."),
                  ("stand-slot.jpg", "뒤로 기운 홈", "홈을 70도로 눕혀 종이가 앉은 눈높이를 바라봐요. 얇은 메모지도 뒤로 기대어 서서 앞으로 말리지 않게 했어요."),
                  ("stand-mark.jpg", "메모지도, 책갈피도", "홈 너비는 2.6mm예요. 한 줄 감상 떡메모지 한 장부터 엽서, 사진, 다 쓴 북트래커 책갈피까지 세워 둘 수 있어요.")],
         uses=[("한 줄 적는다", "오늘 읽은 쪽에서 남기고 싶은 문장을 메모지에 옮겨 적어요."), ("반원 뒤에 꽂는다", "종이 아래쪽을 홈 끝까지 밀어 넣어요. 글은 종이 위쪽에 적어야 반원에 가리지 않아요."), ("바꿔 꽂는다", "새 문장을 적으면 앞 문장은 그 책에 꽂아 두세요. 책이 기억하는 문장이 하나씩 늘어요.")],
         tones=[("딥 그린 + 세이지 반원", "로고의 두 색을 그대로 옮겼어요. 흰 종이가 가장 또렷하게 보여요."), ("종이색 + 딥 그린 반원", "밝은 책상에 조용히 어울려요. 사진이나 색 있는 엽서를 꽂기 좋아요.")],
         scale="받침 길이는 12cm로, 신용카드 긴 쪽보다 조금 길어요.",
         spec=[("크기", "길이 12 × 폭 4.4 × 높이 5.8 cm"), ("꽂는 홈", "너비 2.6 mm, 받침 길이 전체"), ("무게", "약 220 g으로 예상해요. 샘플이 나오면 실제 무게로 바꿔 적을게요."), ("구성", "문장꽂이 1개. 사진 속 종이는 포함되지 않아요."), ("바닥", "미끄럼을 막는 얇은 패드를 붙일 예정이에요.")],
         care=["마른 천으로 닦고, 홈 안의 먼지는 얇은 종이를 넣어 밀어내 주세요.", "젖은 종이나 물감이 마르지 않은 그림은 꽂지 마세요. 색이 스밀 수 있어요.", "떨어뜨리면 반원 모서리가 나갈 수 있어요."],
         faq=[("어떤 크기의 종이까지 꽂을 수 있나요?", "엽서(약 10 × 15cm) 정도까지 잘 어울려요. 홈이 받침 끝까지 이어져 있어 더 넓은 종이도 꽂히지만, 크고 얇은 종이는 윗부분이 휠 수 있어요."),
              ("종이가 반원에 가려지지 않나요?", "가운데를 기준으로 아래쪽 5~6cm는 반원 뒤로 들어가요. 글은 종이 위쪽에 적어 주세요."),
              ("휴대폰 거치대로 써도 되나요?", "홈이 2.6mm라 휴대폰은 들어가지 않아요. 종이를 위한 물건이에요.")],
         pair=["weight.html", "tray.html", "clock.html"]),
]
BY_PAGE = {d["page"]: d for d in DESK}
MATERIAL = ("소재", "제스모나이트. 석고 계열 가루와 수성 아크릴 수지를 섞어 굳히는, 돌 같은 질감의 소재예요.")
NOTE_3D = "만들기 전에 그려 본 3D 이미지예요. 실제 제품은 색과 질감이 다를 수 있어요."

# 모든 서재 소품에 같이 들어가는 내용
MAKING = [
    ("모양을 뽑는다", "3D 프린터로 원형을 뽑고, 겉면을 매끈하게 다듬어요."),
    ("틀을 뜬다", "원형을 실리콘으로 감싸 틀을 만들어요. 틀 하나로 여러 개를 부을 수 있어요."),
    ("두 번 붓는다", "가루와 수지를 저울로 재서 섞고 색을 넣어요. 두 가지 색은 한 번에 섞지 않고 차례로 부어요."),
    ("말리고 다듬는다", "충분히 말린 뒤 모서리와 바닥을 손으로 갈아 마무리해요."),
]
FAQ_COMMON = [
    ("작은 구멍이나 색 차이는 불량인가요?", "하나씩 손으로 부어 만들면 겉면에 작은 기포 자국이 남거나 색이 조금씩 다를 수 있어요. 이 재료의 자연스러운 모습이에요. 깨짐이나 쓰기 어려운 흠은 보내기 전에 골라낼게요."),
    ("언제 살 수 있나요?", "지금은 샘플을 준비하고 있어요. 가격과 출시일이 정해지면 아래에 남겨 주신 메일로 먼저 알려 드릴게요."),
]


def josa(word, a, b):
    """받침이 있으면 a, 없으면 b"""
    return a if (ord(word[-1]) - 0xAC00) % 28 else b


def card(d, lazy=True):
    w, h = d["size"]
    return (f'<article class="card"><a class="card-link" href="{d["page"]}">'
            f'<img class="card-img" src="assets/desk/{d["img"]}" alt="" width="{w}" height="{h}"{" loading=" + chr(34) + "lazy" + chr(34) if lazy else ""}>'
            f'<p class="card-meta"><span class="soon">준비 중</span></p>'
            f'<h3>{d["name"]}</h3><p class="card-desc">{d["desc"]}</p></a></article>')


def grid(pages=None, first=0):
    """first = 화면에 바로 보이는 사진 수. 이만큼은 기다리지 않고 먼저 불러옴"""
    items = DESK if pages is None else [BY_PAGE[p] for p in pages]
    return '<div class="grid">\n' + "\n".join(card(d, i >= first) for i, d in enumerate(items)) + "\n</div>"


def src(img, folder="desk"):
    """사진 주소. 이름에 폴더가 있으면 그 폴더, 없으면 assets/desk/"""
    return "assets/" + (img if "/" in img else folder + "/" + img)


def picture(name, alt, w=1200, h=900, folder="desk"):
    return f'<img src="{src(name, folder)}" alt="{alt}" width="{w}" height="{h}" loading="lazy">'


def detail_body(d, signup):
    w, h = d["size"]
    name = d["name"]
    key = d["page"].removesuffix(".html")
    first_label, _, _, first_img = d["colors"][0]
    swatches = "\n".join(
        f'<button type="button" class="swatch" data-img="{src(img)}" data-name="{label}" aria-label="{label}" aria-pressed="{"true" if i == 0 else "false"}">'
        f'<i style="background:linear-gradient(110deg,{c1} 60%,{c2} 60%)"></i></button>'
        for i, (label, c1, c2, img) in enumerate(d["colors"]))
    thumbs = (f'<button type="button" class="shot" data-shot-main data-img="{src(first_img)}" data-alt="{name}, {first_label}" aria-label="대표 사진" aria-pressed="true"><img src="{src(first_img)}" alt="" width="{w}" height="{h}"></button>\n'
              + "\n".join(f'<button type="button" class="shot" data-img="{src(img)}" data-alt="{name}, {label}" aria-label="{label}" aria-pressed="false"><img src="{src(img)}" alt="" width="1200" height="900"></button>' for img, label in d["shots"]))
    facts = "\n".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in d["facts"])
    simg, salt, stitle, stext = d["scene"]
    details = "\n".join(
        f'<div class="story"><figure class="photo">{picture(img, name + ": " + t)}</figure><div class="story-copy"><h3>{t}</h3><p>{p}</p></div></div>'
        for img, t, p in d["details"])
    closeups = "".join(f'<li><figure class="photo">{picture(img, name + ": " + t)}</figure><h3>{t}</h3><p>{p}</p></li>\n' for img, t, p in d.get("closeups", []))
    closeups = f'\n<ul class="closeups">\n{closeups}</ul>' if closeups else ""
    night = ""
    if "scene2" in d:
        nimg, nalt, ntitle, ntext = d["scene2"]
        night = f"""
<section class="section scene">
<figure class="photo">{picture(nimg, nalt, 1600, 800)}</figure>
<div class="scene-copy"><h2>{ntitle}</h2><p>{ntext}</p></div>
</section>
"""
    spin, spin_toc = "", ""
    if "spin" in d:
        sp = d["spin"]
        first = sp["kinds"][0]
        picks = "\n".join(
            f'<button type="button" class="swatch" data-kind="{k}" data-name="{label}" aria-label="{label}" aria-pressed="{"true" if i == 0 else "false"}">'
            f'<i style="background:linear-gradient(110deg,{c1} 60%,{c2} 60%)"></i></button>'
            for i, (k, (label, c1, c2, _)) in enumerate(zip(sp["kinds"], d["colors"])))
        spin_toc = '<a href="#spin">돌려 보기</a>'
        spin = f"""
<link rel="stylesheet" href="assets/spin.css?v={sp['v']}">
<section class="section" id="spin">
<div class="section-head"><h2>돌려 보기</h2></div>
<div class="spin" data-spin="{sp['dir']}" data-frames="{sp['frames']}" data-v="{sp['v']}">
<div class="spin-stage"><img src="{sp['dir']}{first}/{sp['start']:03d}.webp?v={sp['v']}" alt="{name}를 돌려 가며 보는 이미지" width="800" height="600" loading="lazy" draggable="false"><canvas width="800" height="600" aria-hidden="true"></canvas><p class="spin-hint" aria-hidden="true">좌우로 끌어서 돌려 보세요</p></div>
<div class="spin-side">
<p class="lead">{sp['text']}</p>
<div role="group" aria-label="돌려 볼 색 고르기"><p>색 <b data-spin-name aria-live="polite">{first_label}</b></p><div class="swatches">
{picks}
</div></div>
<label>보는 각도<input type="range" min="0" max="{sp['frames'] - 2}" step="2" value="{sp['start']}"></label>
<button type="button" class="btn btn-dark" data-spin-play>한 바퀴 돌리기</button>
</div>
</div>
</section>
<script src="assets/spin.js?v={sp['v']}" defer></script>
"""
    note = f"\n<figcaption>{NOTE_3D}</figcaption>" if d.get("note", True) else ""
    uses = "\n".join(f'<li><span class="n" aria-hidden="true">{i}</span><b>{t}</b><span>{p}</span></li>' for i, (t, p) in enumerate(d["uses"], 1))
    tones = "\n".join(f"<li><h3>{t}</h3><p>{p}</p></li>" for t, p in d["tones"])
    rows = d["spec"][:1] + [MATERIAL] + d["spec"][1:]
    spec = "\n".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in rows)
    steps = [d.get("pour", m) if m is MAKING[2] else m for m in MAKING]  # 붓는 방법이 다른 제품은 pour로 바꿔 적음
    making = "\n".join(f'<li><span class="n" aria-hidden="true">{i}</span><b>{t}</b><span>{p}</span></li>' for i, (t, p) in enumerate(steps, 1))
    care = "\n".join(f"<li>{c}</li>" for c in d["care"])
    faq = "\n".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in d["faq"] + FAQ_COMMON)
    return f"""
<div class="wrap">
<nav class="crumbs" aria-label="현재 위치"><a href="goods.html">홈</a><span>/</span><a href="desk.html">서재 소품</a><span>/</span><span>{name}</span></nav>
<div class="detail" data-colors>
<figure class="photo detail-photo"><img data-color-img src="{src(first_img)}" alt="{name}, {first_label}" width="{w}" height="{h}">
<div class="shots" role="group" aria-label="사진 고르기">
{thumbs}
</div>{note}</figure>
<div class="detail-info">
<p class="card-meta"><span>서재 소품</span><span class="soon">샘플 준비 중</span></p>
<h1>{name}</h1>
<p class="desc">{d['desc']}</p>
<p class="lead">{d['lead']}</p>
<dl class="facts">
{facts}
</dl>
<div class="colors" role="group" aria-label="색 고르기"><p>색 <b data-color-name aria-live="polite">{first_label}</b></p><div class="swatches">
{swatches}
</div></div>
<a class="btn btn-dark" href="#notify">출시 알림 받기</a>
<p class="ship-note">가격과 출시일은 정해지면 알려 드릴게요. 색과 구성은 바뀔 수 있어요.</p>
</div>
</div>
<nav class="page-toc" aria-label="이 페이지 차례">{spin_toc}<a href="#details">디테일</a><a href="#use">쓰는 법</a><a href="#colors">색</a><a href="#size">크기와 소재</a><a href="#making">만드는 과정</a><a href="#faq">자주 묻는 질문</a></nav>
{spin}
<section class="section scene">
<figure class="photo">{picture(simg, salt, 1600, 800)}</figure>
<div class="scene-copy"><h2>{stitle}</h2><p>{stext}</p></div>
</section>

<section class="section" id="details">
<div class="section-head"><h2>가까이 보면</h2></div>
<div class="stories">
{details}
</div>{closeups}
</section>

<section class="section" id="use">
<div class="section-head"><h2>이렇게 써요</h2></div>
<ol class="steps">
{uses}
</ol>
</section>
{night}
<section class="section" id="colors">
<div class="section-head"><h2>색은 {['', '', '두', '세'][len(d['colors'])]} 가지예요</h2></div>
<figure class="photo">{picture(d.get("colors_img", key + "-colors.jpg"), name + " 색 비교", 1600, 800)}</figure>
<ul class="feats feats-{len(d['colors'])}">
{tones}
</ul>
</section>

<section class="section" id="size">
<div class="section-head"><h2>크기와 소재</h2></div>
<div class="draws">
{DRAWINGS[key]}
</div>
<p class="scale">{d['scale']}</p>
<dl class="info-list">
{spec}
</dl>
</section>

<section class="section" id="making">
<div class="section-head"><h2>이렇게 만들려고 해요</h2></div>
<ol class="steps steps-4">
{making}
</ol>
</section>

<section class="section">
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
<div class="section-head"><h2>같이 두면 좋은 물건</h2><a class="text-link" href="desk.html">서재 소품 전체</a></div>
{grid(d['pair'])}
</section>
</div>
""" + signup.format(h=f"{name}{josa(name, '이', '가')} 나오면 알려 드릴게요", p="샘플과 출시 소식을 메일로 보내 드려요.", k=key)
