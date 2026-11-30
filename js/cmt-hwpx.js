// 코멘트 카드 한글 파일(hwpx) 만들기. 틀: assets/cmt-card-template.hwpx(학생 정보 없음)
//  1쪽 표 자리표시자 {{CLS1}}~{{TEXT4}}, 반복 단위 문단 <!--CC_UNIT_START-->…<!--CC_UNIT_END--> 안 {{UCLS1}}~{{UTEXT4}}.
(function (root) {
  'use strict';
  var xesc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var clean = function (c, k) {
    if (!c) return '';
    var v = k === 'NAME' ? String(c.name || '').replace(/[\(（][^\)）]*[\)）]/g, '').trim() : k === 'CLS' ? c.cls : k === 'DATE' ? c.date : String(c.text || '').replace(/\s*\r?\n\s*/g, ' ');
    return xesc(v);
  };
  function fillPage(xml, cards4, prefix) {
    return xml.replace(new RegExp('\\{\\{' + (prefix || '') + '(CLS|NAME|DATE|TEXT)([1-4])\\}\\}', 'g'), function (_, k, i) { return clean(cards4[Number(i) - 1], k); });
  }
  // 반복 단위를 복제할 때 개체 id가 겹치지 않게 k번째 복제본의 id, instid에 더하기
  function renumber(xml, k) {
    return xml.replace(/<hp:(pic|rect|container|tbl|ellipse|line)\b[^>]*>/g, function (tag) {
      return tag.replace(/\s(id|instid)="(\d+)"/g, function (m, a, n) { n = Number(n); return n ? ' ' + a + '="' + (n + k * 100003) + '"' : m; });
    });
  }
  function buildSection(sec, cards) {
    var s = sec.indexOf('<!--CC_UNIT_START-->'), e = sec.indexOf('<!--CC_UNIT_END-->');
    if (s < 0 || e < 0) throw new Error('틀에 반복 단위 표시가 없습니다');
    var unit = sec.slice(s + '<!--CC_UNIT_START-->'.length, e);
    var head = fillPage(sec.slice(0, s), (cards || []).slice(0, 4), ''), tail = sec.slice(e + '<!--CC_UNIT_END-->'.length);
    var more = '';
    for (var i = 4, k = 1; i < (cards || []).length; i += 4, k++) more += renumber(fillPage(unit, cards.slice(i, i + 4), 'U'), k);
    return head + more + tail;
  }
  // tpl: ArrayBuffer|Uint8Array|Buffer, JSZip 생성자, opt.type: 'blob'(브라우저 기본)|'nodebuffer'
  function buildHwpx(tpl, cards, JSZip, opt) {
    opt = opt || {};
    return JSZip.loadAsync(tpl).then(function (z) {
      return z.file('Contents/section0.xml').async('string').then(function (sec) {
        z.file('Contents/section0.xml', buildSection(sec, cards));
        var mt = z.file('mimetype'); if (mt) return mt.async('uint8array').then(function (b) { z.file('mimetype', b, { compression: 'STORE' }); return z; });
        return z;
      });
    }).then(function (z) { return z.generateAsync({ type: opt.type || 'blob', compression: 'DEFLATE', mimeType: 'application/hwp+zip' }); });
  }
  var api = { fillPage: fillPage, renumber: renumber, buildSection: buildSection, buildHwpx: buildHwpx };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CmtHwpx = api;
})(this);
