// 코멘트 작성 탭: 제출 기록 고르기와 학생용 자동 문구(js/cmt-compose.js)
const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/cmt-compose.js');

test('같은 주차에 두 번 낸 기록은 해결도가 높은 하나만 고른다', () => {
  const rows = [
    { name: '가나다', courseId: 'h', week: 11, solve: 50, ts: '2026-11-29T01:59' },
    { name: '가나다', courseId: 'h', week: 11, solve: 100, ts: '2026-11-29T01:00' },
    { name: '가나다', courseId: 'h', week: 10, solve: 100, ts: '2026-11-22T01:00' },
  ];
  const r = C.pickRecord(rows, { cid: 'h', week: 11, name: '가나다', rosterNames: ['가나다'] });
  assert.strictEqual(r.solve, 100);
  assert.strictEqual(r.week, 11);
});

test('해결도가 같으면 늦게 낸 기록을 고른다', () => {
  const rows = [
    { name: '가나다', courseId: 'h', week: 11, solve: 100, ts: '2026-11-29T01:59', tag: 'a' },
    { name: '가나다', courseId: 'h', week: 11, solve: 100, ts: '2026-11-29T02:00', tag: 'b' },
  ];
  assert.strictEqual(C.pickRecord(rows, { cid: 'h', week: 11, name: '가나다', rosterNames: ['가나다'] }).tag, 'b');
});

test('괄호 구분자가 다르면 기본 이름으로 찾되, 명단에 같은 기본 이름이 둘이면 찾지 않는다', () => {
  const rows = [{ name: '라마밤', courseId: 's', week: 13, solve: 100, ts: '1' }];
  assert.ok(C.pickRecord(rows, { cid: 's', week: 13, name: '라마밤(가고)', rosterNames: ['라마밤(가고)'] }));
  assert.strictEqual(C.pickRecord(rows, { cid: 's', week: 13, name: '라마밤(가고)', rosterNames: ['라마밤(가고)', '라마밤(나고)'] }), null);
});

test('다른 반, 다른 주차 기록은 고르지 않는다', () => {
  const rows = [{ name: '하나리', courseId: 'h', week: 13, solve: 100, ts: '1' }];
  assert.strictEqual(C.pickRecord(rows, { cid: 's', week: 13, name: '하나리', rosterNames: ['하나리'] }), null);
  assert.strictEqual(C.pickRecord(rows, { cid: 'h', week: 12, name: '하나리', rosterNames: ['하나리'] }), null);
});

test('애칭: 받침 없으면 이름, 받침 있으면 이름+이, 괄호는 뺀다', () => {
  assert.strictEqual(C.nick('하나리'), '나리');
  assert.strictEqual(C.nick('라마밤(가고)'), '마밤이');
  assert.strictEqual(C.nick('사아잔(다고)'), '아잔이');
});

const FULL = { total: 34, correct: 33, wrongN: 1, rate: 97, doneRate: 100,
  areaStat: { '문법 요소': { total: 23, wrong: 0 }, '국어의 변화': { total: 11, wrong: 1 } }, wrongDetails: [{ no: 26, label: '수능 4번', area: '국어의 변화' }] };

test('다 푼 학생 자동 문구: 문항 수와 맞힌 수, 합니다체 문장, 느낌표, 가운뎃점 없음', () => {
  const t = C.autoText(FULL, { name: '마바사', gridTotal: 34 });
  assert.match(t, /34문항/);
  assert.match(t, /33문항/);
  assert.match(t, /바사/);
  assert.match(t, /니다\./);
  assert.match(t, /!/);
  assert.doesNotMatch(t, /·/);
});

test('덜 푼 학생 자동 문구: 남은 문항 수를 말한다', () => {
  const t = C.autoText({ total: 32, correct: 26, wrongN: 6, rate: 81, doneRate: 85,
    areaStat: { '음운 변화': { total: 2, wrong: 2 }, '문법 요소': { total: 20, wrong: 3 } }, wrongDetails: [] }, { name: '자차카', gridTotal: 34 });
  assert.match(t, /32문항/);
  assert.match(t, /남은 2문항/);
  assert.match(t, /문법 요소/);   // 틀린 수가 가장 많은 영역
});

test('지난 주차보다 정답률이 5 이상 오르면 그 말을 한다', () => {
  assert.match(C.autoText(FULL, { name: '마바사', gridTotal: 34, prevRate: 80 }), /지난/);
  assert.doesNotMatch(C.autoText(FULL, { name: '마바사', gridTotal: 34, prevRate: 95 }), /지난/);
});

test('상태 문구', () => {
  assert.match(C.statusText('forgot', { name: '파하가' }), /가져오지/);
  assert.match(C.statusText('undone', { name: '거너던' }), /너던이/);
  assert.match(C.statusText('absent', { name: '더러머' }), /수업/);
  assert.match(C.statusText('outOfRange', { name: '버서어' }), /범위/);
  assert.strictEqual(C.statusText('', { name: '버서어' }), '');
});

test('잇기: 애칭 치환, 같은 문장 한 번만, 성 붙은 이름은 많아야 한 번, 가운뎃점은 쉼표로', () => {
  const t = C.assemble({ auto: '하나리 학생, 다 풀었네요!', checks: [{ text: '{애칭} 오답 이유까지 적었네요!' }, { text: '{애칭} 오답 이유까지 적었네요!' }, { text: '하나리 학생은 인물·배경 표시가 좋아요.' }], free: '다음 주에도 파이팅!' }, { name: '하나리' });
  assert.strictEqual((t.match(/하나리/g) || []).length, 1);
  assert.strictEqual((t.match(/오답 이유까지/g) || []).length, 1);
  assert.match(t, /나리 오답 이유까지/);
  assert.match(t, /인물, 배경/);
  assert.match(t, /다음 주에도 파이팅!$/);
});

test('I9 문자 분류: 조교 상태로 분류를 옮기지 않고(문구가 맞지 않음), 시험 범위 아님만 발송 체크를 푼다', () => {
  assert.deepStrictEqual(C.applyStatus({ group: 'done', checked: false }, 'undone'), { group: 'done', checked: false });
  assert.deepStrictEqual(C.applyStatus({ group: 'missing', checked: true }, 'forgot'), { group: 'missing', checked: true });
  assert.deepStrictEqual(C.applyStatus({ group: 'incomplete', checked: true }, 'absent'), { group: 'incomplete', checked: true });
  assert.deepStrictEqual(C.applyStatus({ group: 'missing', checked: true }, 'outOfRange'), { group: 'missing', checked: false });
  assert.deepStrictEqual(C.applyStatus({ group: 'done', checked: false }, ''), { group: 'done', checked: false });
});
