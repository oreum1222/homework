// 가정통신문 관찰 체크의 주차 흐름 분류(2026-12-01). 1주차엔 성실했는데 3주차엔 밀린 학생을 한 덩어리 특징으로 뭉뚱그리지 않으려고.
//  rows: [{key, week}] (관찰체크 시트, week ''은 주차 없는 예전 체크), weeks: 가정통신문 기간의 주차 번호들
//  kind: steady(최근 주차 포함 두 주차 이상, 또는 기간이 한 주차) | new(최근 주차에만) | faded(최근엔 없고 첫 주차나 여러 주차에) | once(최근 아닌 중간 한 주차) | undated
(function (root) {
  'use strict';
  function timeline(rows, weeks) {
    var ws = (weeks || []).map(Number).filter(function (n) { return !isNaN(n); }).sort(function (a, b) { return a - b; });
    var inRange = {}; ws.forEach(function (w) { inRange[w] = 1; });
    var first = ws[0], last = ws[ws.length - 1], by = {}, order = [];
    (rows || []).forEach(function (r) {
      var k = String(r.key || ''); if (!k) return;
      if (!by[k]) { by[k] = { key: k, weeks: [], undated: false }; order.push(k); }
      var w = String(r.week == null ? '' : r.week).trim();
      if (w === '' || (r.by && String(r.by) !== '조교')) { by[k].undated = true; return; }   // 가경T가 직접 한 체크는 주차 흐름에 넣지 않음(가정통신문 탭 week 값이 주차 번호가 아니던 적이 있음)
      w = Number(w); if (inRange[w] && by[k].weeks.indexOf(w) < 0) by[k].weeks.push(w);
    });
    var out = [];
    order.forEach(function (k) {
      var x = by[k]; x.weeks.sort(function (a, b) { return a - b; });
      var n = x.weeks.length, hasLast = x.weeks.indexOf(last) >= 0, kind;
      if (!n) { if (!x.undated) return; kind = 'undated'; }
      else if (hasLast) kind = (n >= 2 || ws.length === 1) ? 'steady' : 'new';
      else kind = x.undated ? 'undated' : ((n >= 2 || x.weeks[0] === first) ? 'faded' : 'once');   // 가경T가 직접 체크했으면 본문에 남김
      out.push({ key: k, weeks: x.weeks, kind: kind });
    });
    return out;
  }
  var api = { timeline: timeline };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CmtObs = api;
})(this);
