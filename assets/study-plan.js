/* 수능 공부 일정 계산. 화면과 상관없는 계산만 들어 있습니다.
   입력: 과목 자료(STUDY, tools/study.py가 만듦), 설정(쉬는 요일·과목·시간·쉬는 날)
   출력: 날짜별 할 일. 할 일의 id는 내용에 붙어 있어서, 쉬는 날을 넣어 일정이 밀려도 체크한 기록은 유지됩니다. */
(function (root) {
  'use strict';
  var START = '2026-12-21', EXAM = '2027-11-18';
  /* 첫 주는 성탄절에 쉬고 일요일에 공부 */
  var FIXED_OFF = { '2026-12-25': true, '2026-12-27': false };
  var OTHERS = ['korean', 'english', 'science', 'society'];
  /* 한 주의 공부하는 날 순서대로, 수학과 함께 할 과목 */
  var PAIRS = [['korean', 'science'], ['english', 'society'], ['korean', 'science'], ['english', 'society'], ['korean', 'english'], ['science', 'society']];
  var MOCK_MIN = { korean: 80, english: 70, science: 40, society: 40 };

  function toDate(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2], 12); }
  function toStr(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function add(s, n) { var d = toDate(s); d.setDate(d.getDate() + n); return toStr(d); }
  function diff(a, b) { return Math.round((toDate(b) - toDate(a)) / 864e5); }
  function dow(s) { return toDate(s).getDay(); }
  function monday(s) { return add(s, -((dow(s) + 6) % 7)); }

  function defaults() { return { rest: 0, on: { korean: true, english: true, science: true, society: true }, min: 40, off: {} }; }
  function isOff(s, st) {
    if (Object.prototype.hasOwnProperty.call(st.off || {}, s)) return !!st.off[s];
    if (Object.prototype.hasOwnProperty.call(FIXED_OFF, s)) return FIXED_OFF[s];
    return dow(s) === st.rest;
  }
  function studyDays(from, to, st) {
    var out = [];
    for (var s = from; s <= to; s = add(s, 1)) if (!isOff(s, st)) out.push(s);
    return out;
  }

  /* ---------- 수학 ---------- */
  var T = function (unit, title, detail) { return { unit: unit, title: title, detail: detail }; };
  var WEEK0 = [
    T('', '2027학년도 수능 실전', '공통과 확률과 통계 30문항을 100분 안에 풀어요. 문항마다 걸린 시간을 적어 두세요.'),
    T('', '수능 시험지 분석', '틀린 문제와 찍은 문제를 시간제한 없이 다시 풀고 실수·시간·개념·발상으로 나눠요.'),
    T('', '2027학년도 9월 모의평가 실전', '공통과 확률과 통계를 100분 안에 풀어요.'),
    T('', '9월 모의평가 분석', '같은 방법으로 원인을 나누고 오답 노트에 넣어요.'),
    T('', '2028학년도 예시문항 실전', '새 시험과 같은 구성이에요. 100분을 지켜요.'),
    T('', '약점 단원 3개 정하기', '세 시험의 오답을 모아 수학 단원마다 자신감을 표시해요.')
  ];
  var A_MAIN = [
    T('count', '분류 기준 세우기', '합의 법칙과 곱의 법칙, 순열과 조합 복습. 풀기 전에 기준을 한 줄로 적어요.'),
    T('count', '중복순열', '자릿수 문제와 함수의 개수까지 풀어요.'),
    T('count', '같은 것이 있는 순열', '순서가 정해진 문자, 최단 경로 문제를 풀어요.'),
    T('count', '중복조합', '정수해의 개수로 바꾸는 연습을 해요.'),
    T('count', '중복조합의 조건 바꾸기', '자연수 조건, 홀짝 조건, 부등식 조건을 다뤄요.'),
    T('count', '함수의 개수와 이항정리', '크기 조건이 있는 함수의 개수를 유형별로 정리해요.'),
    T('prob', '확률의 뜻과 덧셈정리', '분모와 분자를 같은 기준으로 세요.'),
    T('prob', '여사건', '‘적어도’가 나오는 문제를 모아 풀어요.'),
    T('prob', '조건부확률', '표로 정리해서 풀어요.'),
    T('prob', '독립과 종속', '배반과 독립의 차이를 설명해 봐요.'),
    T('prob', '독립시행', '점수가 바뀌는 게임 문제를 풀어요.'),
    T('prob', '경우의 수와 확률 백지 정리', '두 단원의 공식과 쓰는 조건을 백지에 적고 빠진 곳을 채워요.')
  ];
  var A_SUB = [
    T('limit', '좌극한과 우극한', '그래프에서 극한값을 읽어요.'), T('limit', '극한값 계산', '인수분해, 유리화, 최고차항 비교를 연습해요.'),
    T('limit', '미정계수 정하기', '0이 되는 조건을 이유까지 적어요.'), T('limit', '다항함수 정하기', '무한대 조건과 한 점의 조건을 함께 써요.'),
    T('limit', '극한의 대소 관계와 도형', '길이와 넓이를 식으로 옮겨요.'), T('limit', '함수의 연속', '연속의 세 조건을 확인해요.'),
    T('limit', '구간별 함수의 연속', '미지수가 있는 문제를 풀어요.'), T('limit', '곱한 함수의 연속', '0이 되어야 하는 값을 찾아요.'),
    T('limit', '합성함수와 그래프', '안쪽 함수가 다가가는 방향을 봐요.'), T('limit', '사잇값 정리', '실근이 있다고 말할 수 있는 조건을 확인해요.'),
    T('limit', '극한과 연속 4점 문제', '쉬운 4점 문제로 마무리해요.'), T('limit', '극한과 연속 백지 정리', '정의와 조건을 빈 종이에 적어요.')
  ];
  var B_MAIN = [
    T('diff', '미분계수의 정의', '변형된 극한식에서 미분계수를 찾아요.'), T('diff', '도함수와 곱의 미분', '계산을 정확하고 빠르게 해요.'),
    T('diff', '미분가능성', '구간별 함수와 절댓값 함수를 다뤄요.'), T('diff', '접선의 방정식', '곡선 위의 점, 기울기, 곡선 밖의 점을 나눠 풀어요.'),
    T('diff', '증가·감소와 극값', '도함수의 부호표를 그려요.'), T('diff', '삼차함수의 개형', '대칭과 2:1 비율을 확인해요.'),
    T('diff', '사차함수의 개형', '극값 개수에 따라 나눠 그려요.'), T('diff', '방정식의 실근 개수', '그래프와 직선의 교점으로 바꿔요.'),
    T('diff', '부등식과 속도·가속도', '항상 성립하는 조건을 최솟값으로 바꿔요.'), T('diff', '미분 4점 문제', '조건을 그래프로 옮기는 연습을 해요.'),
    T('integ', '부정적분과 정적분 계산', '적분상수와 대입 부호를 확인해요.'), T('integ', '정적분의 성질', '우함수, 기함수, 평행이동을 써요.'),
    T('integ', '상수 구간의 정적분', '정적분을 문자 하나로 두고 풀어요.'), T('integ', '위끝이 x인 정적분', '대입과 미분, 두 가지를 해요.'),
    T('integ', '넓이', '부호가 바뀌는 구간을 나눠요.'), T('integ', '두 곡선 사이의 넓이', '넓이가 같은 조건을 정적분으로 바꿔요.'),
    T('integ', '속도와 거리', '위치의 변화량과 움직인 거리를 구분해요.'), T('integ', '적분 4점 문제', '미분과 적분이 섞인 문제를 풀어요.')
  ];
  var B_SUB = [
    T('stat', '확률변수와 확률분포', '확률의 합이 1이라는 조건을 먼저 써요.'), T('stat', '평균과 분산', '표를 만들어 계산해요.'), T('stat', 'aX+b의 평균과 분산', '공식을 유도해 봐요.'),
    T('count', '경우의 수 유지', '조건이 두 개 이상인 문제 3개를 풀어요.'), T('stat', '이항분포', '평균과 분산에서 n과 p를 구해요.'), T('stat', '정규분포', '대칭을 그림으로 확인해요.'),
    T('stat', '표준화', '서로 다른 정규분포를 비교해요.'), T('count', '경우의 수 유지', '함수의 개수 문제 3개를 풀어요.'), T('stat', '이항분포와 정규분포', '언제 바꿔 쓸 수 있는지 확인해요.'),
    T('stat', '표본평균의 분포', '모집단과 표본평균을 나눠 적어요.'), T('stat', '모평균의 추정', '신뢰구간의 길이와 n의 관계를 봐요.'), T('prob', '확률 유지', '조건부확률 문제 3개를 풀어요.'),
    T('stat', '표본비율', '새로 들어온 내용이에요. 교과서 예제부터 풀어요.'), T('stat', '모비율의 추정', '신뢰구간을 직접 유도해 봐요.'), T('stat', '통계 4점 문제', '정규분포 곡선을 그리며 풀어요.'),
    T('count', '경우의 수 유지', '중복조합 문제 3개를 풀어요.'), T('prob', '확률 유지', '독립시행 문제 3개를 풀어요.'), T('stat', '통계 백지 정리', '공식과 쓰는 조건을 적어요.')
  ];
  var C_MAIN = [
    T('explog', '거듭제곱근과 지수', '실수인 제곱근의 개수를 나눠 세요.'), T('explog', '로그의 성질', '밑의 변환과 조건을 확인해요.'), T('explog', '지수함수와 로그함수의 그래프', '점근선과 대칭을 표시해요.'),
    T('explog', '방정식과 부등식', '치환한 문자의 범위를 먼저 적어요.'), T('explog', '그래프 위의 점과 정수 조건', '개수를 세는 문제를 풀어요.'), T('explog', '지수·로그 4점 문제', '예시문항의 가장 어려운 문제가 이 단원에서 나왔어요.'),
    T('trig', '호도법과 삼각함수의 성질', '각을 바꿔 쓰는 연습을 해요.'), T('trig', '삼각함수의 그래프', '최대, 최소, 주기를 읽어요.'), T('trig', '삼각방정식과 부등식', '대칭으로 해의 합을 구해요.'),
    T('trig', '사인법칙', '외접원이 나오는 문제를 풀어요.'), T('trig', '코사인법칙과 넓이', '원에 내접하는 사각형을 다뤄요.'), T('trig', '도형 4점 문제', '보조선을 긋는 이유를 적어요.'),
    T('seq', '등차수열과 등비수열', '합의 최대·최소를 다뤄요.'), T('seq', '합과 일반항', '첫째항을 따로 확인해요.'), T('seq', '여러 가지 합', '지워지는 꼴을 찾아요.'),
    T('seq', '귀납적으로 정의된 수열', '직접 나열하고 반복을 찾아요.'), T('seq', '거꾸로 추적하기', '나뭇가지를 그려 모든 경우를 봐요.'), T('seq', '수열 4점 문제', '절댓값과 부호 조건을 다뤄요.')
  ];
  var D_MAIN = [
    T('', '전범위 시험 1회', '안 풀어 본 평가원 시험지를 100분 안에 풀어요.'), T('', '시험 분석', '원인을 나누고 오답 노트에 넣어요.'),
    T('', '약점 단원 보충', '자신감이 낮은 단원의 개념과 쉬운 4점 문제를 다시 풀어요.'), T('', '전범위 시험 2회', '목표는 90점 이상이에요.'),
    T('', '시험 분석', '1회와 같은 까닭으로 틀린 문제가 있는지 봐요.'), T('', '세 과목 백지 정리', '단원마다 핵심을 한 장씩 적어요.')
  ];
  D_MAIN[2].weak = true;

  var ROUND1 = [['explog', 6], ['trig', 5], ['seq', 6], ['limit', 4], ['diff', 8], ['integ', 6], ['count', 5], ['prob', 4], ['stat', 4]];
  var ROUND2 = [['explog', 4], ['trig', 3], ['seq', 4], ['limit', 3], ['diff', 5], ['integ', 3], ['count', 3], ['prob', 3], ['stat', 2]];
  var NORDER = ['explog', 'diff', 'count', 'seq', 'integ', 'prob', 'trig', 'diff', 'count', 'explog', 'limit', 'stat'];

  function rounds(table, names, label, detail) {
    var out = [];
    table.forEach(function (r) {
      for (var i = 1; i <= r[1]; i++) out.push(T(r[0], label + ' · ' + names[r[0]] + ' (' + i + '/' + r[1] + ')', detail));
    });
    return out;
  }

  function build(STUDY, settings) {
    var st = settings || defaults(), days = {}, names = {};
    STUDY.units.math.forEach(function (u) { names[u.id] = u.title; });
    function push(date, t) { (days[date] = days[date] || []).push(t); }
    function task(id, subj, it, min) { return { id: id, subj: subj, unit: it.unit || '', title: it.title, detail: it.detail || '', min: min, weak: !!it.weak }; }
    /* 하루에 하나씩 차례로 놓고, 쉬는 날이 많아 넘치면 뒤에서부터 하나씩 더 얹음. 남는 날은 filler */
    function lay(dates, items, prefix, subj, min, filler) {
      if (!dates.length) return;
      var slots = dates.map(function () { return []; });
      items.forEach(function (it, i) {
        var t = task(prefix + (i + 1), subj, it, it.min || min);
        if (i < dates.length) slots[i].push(t);
        else slots[dates.length - 1 - ((i - dates.length) % dates.length)].push(t);
      });
      if (filler) for (var j = items.length; j < dates.length; j++) slots[j].push(task(prefix + 'f' + (j + 1), subj, filler, min));
      dates.forEach(function (d, i) { slots[i].forEach(function (t) { push(d, t); }); });
    }
    var sd = function (a, b) { return studyDays(a, b, st); };
    var CATCH = T('', '밀린 것 정리', '못 한 단원이 없으면 자신감이 낮은 단원을 다시 봐요.'); CATCH.weak = true;

    lay(sd('2026-12-21', '2026-12-27'), WEEK0, 'm0-', 'math', 150);
    lay(sd('2026-12-28', '2027-01-10'), A_MAIN, 'ma-', 'math', 90, CATCH);
    lay(sd('2026-12-28', '2027-01-10'), A_SUB, 'mas-', 'math', 60);
    lay(sd('2027-01-11', '2027-01-31'), B_MAIN, 'mb-', 'math', 90, CATCH);
    lay(sd('2027-01-11', '2027-01-31'), B_SUB, 'mbs-', 'math', 60);
    lay(sd('2027-02-01', '2027-02-21'), C_MAIN, 'mc-', 'math', 120, CATCH);
    sd('2027-02-01', '2027-02-21').forEach(function (d) { push(d, task('mcs-' + d, 'math', T('count', '경우의 수 2문제', '감을 잃지 않게 매일 풀어요.'), 30)); });
    lay(sd('2027-02-22', '2027-02-28'), D_MAIN, 'md-', 'math', 150, CATCH);
    lay(sd('2027-03-01', '2027-04-25'), rounds(ROUND1, names, '기출 1회독', '2022~2027학년도 수능과 6·9월 모의평가에서 이 단원 11~12문항. 첫 줄을 왜 그렇게 썼는지 한 문장으로 적어요.'), 'me-', 'math', 100, CATCH);
    lay(sd('2027-04-26', '2027-05-30'), rounds(ROUND2, names, '기출 2회독', '4점 문제만 8문항. 힌트 없이 풀이를 말로 설명해요.'), 'mf-', 'math', 100, CATCH);
    lay(sd('2027-05-31', '2027-06-06'), [
      T('', '6월 모의평가 대비 실전 1회', '10시 30분에 시작해 100분을 지켜요.'), T('', '실전 1회 분석', '시간을 많이 쓴 문항을 먼저 봐요.'), T('', '실전 2회', '1회전 50분, 2회전 35분, 검산 15분으로 나눠요.'),
      T('', '실전 2회 분석', '원인별로 나눠 오답 노트에 넣어요.'), T('', '오답 다시 풀기', '아직 졸업하지 못한 문제를 모아 풀어요.'), T('', '시험 전 점검', '공식과 실수 목록을 읽고 일찍 쉬어요.')
    ], 'mg-', 'math', 120, CATCH);

    /* 여기부터는 주마다 같은 흐름. 공부하는 날이 줄면 중요도(p)가 낮은 것부터 빠짐 */
    function weekly(from, to, make) {
      var w = 0;
      for (var m = monday(from); m <= to; m = add(m, 7), w++) {
        var ds = sd(m < from ? from : m, add(m, 6) > to ? to : add(m, 6));
        var items = make(w, m);
        items.forEach(function (it, i) { it.key = i + 1; });
        while (items.length > ds.length) {
          var low = 0;
          for (var i = 1; i < items.length; i++) if (items[i].p >= items[low].p) low = i;
          items.splice(low, 1);
        }
        items.forEach(function (it, i) { push(ds[i], task('mw-' + m + '-' + it.key, 'math', it, it.min)); });
      }
    }
    function P(p, min, unit, title, detail, weak) { var t = T(unit, title, detail); t.p = p; t.min = min; t.weak = !!weak; return t; }
    var n = 0;
    function nset(p) { var u = NORDER[n++ % NORDER.length]; return P(p, 100, u, '고난도 문제 · ' + names[u], '4점 N제 5~6문항(준고난도 4, 고난도 1~2). 한 문제를 25분 넘게 붙잡았다면 해설은 막힌 줄까지만 봐요.'); }
    weekly('2027-06-07', '2027-08-29', function () {
      return [nset(3), nset(4), P(5, 100, '', 'EBS 연계 교재', '수능특강과 수능완성에서 4점과 처음 보는 꼴만 골라 풀어요.'), nset(6), P(2, 120, '', '모의고사 분석과 약점 보충', '지난 모의고사에서 잃은 점수를 단원별로 되짚어요.', true), P(1, 100, '', '실전 모의고사', '10시 30분에 시작해 100분 동안 풀고 채점해요.')];
    });
    weekly('2027-08-30', '2027-10-17', function (w) {
      return [P(1, 100, '', '실전 모의고사', '10시 30분에 시작해요.'), P(2, 100, '', '모의고사 분석', '푼 시간만큼 분석해요.'), P(3, 100, '', '실전 모의고사', '2분 안에 방향이 안 보이면 넘겨요.'), P(4, 100, '', '모의고사 분석', '넘긴 문항의 판단이 맞았는지 봐요.'),
        w % 2 ? P(5, 100, '', '실전 모의고사', '이번 주 세 번째 시험이에요. 검산 15분을 꼭 남겨요.') : P(5, 100, '', '약점 단원 보충', '자신감이 낮은 단원의 기출 4점을 다시 풀어요.', true), P(6, 100, '', '오답 정리', '이번 주 오답을 모아 다시 풀어요.')];
    });
    weekly('2027-10-18', '2027-11-07', function () {
      return [P(1, 100, '', '실전 모의고사', '수능과 같은 시간에 풀어요.'), P(2, 100, '', '모의고사 분석', '실수 목록을 새로 고쳐요.'), P(5, 100, '', '최근 3년 기출 4점', '2025~2027학년도 평가원 4점 문제를 다시 풀어요.'), P(3, 100, '', '실전 모의고사', '검산 순서를 똑같이 지켜요.'), P(4, 100, '', '모의고사 분석', '새로운 풀이보다 확실한 풀이를 골라요.'), P(6, 100, '', '오답 노트 전체 복습', '졸업하지 못한 문제만 풀어요.')];
    });
    weekly('2027-11-08', '2027-11-14', function () {
      return [P(1, 100, '', '마지막 실전 모의고사', '결과보다 시간 배분을 확인해요.'), P(2, 100, '', '모의고사 분석', '실수 목록을 완성해요.'), P(3, 100, '', '최근 3년 기출 4점', '풀이를 말로 설명해요.'), P(5, 100, '', '최근 3년 기출 4점', '막히는 문제가 없는지 봐요.'), P(4, 90, '', '공식과 실수 목록', '백지에 한 번에 적어요.'), P(6, 90, '', '오답 노트 마지막 복습', '마지막으로 남은 문제를 봐요.')];
    });
    lay(sd('2027-11-15', '2027-11-17'), [T('', '가볍게 손 풀기', '풀어 본 시험지에서 3점과 쉬운 4점을 풀어요. 새 고난도 문제는 풀지 않아요.'), T('', '공식과 실수 목록 읽기', '백지에 한 번 적고 끝내요.'), T('', '준비물 챙기고 일찍 쉬기', '수험표, 신분증, 시계를 챙겨요.')], 'mz-', 'math', 60);

    /* ---------- 나머지 과목 ---------- */
    function subjectDays(from, to) {
      var map = { korean: [], english: [], science: [], society: [] };
      for (var m = monday(from); m <= to; m = add(m, 7)) {
        sd(m < from ? from : m, add(m, 6) > to ? to : add(m, 6)).forEach(function (d, i) { (PAIRS[i] || []).forEach(function (k) { if (st.on[k]) map[k].push(d); }); });
      }
      return map;
    }
    var p1 = subjectDays('2026-12-28', '2027-02-28'), p2 = subjectDays('2027-03-01', '2027-06-06'), p3 = subjectDays('2027-06-07', '2027-11-14');
    OTHERS.forEach(function (k) {
      var U = STUDY.units[k], N = U.length;
      var R1 = [['개념', '핵심 정리를 읽고 교과서나 기본서로 빈 곳을 채워요.'], ['확인', '아래 확인 문제와 기본 문제를 풀고 자신감을 표시해요.'], ['다시 보기', '안 보고 핵심을 말해 본 뒤 틀린 곳만 봐요.']];
      var R2 = [['기출·유형 문제', '이 단원 문제를 시간을 재고 풀어요.'], ['틀린 까닭 찾기', '고른 선지와 답의 근거를 한 줄씩 적어요.'], ['어려운 문제', '틀리기 쉬운 문제만 모아 풀어요.']];
      p1[k].forEach(function (d, i) { var u = U[i % N], r = R1[Math.min(2, Math.floor(i / N))]; push(d, task(k + '-a' + i, k, T(u.id, u.title + ' · ' + r[0], r[1]), st.min)); });
      var c = 0;
      p2[k].forEach(function (d, i) {
        if (i % 6 === 5) { push(d, task(k + '-b' + i, k, T('', '실전 1회', MOCK_MIN[k] + '분 안에 풀고 바로 채점해요.'), MOCK_MIN[k])); return; }
        var u = U[c % N], r = R2[Math.min(2, Math.floor(c / N))]; c++;
        push(d, task(k + '-b' + i, k, T(u.id, u.title + ' · ' + r[0], r[1]), st.min));
      });
      p3[k].forEach(function (d, i) {
        var t = [T('', '실전 1회', MOCK_MIN[k] + '분 안에 풀고 바로 채점해요.'), T('', '실전 분석', '틀린 문제의 근거를 찾고 오답 노트에 넣어요.'), T('', '약점 단원 보충', '자신감이 낮은 단원을 다시 봐요.')][i % 3];
        t.weak = i % 3 === 2;
        push(d, task(k + '-c' + i, k, t, i % 3 ? st.min : MOCK_MIN[k]));
      });
    });

    /* 오답 다시 풀기: 첫 주 뒤 공부하는 날마다 */
    sd('2026-12-28', '2027-11-14').forEach(function (d) { push(d, task('r-' + d, 'review', T('', '오답 다시 풀기', '오늘 돌아온 오답을 먼저, 없으면 이번 주에 틀린 문제를 백지에서 풀어요.'), d < '2027-03-01' ? 30 : 20)); });
    return days;
  }

  function phaseOf(STUDY, s) { for (var i = 0; i < STUDY.phases.length; i++) if (s >= STUDY.phases[i].from && s <= STUDY.phases[i].to) return STUDY.phases[i]; return null; }

  root.StudyPlan = { START: START, EXAM: EXAM, build: build, defaults: defaults, isOff: isOff, add: add, diff: diff, dow: dow, monday: monday, toStr: toStr, toDate: toDate, phaseOf: phaseOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.StudyPlan;
})(typeof window !== 'undefined' ? window : globalThis);
