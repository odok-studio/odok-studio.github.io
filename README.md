# 오독 홈페이지

첫 화면은 2028학년도 수능 공부 페이지이고, 독서·데스크테리어 굿즈 페이지는 `goods.html`부터 이어집니다.

## 수능 공부 페이지

| 파일 | 내용 |
| --- | --- |
| `index.html` | 디데이, 오늘 할 일, 과목 5개, 여섯 단계 |
| `korean.html` `math.html` `english.html` `science.html` `society.html` | 단원별 핵심, 자주 틀리는 곳, 확인 문제, 자신감 표시 |
| `planner.html` | 스케줄러: 하루, 한 주, 전체, 오답 노트, 설정 |

- 콘텐츠: `tools/study_math.py`(수학), `tools/study_lang.py`(국어·영어), `tools/study_inquiry.py`(통합과학·통합사회)를 고친 뒤 `python3 tools/study.py` 실행. 위 HTML과 `assets/study-data.js`는 자동으로 만들어지니 직접 고치지 마세요.
- 단원 `id`는 일정과 저장된 기록이 함께 쓰므로 바꾸지 마세요.
- 일정 규칙: `assets/study-plan.js`. 할 일의 id 앞부분(`ma-`, `mb-` 등)을 바꾸면 이미 체크한 기록과 끊깁니다.
- 화면 동작 `assets/study.js`, 모양 `assets/study.css`. 고치면 `tools/study.py`의 `VER`도 바꾸세요.
- 기록(체크, 오답, 설정)은 쓰는 사람의 브라우저에만 저장됩니다(`localStorage`의 `odok-study-v1`).
- 확인 문제와 예문은 직접 만든 것입니다. 평가원 기출문제와 EBS 교재의 문제·지문은 저작권 확인 없이 올리지 마세요.

# 굿즈 페이지

책상 위에서 시작하는 하루 20분 독서. 독서·데스크테리어 굿즈 브랜드 '오독(午讀, 오후의 독서)'의 홈페이지입니다.

사이트 주소: https://www.odokstudio.com/ (기본 주소 https://odok-studio.github.io/ 로 들어와도 이쪽으로 이동)

## 페이지

| 파일 | 내용 |
| --- | --- |
| `goods.html` | 굿즈 홈: 첫 화면, 차례, 서재 소품 6개, 추천 상품 3개, 읽는 순서, 알림 신청 |
| `desk.html` | 서재 소품 목록 (준비 중) + 알림 신청 |
| `weight.html` `clock.html` `cup.html` `tray.html` `stand.html` | 오독 문진·시계·펜꽂이·트레이·문장꽂이 상세: 사진·색 고르기, 쓰는 장면, 디테일, 쓰는 법, 치수 그림, 만드는 과정, 관리, 자주 묻는 질문 + 알림 신청 |
| `shop.html` | 전체 상품 + 분류 필터 (`shop.html?cat=note` 처럼 주소로도 열림. 메뉴의 독서 도구·기록·선물 세트가 이 주소) + 분류별 준비 중인 물건 |
| `book-clip.html` `progress-mark.html` `book-tracker.html` `memo-pad.html` `sticker-pack.html` `reading-kit.html` | 첫 드롭 상품 상세: 사진 고르기, 수량·담기·바로 구매, 쓰는 장면, 디테일, 쓰는 법, 치수·앞뒷면 그림, 관리, 자주 묻는 질문, 같이 쓰면 좋은 상품 |
| `product.html` | 예전 상품 주소(`product.html?id=…`)로 들어온 사람을 새 페이지로 보냄 |
| `bookend.html` | 로고 북엔드 소개: 3D 이미지, 글자별 크기와 역할, 소재 + 알림 신청 |
| `next.html` | 준비 중인 물건 전체 + 알림 신청 (메뉴에는 없고 푸터 '출시 알림'에서 열림) |
| `about.html` | 브랜드: 독서 루틴, 소재, 배송·교환 안내 |

모든 페이지 공통:
- 메뉴: 넓은 화면(1100px 이상)은 왼쪽에 고정된 세로 메뉴, 좁은 화면은 왼쪽 위 '메뉴' 버튼으로 열림. 묶음을 누르면 하위 메뉴가 위에서부터 차례로 펼쳐지고, 한 번에 하나만 열림. 메뉴 항목은 `tools/build.py`의 `NAV`에서 고침
- 좁은 화면의 헤더: 아래로 내리면 숨고, 위로 올리면 다시 나타남
- 장바구니 서랍: 브라우저에 저장, 수량·삭제·합계, 키보드 포커스가 서랍 안에 머묾, Esc로 닫기
- 담기 버튼: 누르면 잠깐 "담았어요 ✓"로 바뀌고 장바구니 숫자가 튐
- 모바일 메뉴, 맨 위로 버튼, 본문 바로가기

상품 페이지: 분류 + 이름 검색 + 정렬(추천·낮은 가격·높은 가격), 조건은 주소에 남아서 공유 가능
상세 페이지: 사진 고르기, 수량에 따른 합계, 구매 버튼이 화면 밖으로 나가면 아래에 고정 구매 바

## 고치는 법

- 첫 드롭 상품 이름·가격·한 줄 설명: `assets/products.js`를 고친 뒤 `python3 tools/build.py` 실행. 이름을 바꾸면 `tools/build.py`의 `NAV`도 고치세요.
- 첫 드롭 상품 상세 글·크기·사진 목록: `tools/goods.py`를 고친 뒤 빌드. 북클립·책갈피 치수 그림은 `tools/drawings.py`의 `CLIP`, `MARK`에 있습니다. 낱개 가격을 바꾸면 독서 기록 키트의 '따로 사면' 금액과 구성 표도 같이 고치세요.
- 새 상품: `assets/products.js`와 `tools/goods.py`에 같은 id로 추가하고 `NAV`에 넣은 뒤 빌드하면 `id.html` 페이지가 생깁니다.
- 서재 소품 이름·설명·크기·색: `tools/desk.py`를 고친 뒤 `python3 tools/build.py` 실행. 상세 페이지 글도 모두 여기에 있습니다. 크기를 바꾸면 치수 그림 `tools/drawings.py`도 고치세요. 이름과 한 줄 설명은 `assets/products.js`의 `ODOK_NEXT`에도 있으니 같이 고치세요.
- 무료배송 기준: `assets/products.js` 맨 아래 `ODOK_FREE_SHIP`에 금액을 넣으세요.
- 페이지 문구·공통 헤더/푸터: `tools/build.py`를 고친 뒤 `python3 tools/build.py` 실행.
- 색·여백: `assets/style.css` 맨 위 색상 값.
- `style.css`, `app.js`, `products.js`를 고쳤다면 `tools/build.py`의 `VER` 값도 바꾸고 다시 빌드하세요. 그래야 방문자에게 바로 보입니다.
- 오독 시계 상세 페이지 사진: `assets/clock/`. 샘플 전에 만든 렌더링 이미지라서, 샘플이 나오면 같은 이름의 실제 사진으로 바꾸세요. 목록 카드의 시계 사진은 `assets/desk/clock-paper.jpg`입니다.
- 오독 시계 돌려 보기: `assets/clock/spin/색/000~119.webp`(3도씩 120장, 홀수 번호는 앞뒤 이미지로 만든 사이 이미지), 동작은 `assets/spin.js`, 모양은 `assets/spin.css`. 디자인 원본(3D 파일, STL)은 공개되므로 이 저장소에 올리지 마세요.
- 나머지 상품 사진: `assets/goods/`(첫 드롭), `assets/desk/`(서재 소품), `assets/bookend/`의 같은 이름 파일을 실제 사진으로 바꾸고, 페이지의 '3D 이미지' 안내 문구를 지우세요.

## 아직 채워야 할 것

- 실제 제품 사진 (지금은 모두 3D 이미지)
- 사업자 정보, 배송·교환 안내의 `[ ]` 부분
- 주문하기(결제) 연결: 지금은 안내 문구만 나옵니다
- 푸터의 이용약관·개인정보처리방침 페이지: 지금은 빈 링크입니다

## 알림 신청

- 신청은 Supabase 프로젝트 `odok-studio`의 `signups` 테이블에 저장됩니다.
- 어느 페이지에서 신청했는지는 `source`에 남습니다: `home`, `desk`(서재 소품 목록), `bookend`, `weight`(문진), `clock`(시계), `cup`(펜꽂이), `tray`(트레이), `stand`(문장꽂이), `next`(출시 알림), `about`(오독 이야기).
- 새 페이지에 신청 칸을 넣을 때는 먼저 Supabase `signups` 테이블의 `signups_source_known` 제한에 이름을 추가하세요. 추가하지 않으면 신청이 저장되지 않습니다.
- 신청자 보기: Supabase 대시보드 → Table Editor → `signup_list` (같은 주소의 중복 신청을 합친 목록, 한국 시간)
- 홈페이지에 들어 있는 키는 공개용입니다. 신청 추가만 되고 목록 조회·수정·삭제는 막혀 있습니다. secret 키는 이 저장소에 올리지 마세요.
- 개인정보 안내 문구는 `tools/build.py`의 `SIGNUP`에 있습니다. 바꾸면 `assets/app.js`의 `CONSENT_VERSION` 날짜도 바꾸세요.

## 로고 파일 (`assets/logo/`)

| 파일 | 쓰는 곳 |
| --- | --- |
| `odok-logo.svg` / `.png` | 기본 가로형 (odok + 오독 + READING OBJECTS) |
| `odok-logo-white.svg` / `.png` | 딥 그린 바탕용 |
| `odok-logo-on-sage.svg` | 세이지 바탕용 (해가 오프화이트) |
| `odok-logo-compact.svg` | 헤더처럼 작은 자리 (odok + 오독) |
| `odok-hangul.svg` / `.png` | 한글 로고만 (오독) |
| `odok-stacked.svg` / `.png` | 세로형 |
| `odok-wordmark.svg` | odok만 · 굿즈 각인 |
| `odok-icon.svg`, `icon-512.png`, `icon-192.png` | SNS 프로필 · 앱 아이콘 |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | 브라우저 탭 아이콘 |
| `og-image.png` | 링크 공유 미리보기 이미지 |

모든 글자는 벡터 패스로 바뀌어 있어서 폰트 없이도 같은 모양으로 열립니다. 밝은 바탕에서는 해를 진한 세이지 `#8DA37F`로 씁니다.

## 폰트

- 제목·상품 이름·숫자·메뉴·버튼: 페이퍼로지(Paperlogy) 800, 600. 로고처럼 ㅇ이 동그랗고 획이 두꺼운 글자. `assets/fonts/`에 들어 있고 라이선스는 SIL OFL (`assets/fonts/OFL.txt`)
- 본문: Pretendard 500
- 글자 크기: `assets/style.css` 맨 위 `--fs-…` 일곱 단계만 씁니다. 휴대폰 값은 같은 파일 '모바일' 부분에 있습니다.
- 로고의 동그란 o에서 가져온 세이지 원을 순서 번호와 작은 제목 앞에 씁니다.
- 로고: 영문 odok과 한글 오독 모두 직접 그린 각진 글자 (글자마다 바깥 모서리 하나만 살짝 둥글게). o는 동그란 해, 오의 ㅇ은 안을 세이지로 채운 동그라미

## 컬러 (G2 · 딥 그린 톤온톤)

| 이름 | 값 | 쓰는 곳 |
| --- | --- | --- |
| 딥 그린 | `#234235` | 메인, 글자, 버튼, 첫 화면 면 |
| 세이지 | `#C9D4BF` | 로고의 해, 포인트, 강조 버튼 |
| 오프화이트 | `#F6F3EC` | 바탕 |
| 딥 포레스트 | `#10201A` | 가장 진한 글자 |

## 도메인 (www.odokstudio.com)

- 저장소 루트의 `CNAME` 파일이 GitHub Pages에 도메인을 알려 줍니다.
- 도메인 회사 DNS 설정:

| 타입 | 호스트 | 값 |
| --- | --- | --- |
| CNAME | www | odok-studio.github.io. |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |

- 연결 후 Settings → Pages에서 "Enforce HTTPS"를 켭니다.
