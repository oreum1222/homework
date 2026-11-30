// 조교피드백 feedback 글 조각 합치기/나누기(서버 TaParts.js와 같은 함수)
const test = require('node:test');
const assert = require('node:assert');
const { taCompose_, taSplit_ } = require('../../gas_hwsys_pull/TaParts.js');

const HEAD = '[11/22에 배부한 숙제, 11/29 검사] ';

test('카드 글만 있으면 손코멘트만 붙는다', () => {
  assert.strictEqual(taCompose_({ head: HEAD, status: '', card: '나다 숙제 다 해왔네요!' }),
    '[11/22에 배부한 숙제, 11/29 검사] 손코멘트: 나다 숙제 다 해왔네요!');
});

test('검사 현황과 카드 글이 둘 다 있으면 / 로 잇는다', () => {
  assert.strictEqual(taCompose_({ head: HEAD, status: '부분', card: '좋아요!' }),
    '[11/22에 배부한 숙제, 11/29 검사] 검사 현황: 부분 / 손코멘트: 좋아요!');
});

test('검사 현황만 있으면 손코멘트 칸이 없다', () => {
  assert.strictEqual(taCompose_({ head: HEAD, status: '숙제 안 함', card: '' }),
    '[11/22에 배부한 숙제, 11/29 검사] 검사 현황: 숙제 안 함');
});

test('나누기는 합치기의 역이다', () => {
  for (const x of [
    { head: HEAD, status: '', card: '나다 숙제 다 해왔네요!' },
    { head: HEAD, status: '부분', card: '좋아요! / 다음 주에도' },
    { head: HEAD, status: '숙제 안 함', card: '' },
  ]) assert.deepStrictEqual(taSplit_(taCompose_(x)), x);
});

test('지금 시트에 있는 실제 형식을 나눈다', () => {
  const s = '[11/8에 배부한 숙제, 11/15 검사] 검사 현황: 부분 / 손코멘트: 3-1주차는 한 세트 빼고 다 풀어 옴.';
  assert.deepStrictEqual(taSplit_(s), { head: '[11/8에 배부한 숙제, 11/15 검사] ', status: '부분', card: '3-1주차는 한 세트 빼고 다 풀어 옴.' });
});

test('머리표 없는 옛 글은 통째로 카드 글로 본다', () => {
  assert.deepStrictEqual(taSplit_('다 풀어옴. 표는 안 채움.'), { head: '', status: '', card: '다 풀어옴. 표는 안 채움.' });
});

const { taStatusText_, obsPlan_ } = require('../../gas_hwsys_pull/TaParts.js');

test('I4 검사 현황: 조교가 고른 상태 문장은 새 상태로 바뀌고, 가경T가 쓴 검사 현황은 지킨다', () => {
  assert.strictEqual(taStatusText_('결석', '숙제지를 안 가져옴'), '숙제지를 안 가져옴');
  assert.strictEqual(taStatusText_('결석', ''), '');
  assert.strictEqual(taStatusText_('', '결석'), '결석');
  assert.strictEqual(taStatusText_('12월 6일까지 끝내기로 약속', '결석'), '12월 6일까지 끝내기로 약속');
});

// 관찰체크 시트 행: [courseId, name, key, kw, cat, week, ts, by]
const R = (week, by, key) => ['h', '가나다', key || 'K', '', '', week, '', by];
const Q = o => Object.assign({ courseId: 'h', name: '가나다', key: 'K', kw: '', cat: '' }, o);
test('I7 주차별 켜기: 같은 주차 행이 없을 때만 추가', () => {
  assert.strictEqual(obsPlan_([R('10', '조교')], Q({ week: '11', on: 1, perWeek: 1, by: '조교' })).append.length, 1);
  assert.strictEqual(obsPlan_([R('11', '조교')], Q({ week: '11', on: 1, perWeek: 1, by: '조교' })).append.length, 0);
});
test('I7 주차별 끄기: 그 주차의 조교 행만 지우고 가경T 행은 남긴다', () => {
  const rows = [R('11', '조교'), R('11', '가경T'), R('10', '조교')];
  assert.deepStrictEqual(obsPlan_(rows, Q({ week: '11', on: 0, perWeek: 1, by: '조교' })).del, [0]);
});
test('I7 예전 경로 끄기: 그 문장의 행을 모두 지운다(다른 문장은 그대로)', () => {
  const rows = [R('11', '조교'), R('10', '가경T'), R('9', '조교', 'X')];
  assert.deepStrictEqual(obsPlan_(rows, Q({ week: '11', on: 0, by: '가경T' })).del, [0, 1]);
});
test('I7 예전 경로 켜기: 다른 주차 조교 행이 있어도 이번 주차 행을 추가한다', () => {
  assert.strictEqual(obsPlan_([R('10', '조교')], Q({ week: '11', on: 1, by: '가경T' })).append.length, 1);
  assert.strictEqual(obsPlan_([R('11', '가경T')], Q({ week: '11', on: 1, by: '가경T' })).append.length, 0);
});
