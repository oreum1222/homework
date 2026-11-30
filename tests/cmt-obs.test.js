// 관찰 체크 주차 흐름 분류(js/cmt-obs.js)
const test = require('node:test');
const assert = require('node:assert');
const O = require('../js/cmt-obs.js');

const rows = [
  { key: 'A', week: '9' }, { key: 'A', week: '10' }, { key: 'A', week: '11' },
  { key: 'B', week: '9' },
  { key: 'C', week: '11' },
  { key: 'D', week: '10' },
  { key: 'E', week: '' },            // 주차 없는 예전 체크(가경T 직접)
];
const byKey = l => Object.fromEntries(l.map(x => [x.key, x]));

test('기간 주차 전부에 있으면 꾸준(steady), 앞에만 있으면 사라짐(faded), 최근에만 새로 나오면 new, 중간 한 번이면 once', () => {
  const t = byKey(O.timeline(rows, [9, 10, 11]));
  assert.strictEqual(t.A.kind, 'steady');
  assert.strictEqual(t.B.kind, 'faded');
  assert.strictEqual(t.C.kind, 'new');
  assert.strictEqual(t.D.kind, 'once');
  assert.deepStrictEqual(t.A.weeks, [9, 10, 11]);
});

test('주차 없는 예전 체크는 undated로 따로 둔다', () => {
  assert.strictEqual(byKey(O.timeline(rows, [9, 10, 11])).E.kind, 'undated');
});

test('기간 밖 주차는 세지 않는다', () => {
  const t = byKey(O.timeline([{ key: 'A', week: '5' }, { key: 'A', week: '11' }], [9, 10, 11]));
  assert.strictEqual(t.A.kind, 'new');
  assert.deepStrictEqual(t.A.weeks, [11]);
});

test('주차가 하나뿐인 기간에서는 그 주차에 있으면 steady', () => {
  assert.strictEqual(byKey(O.timeline([{ key: 'A', week: '11' }], [11])).A.kind, 'steady');
});

test('같은 key, 같은 주차가 두 번 있어도 한 번으로 센다', () => {
  assert.deepStrictEqual(byKey(O.timeline([{ key: 'A', week: '9' }, { key: 'A', week: '9' }], [9, 10])).A.weeks, [9]);
});

test('I6 가경T가 직접 한 체크(by가 조교 아님)는 주차 흐름에 넣지 않고 undated로', () => {
  const t = byKey(O.timeline([{ key: 'A', week: '3', by: '가경T' }, { key: 'B', week: '9', by: '조교' }], [9, 10, 11]));
  assert.strictEqual(t.A.kind, 'undated');
  assert.strictEqual(t.B.kind, 'faded');
});

test('I6 가경T가 직접 체크한 문장은 조교 기록이 예전(faded)이어도 본문에 남도록 undated', () => {
  const t = byKey(O.timeline([{ key: 'A', week: '9', by: '조교' }, { key: 'A', week: '11', by: '가경T' }], [9, 10, 11]));
  assert.strictEqual(t.A.kind, 'undated');
});
