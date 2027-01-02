// 확신 표시(○ △ ×): 저장 글과 집계, 켜진 반 점검
const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/conf.js');

test('적은 표시가 시트 글로 갔다가 그대로 돌아온다', () => {
  const conf = { 28: '○', 27: '○', 29: '△', 30: '×', 31: '안 풂' };
  assert.strictEqual(C.encode(conf), '○ 27, 28 | △ 29 | × 30 | 안 풂 31');
  assert.deepStrictEqual(C.decode(C.encode(conf)), conf);
});

test('빈 값과 표시 안 함은 null이다', () => {
  assert.strictEqual(C.decode(''), null);
  assert.strictEqual(C.decode(undefined), null);
  assert.strictEqual(C.decode(C.NONE), null);
});

test('표시별 틀린 수, ○인데 틀린 번호, △ ×인데 맞은 번호를 센다', () => {
  const t = C.tally({ 1: '○', 2: '○', 3: '△', 4: '×', 5: '안 풂' }, ['2', ' 4', '5']);
  assert.deepStrictEqual(t.rows, { '○': { n: 2, wrong: 1 }, '△': { n: 1, wrong: 0 }, '×': { n: 1, wrong: 1 } });
  assert.deepStrictEqual(t.sureWrong, ['2']);
  assert.deepStrictEqual(t.unsureRight, ['3']);
  assert.deepStrictEqual(t.skipped, ['5']);
  assert.strictEqual(C.summary(t), '○ 2문항 중 1개 틀림 | △ 1문항 중 0개 틀림 | × 1문항 중 1개 틀림');
});

test('고3 수능 정규반, 고2 수능반, MEXX 화법과 언어 두 반에만 켜져 있다', () => {
  global.window = {};
  require('../data/courses.js');
  const on = global.window.COURSE_LIST.filter(c => c.confidence).map(c => c.id).sort();
  assert.deepStrictEqual(on, ['y27-mexx-h2-suneung', 'y27-mexx-hwaeon', 'y27-mexx-winter-hwaeon', 'y27-oreum-go3', 'y27-oreum-h2-suneung']);
});

test('선택선지 글에서 순번을 교재 번호로 바꾼다', () => {
  assert.deepStrictEqual(C.names('문학 33번[3]:①, 문학 29번[10]:모름, 독서 27번[12]:①'), { 3:'문학 33번', 10:'문학 29번', 12:'독서 27번' });
  assert.deepStrictEqual(C.names(''), {});
});
