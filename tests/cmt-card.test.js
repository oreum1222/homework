// 코멘트 카드 그리기(js/cmt-card.js) — 쪽 나누기와 카드 HTML
const test = require('node:test');
const assert = require('node:assert');
const K = require('../js/cmt-card.js');

const mk = n => Array.from({ length: n }, (_, i) => ({ cls: '화언반', name: '학생' + i, text: '글', date: '2026.11.30' }));

test('한 쪽에 4명씩 나눈다', () => {
  assert.deepStrictEqual(K.paginate(mk(9)).map(p => p.length), [4, 4, 1]);
  assert.deepStrictEqual(K.paginate(mk(4)).map(p => p.length), [4]);
  assert.deepStrictEqual(K.paginate([]), []);
});

test('카드 HTML은 글을 이스케이프한다', () => {
  const h = K.cardHTML({ cls: '수능반', name: '가나다', text: '<script>alert(1)</script> & 좋아요', date: '2026.11.30' });
  assert.doesNotMatch(h, /<script>/);
  assert.match(h, /&lt;script&gt;/);
  assert.match(h, /&amp; 좋아요/);
});

test('날짜는 받은 그대로, 이름 칸은 괄호 구분자를 뺀다', () => {
  const h = K.cardHTML({ cls: '수능반', name: '라마밤(가고)', text: '글', date: '2026.11.30' });
  assert.match(h, /2026\.11\.30/);
  assert.match(h, />라마밤</);
  assert.doesNotMatch(h, /가고/);
});

test('반 이름과 줄바꿈이 들어간다', () => {
  const h = K.cardHTML({ cls: '고3 정규반', name: '사아자', text: '첫 줄\n둘째 줄', date: '2026.11.30' });
  assert.match(h, /고3 정규반/);
  assert.match(h, /첫 줄<br>둘째 줄/);
});

test('글자 크기 고르기: 넘치면 줄이고, 최소에서도 넘치면 overflow', () => {
  // measure(size) → 글 높이(px). 칸 높이 100.
  const fit1 = K.pickSize(s => s * 8, 100, { max: 11, min: 8.5, step: 0.5 });
  assert.deepStrictEqual(fit1, { size: 11, overflow: false });
  const fit2 = K.pickSize(s => s * 10, 100, { max: 11, min: 8.5, step: 0.5 });
  assert.deepStrictEqual(fit2, { size: 10, overflow: false });
  const fit3 = K.pickSize(s => s * 20, 100, { max: 11, min: 8.5, step: 0.5 });
  assert.deepStrictEqual(fit3, { size: 8.5, overflow: true });
});
