// 조교 체크 문구 사전(data/cmt-dict.json) 형식 점검
const test = require('node:test');
const assert = require('node:assert');
const D = require('../data/cmt-dict.json');
const OBS = require('../data/observ-dict.json');

const items = D.groups.flatMap(g => g.items.map(i => Object.assign({ group: g.id }, i)));
const obsKeys = new Set();
OBS.categories.forEach(c => c.subs.forEach(s => s.items.forEach(it => obsKeys.add('kw:' + c.cat + '|' + it.kw))));

test('묶음은 common과 반별 묶음이 있고 문구가 있다', () => {
  const ids = D.groups.map(g => g.id);
  for (const id of ['common', 'hwaeon', 'suneung']) assert.ok(ids.includes(id), id);
  assert.ok(items.length >= 30);
});

test('문구 id는 모두 다르다', () => {
  assert.strictEqual(new Set(items.map(i => i.id)).size, items.length);
});

test('라벨은 20자 이내, 문장은 마침표, 느낌표, 물음표로 끝난다', () => {
  for (const i of items) {
    assert.ok(i.label && i.label.length <= 20, i.id + ' 라벨 ' + i.label);
    assert.match(i.text, /[.!?]$/, i.id);
  }
});

test('가운뎃점, 학생 실명 같은 고정 이름, 피할 낱말이 없다', () => {
  for (const i of items) {
    assert.doesNotMatch(i.text + i.label, /·/, i.id);
    assert.doesNotMatch(i.text, /[가-힣]{2,3}(학생|이가|이는)/, i.id);
    assert.doesNotMatch(i.text, /가려|가리는|리듬|반가웠|짝이 되는|판단이 갈|숙제 범위를 채우|습관이 자라|지켜 내/, i.id);
  }
});

test('짝 관찰 문장 키가 있으면 가정통신문 관찰 문장 사전에 실제로 있다', () => {
  for (const i of items) if (i.obsKey) assert.ok(obsKeys.has(i.obsKey), i.id + ' → ' + i.obsKey);
});

test('반별로 쓸 묶음이 정해져 있다', () => {
  assert.deepStrictEqual(D.courseGroups['hanti-dan-h2-hwaeon2'], ['common', 'hwaeon']);
  assert.deepStrictEqual(D.courseGroups['hanti-dan-h2-suneung'], ['common', 'suneung']);
  for (const gs of Object.values(D.courseGroups)) for (const g of gs) assert.ok(D.groups.some(x => x.id === g), g);
});
