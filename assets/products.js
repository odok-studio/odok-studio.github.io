// 상품 데이터: 이름·가격·설명을 바꾸려면 여기만 고치면 모든 페이지에 반영됩니다.
window.ODOK_CATS = {
  note: { name: '기록', en: 'NOTE' },
  read: { name: '독서 도구', en: 'READ' },
  set:  { name: '세트', en: 'SET' }
};

window.ODOK_PRODUCTS = [
  {
    id: 'book-tracker', cat: 'note', name: '북트래커 책갈피', price: 4500,
    desc: '읽은 날짜와 쪽수를 적는 칸이 있는 종이 책갈피',
    points: ['날짜·쪽수·한 줄 메모 칸', '두꺼운 지류라 책 사이에서 구겨지지 않아요', '크기 [가로×세로 mm]'],
    pair: ['reading-kit', 'progress-mark', 'memo-pad']
  },
  {
    id: 'memo-pad', cat: 'note', name: '한 줄 감상 떡메모지', price: 5000,
    desc: '하루 한 장, 날짜와 한 줄 감상을 남기는 100매 메모지',
    points: ['100매', '한 장씩 뜯어 책 사이에 꽂아 두기 좋아요', '크기 [가로×세로 mm]'],
    pair: ['book-tracker', 'sticker-pack', 'reading-kit']
  },
  {
    id: 'sticker-pack', cat: 'note', name: '문장 스티커팩', price: 5000,
    desc: '책 귀퉁이나 노트에 붙였다 떼는 리무버블 문장 스티커',
    points: ['다시 떼어 붙이는 리무버블 스티커', '독서 기록에 쓰기 좋은 문장 구성', '수량 [장 수]'],
    pair: ['memo-pad', 'book-tracker', 'reading-kit']
  },
  {
    id: 'book-clip', cat: 'read', name: '원목 북클립', price: 9000,
    desc: '펼친 페이지가 넘어가지 않게 잡아 주는 오크 클립',
    points: ['밝은 오크 원목', '모서리를 둥글게 깎아 책장이 상하지 않아요', '크기 [mm]'],
    pair: ['progress-mark', 'book-tracker', 'reading-kit']
  },
  {
    id: 'progress-mark', cat: 'read', name: '진도 눈금 책갈피', price: 16000,
    desc: '어디까지 읽었는지 눈금으로 보이는 무광 알루미늄 책갈피',
    points: ['무광 알루미늄, 가볍고 녹슬지 않아요', '눈금으로 오늘 읽은 양이 보여요', '크기 [mm]'],
    pair: ['book-clip', 'book-tracker', 'reading-kit']
  },
  {
    id: 'reading-kit', cat: 'set', name: '독서 기록 키트', price: 19000, best: true,
    desc: '북트래커 · 책갈피 · 스티커를 한 박스에. 선물용으로도 좋아요',
    points: ['북트래커 책갈피 + 한 줄 감상 떡메모지 + 문장 스티커팩', '선물 상자 포장', '구성은 [확정 예정]'],
    pair: ['progress-mark', 'book-clip', 'book-tracker']
  }
];

window.ODOK_NEXT = [
  { cat: 'DESK', name: '로고 북엔드', desc: 'o, d, o, k 글자 하나하나가 책을 받치는 북엔드', img: 'assets/bookend/card.jpg', href: 'bookend.html' },
  { cat: 'DESK', name: "'읽는 중' 북스탠드", desc: '펼친 책을 세워 두는 오크 스탠드' },
  { cat: 'DESK', name: '데스크 트레이', desc: '책갈피·펜·안경을 한자리에' },
  { cat: 'READ', name: '세이지 캔버스 북커버', desc: '펜 루프가 달린 코튼 캔버스 커버' },
  { cat: 'READ', name: '북파우치', desc: '책과 펜, 책갈피를 같이 넣는 파우치' },
  { cat: 'NOTE', name: '필사 노트 A5', desc: '만년필도 비치지 않는 내지' },
  { cat: 'NOTE', name: '문장 엽서 · 포스터', desc: '책상 앞에 붙여 두는 문장' }
];

window.ODOK_FREE_SHIP = null; // 무료배송 기준 금액이 정해지면 숫자로 넣으세요 (예: 30000)
