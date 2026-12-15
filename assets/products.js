// 상품 데이터: 이름·가격·한 줄 설명은 여기서 고친 뒤 python3 tools/build.py 를 실행하세요. 상세 페이지의 긴 설명은 tools/goods.py에 있어요.
window.ODOK_CATS = {
  read: { name: '독서 도구', en: 'READ', intro: '펼쳐 두고, 표시하고, 들고 다니는 데 쓰는 물건들이에요.' },
  note: { name: '기록', en: 'NOTE', intro: '읽은 날짜와 마음에 남은 문장을 적어 두는 종이들이에요.' },
  set:  { name: '선물 세트', en: 'SET', intro: '책 좋아하는 사람에게 건네기 쉽게 한 박스로 묶었어요.' }
};

window.ODOK_PRODUCTS = [
  {
    id: 'book-tracker', cat: 'note', name: '북트래커 책갈피', price: 4500, img: 'assets/goods/tracker-main.jpg',
    desc: '20분마다 한 칸씩 칠하고 한 줄을 적는 종이 책갈피 10장'
  },
  {
    id: 'memo-pad', cat: 'note', name: '한 줄 감상 떡메모지', price: 5000, img: 'assets/goods/memo-main.jpg',
    desc: '하루 한 장, 날짜와 한 줄 감상을 남기는 100매 메모지'
  },
  {
    id: 'sticker-pack', cat: 'note', name: '문장 스티커팩', price: 5000, img: 'assets/goods/sticker-main.jpg',
    desc: '다시 볼 곳을 표시하는, 붙였다 떼는 스티커 120개'
  },
  {
    id: 'book-clip', cat: 'read', name: '원목 북클립', price: 9000, img: 'assets/goods/clip-main.jpg',
    desc: '펼친 페이지가 넘어가지 않게 잡아 주는 오크 클립'
  },
  {
    id: 'progress-mark', cat: 'read', name: '진도 눈금 책갈피', price: 16000, img: 'assets/goods/mark-main.jpg',
    desc: '읽은 만큼 고리를 옮기고, 뒤집으면 자가 되는 알루미늄 책갈피'
  },
  {
    id: 'reading-kit', cat: 'set', name: '독서 기록 키트', price: 19000, best: true, img: 'assets/goods/kit-main.jpg',
    desc: '북클립, 북트래커, 떡메모지, 스티커를 한 상자에 담은 선물'
  }
];

// 준비 중인 물건: '출시 알림' 페이지와 분류별 '준비 중이에요'에 나옵니다. 서재 소품 상세 내용은 tools/desk.py에 있어요.
window.ODOK_NEXT = [
  { cat: 'DESK', name: '로고 북엔드', desc: 'o, d, o, k 글자 하나하나가 책을 받치는 북엔드', img: 'assets/bookend/card.jpg', href: 'bookend.html' },
  { cat: 'DESK', name: '오독 문진', desc: '펼친 책 위에 가로로 올려 두는 막대 문진', img: 'assets/desk/weight-green.jpg', href: 'weight.html' },
  { cat: 'DESK', name: '오독 시계', desc: '앉은 눈높이로 70도 기울인 무소음 탁상시계', img: 'assets/desk/clock-paper.jpg', href: 'clock.html' },
  { cat: 'DESK', name: '오독 펜꽂이', desc: '입구를 앞으로 기울여 펜이 잘 보이는 펜꽂이', img: 'assets/desk/cup-paper.jpg', href: 'cup.html' },
  { cat: 'DESK', name: '오독 트레이', desc: '펜은 길게, 클립은 동그란 접시에 담는 트레이', img: 'assets/desk/tray-green.jpg', href: 'tray.html' },
  { cat: 'DESK', name: '오독 문장꽂이', desc: '오늘 남긴 한 줄을 해처럼 세워 두는 종이꽂이', img: 'assets/desk/stand-green.jpg', href: 'stand.html' },
  { cat: 'READ', name: "'읽는 중' 북스탠드", desc: '펼친 책을 세워 두는 오크 스탠드' },
  { cat: 'READ', name: '세이지 캔버스 북커버', desc: '펜 루프가 달린 코튼 캔버스 커버' },
  { cat: 'READ', name: '북파우치', desc: '책과 펜, 책갈피를 같이 넣는 파우치' },
  { cat: 'NOTE', name: '필사 노트 A5', desc: '만년필도 비치지 않는 내지' },
  { cat: 'NOTE', name: '문장 엽서 · 포스터', desc: '책상 앞에 붙여 두는 문장' }
];

window.ODOK_FREE_SHIP = null; // 무료배송 기준 금액이 정해지면 숫자로 넣으세요 (예: 30000)
