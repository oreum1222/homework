// 코멘트 작성 탭(js/cmt-tab.js)의 순수 함수: 주차 머리표, 카드 날짜, 기본 주차, 체크 바뀐 것
const test = require('node:test');
const assert = require('node:assert');
const T = require('../js/cmt-tab.js');

const W = [
  { week: 11, date: '11/29(일)', releaseDate: '2026-11-22' },
  { week: 10, date: '11/22(일)', releaseDate: '2026-11-15' },
  { week: 12, date: '12/6(일)', releaseDate: '2026-11-29' },
];

test('머리표: 배부일과 검사일', () => {
  assert.strictEqual(T.headFor(W[0]), '[11/22에 배부한 숙제, 11/29 검사] ');
  assert.strictEqual(T.headFor({ week: 3, date: '9/13(일)' }), '[9/13 검사] ');
});

test('카드 날짜: 검사일을 YYYY.MM.DD로(연도는 배부일에서)', () => {
  assert.strictEqual(T.cardDate(W[0], new Date(2026, 0, 1)), '2026.11.29');
  assert.strictEqual(T.cardDate({ week: 1, date: '' }, new Date(2026, 11, 1)), '2026.12.01');
  assert.strictEqual(T.cardDate({ week: 1, date: '1/3(일)', releaseDate: '2026-12-27' }, new Date(2027, 0, 3)), '2027.01.03');
});

test('기본 주차: 오늘 검사하는 주차, 없으면 지난 것 가운데 가장 최근', () => {
  assert.strictEqual(T.defaultWeek(W, new Date(2026, 10, 29)), 11);
  assert.strictEqual(T.defaultWeek(W, new Date(2026, 11, 2)), 11);
  assert.strictEqual(T.defaultWeek(W, new Date(2026, 11, 6)), 12);
  assert.strictEqual(T.defaultWeek(W, new Date(2026, 0, 1)), 12);   // 모두 미래면 가장 큰 주차
});

test('체크 바뀐 것: 켠 것과 끈 것을 나눈다', () => {
  assert.deepStrictEqual(T.checkDiff(['c01', 'c02'], ['c02', 'c03']), { on: ['c03'], off: ['c01'] });
  assert.deepStrictEqual(T.checkDiff([], []), { on: [], off: [] });
});

test('반 짧은 이름', () => {
  assert.strictEqual(T.clsLabel('hanti-dan-h2-hwaeon2', '화법과언어(연합반)'), '화언반');
  assert.strictEqual(T.clsLabel('hanti-dan-h2-suneung', 'x'), '수능반');
  assert.strictEqual(T.clsLabel('go3-regular', 'x'), '고3 정규반');
  assert.strictEqual(T.clsLabel('new-course', '새 반 [모집]'), '새 반');
});

test('I1 월별 강좌는 학생 페이지와 같은 합성 주차((월 순서+1)*100+주차)를 쓴다', () => {
  const c = { months: [{ key: 'm6', month: '6월', weeks: [{ week: 2, date: '6/14' }] }, { key: 'm7', month: '7월', weeks: [{ week: 2, date: '7/12' }] }] };
  const w = T.flatWeeks(c);
  assert.deepStrictEqual(w.map(x => x.week), [102, 202]);
  assert.strictEqual(w[1]._month, '7월');
  assert.deepStrictEqual(T.flatWeeks({ weeks: [{ week: 11 }] }).map(x => x.week), [11]);
});

test('I2 덮어쓰기 확인: 불러온 뒤 서버 저장 시각이 바뀌었으면 쓰는 사람과 상관없이 묻는다', () => {
  assert.strictEqual(T.needConfirm('2026-12-01T10:00:00', '2026-12-01T10:05:00'), true);
  assert.strictEqual(T.needConfirm('', '2026-12-01T10:05:00'), true);
  assert.strictEqual(T.needConfirm('2026-12-01T10:05:00', '2026-12-01T10:05:00'), false);
  assert.strictEqual(T.needConfirm('', ''), false);
});

test('I3 저장 중에 고친 글은 저장된 것으로 치지 않는다', () => {
  const sent = { text: 'a', checks: ['c1'], free: '', status: '' };
  assert.strictEqual(T.sameAsSent(sent, { text: 'a', checks: ['c1'], free: '', status: '' }), true);
  assert.strictEqual(T.sameAsSent(sent, { text: 'ab', checks: ['c1'], free: '', status: '' }), false);
  assert.strictEqual(T.sameAsSent(sent, { text: 'a', checks: ['c1', 'c2'], free: '', status: '' }), false);
});

test('I5 관찰 체크 바뀐 것은 문구가 아니라 관찰 문장 키 단위로 센다', () => {
  const items = { c06: { obsKey: 'O' }, s12: { obsKey: 'O' }, c01: { obsKey: 'P' }, c05: { obsKey: '' } };
  const look = id => items[id];
  assert.deepStrictEqual(T.obsDiff(['c06', 's12'], ['c06'], look), { on: [], off: [] });
  assert.deepStrictEqual(T.obsDiff(['s12'], ['c06'], look), { on: [], off: [] });
  assert.deepStrictEqual(T.obsDiff(['c06'], ['c01', 'c05'], look), { on: ['P'], off: ['O'] });
});
