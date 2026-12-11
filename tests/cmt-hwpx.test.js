// 코멘트 카드 hwpx 채우기(js/cmt-hwpx.js). JSZip은 저장소 밖(C:/클코/가경T 과제 검사 시스템/2026_보관/04_서버_백업/cmtdict/node_modules)에서 불러온다.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const JSZip = require(process.env.CMT_JSZIP || 'C:/클코/가경T 과제 검사 시스템/2026_보관/04_서버_백업/cmtdict/node_modules/jszip');
const H = require('../js/cmt-hwpx.js');

const TPL = fs.readFileSync(path.join(__dirname, '../assets/cmt-card-template.hwpx'));
const mk = n => Array.from({ length: n }, (_, i) => ({ cls: '화언반', name: '학생' + (i + 1), text: '글' + (i + 1), date: '2026.11.30' }));
async function section(cards) {
  const blob = await H.buildHwpx(TPL, cards, JSZip, { type: 'nodebuffer' });
  const z = await JSZip.loadAsync(blob);
  return { z, xml: await z.file('Contents/section0.xml').async('string') };
}
const outerTables = xml => { let d = 0, n = 0; for (const m of xml.matchAll(/<(\/?)hp:tbl\b[^>]*?(\/?)>/g)) { if (m[1]) d--; else if (!m[2]) { if (d === 0) n++; d++; } } return n; };

test('카드 4장: 자리표시자가 모두 바뀌고 반복 단위 표시가 없다', async () => {
  const { xml } = await section(mk(4));
  assert.doesNotMatch(xml, /\{\{/);
  assert.doesNotMatch(xml, /CC_UNIT/);
  for (let i = 1; i <= 4; i++) { assert.match(xml, new RegExp('<hp:t>학생' + i + '</hp:t>')); assert.match(xml, new RegExp('<hp:t>글' + i + '</hp:t>')); }
  assert.strictEqual(outerTables(xml), 1);
});

test('특수 문자는 XML로 이스케이프한다', async () => {
  const { xml } = await section([{ cls: 'A&B', name: '<이름>', text: '1 < 2 & "따옴표"', date: '2026.11.30' }]);
  assert.match(xml, /<hp:t>A&amp;B<\/hp:t>/);
  assert.match(xml, /<hp:t>&lt;이름&gt;<\/hp:t>/);
  assert.match(xml, /1 &lt; 2 &amp; /);
});

test('카드 3장이면 4번째 칸은 비운다', async () => {
  const { xml } = await section(mk(3));
  assert.doesNotMatch(xml, /\{\{/);
  assert.strictEqual((xml.match(/<hp:t>2026\.11\.30<\/hp:t>/g) || []).length, 3);
});

test('카드 9장이면 쪽 표가 3개이고, 그림 개체 id가 겹치지 않는다', async () => {
  const { xml } = await section(mk(9));
  assert.strictEqual(outerTables(xml), 3);
  assert.match(xml, /<hp:t>학생9<\/hp:t>/);
  const ids = [...xml.matchAll(/<hp:pic\b[^>]*?\sid="(\d+)"/g)].map(m => m[1]).filter(v => v !== '0');
  assert.strictEqual(new Set(ids).size, ids.length);
});

test('글의 줄바꿈은 공백 한 칸으로 바꾼다', async () => {
  const { xml } = await section([{ cls: 'x', name: 'y', text: '첫 줄\n둘째 줄', date: 'd' }]);
  assert.match(xml, /<hp:t>첫 줄 둘째 줄<\/hp:t>/);
});

test('틀의 다른 파일(그림, 목록)은 그대로 들어간다', async () => {
  const { z } = await section(mk(1));
  assert.ok(z.file('BinData/image1.jpg'));
  assert.ok(z.file('Contents/content.hpf'));
  assert.ok(z.file('mimetype'));
});
