// 코멘트 작성 탭(2026-12-01): 제출 기록 고르기 + 학생에게 주는 카드용 자동 문구(조교 손코멘트 말투).
// 브라우저에서는 전역 CmtCompose, node 시험에서는 require. 학생 데이터는 넣지 않는다(공개 저장소).
(function (root) {
  'use strict';
  var norm = function (s) { return String(s || '').replace(/[\s\[\]（）()｛｝{}]/g, ''); };
  var base = function (s) { return String(s || '').replace(/[\(（][^\)）]*[\)）]/g, '').replace(/[\s\[\]｛｝{}]/g, ''); };
  var given = function (full) { var b = base(full); return b.length >= 3 ? b.slice(1) : b; };
  function hasJong(w) { var c = String(w || '').slice(-1).charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; }
  function nick(full) { var g = given(full); return hasJong(g) ? g + '이' : g; }

  // rows: [{name, courseId, week, solve(0~100|null), ts}], q: {cid, week, name, rosterNames}
  function pickRecord(rows, q) {
    var same = (rows || []).filter(function (r) { return String(r.courseId) === String(q.cid) && Number(r.week) === Number(q.week); });
    var mine = same.filter(function (r) { return norm(r.name) === norm(q.name); });
    if (!mine.length) {
      var b = base(q.name), dup = (q.rosterNames || []).filter(function (n) { return base(n) === b; }).length > 1;
      if (!dup) mine = same.filter(function (r) { return base(r.name) === b; });
    }
    if (!mine.length) return null;
    return mine.slice().sort(function (a, c) {
      var d = (Number(c.solve) || 0) - (Number(a.solve) || 0);
      return d !== 0 ? d : String(c.ts || '').localeCompare(String(a.ts || ''));
    })[0];
  }

  // rec: {total(푼 문항), correct, wrongN, rate, doneRate, areaStat:{영역:{total,wrong}}, wrongDetails}, ctx: {name, gridTotal, prevRate}
  function autoText(rec, ctx) {
    var n = nick(ctx.name), grid = Number(ctx.gridTotal) || Number(rec.total) || 0, solved = Number(rec.total) || 0, ok = Number(rec.correct) || 0;
    var out = [];
    if (grid && solved >= grid) out.push(n + ' 이번 숙제 ' + grid + '문항을 모두 풀어 ' + ok + '문항을 맞혔네요!');
    else out.push(n + ' 이번 숙제 ' + grid + '문항 가운데 ' + solved + '문항을 풀어 ' + ok + '문항을 맞혔어요.');
    var rate = Number(rec.rate);
    if (ctx.prevRate != null && !isNaN(rate) && rate - Number(ctx.prevRate) >= 5) out.push('지난 숙제보다 정답률이 올랐어요. 정말 잘했어요!');
    else if (rate >= 90) out.push('정답률이 아주 높아요. 정말 잘했어요!');
    var worst = null;
    Object.keys(rec.areaStat || {}).forEach(function (a) { var w = Number(rec.areaStat[a].wrong) || 0; if (w >= 2 && (!worst || w > worst.w)) worst = { a: a, w: w }; });
    if (worst) out.push('틀린 문항은 ' + worst.a + ' 영역에 많았으니, 해설을 보며 이 부분을 한 번 더 정리해 두면 좋습니다.');
    if (grid && solved < grid) out.push('남은 ' + (grid - solved) + '문항도 다음 검사 전까지 마저 풀어 옵시다.');
    else if (!worst) out.push('틀린 문항은 왜 틀렸는지 한 줄씩 적어 두면 다음에 같은 실수를 줄일 수 있습니다.');
    return out.join(' ');
  }

  var STATUS = {
    undone: function (n) { return n + ' 이번 숙제는 검사 때까지 풀어 오지 못했네요. 약속한 날까지 꼭 마무리해서 검사받읍시다.'; },
    forgot: function (n) { return n + ' 숙제는 했는데 오늘 숙제지를 가져오지 않았네요. 숙제 검사 프로그램으로 결과를 꼭 제출해 주세요.'; },
    absent: function (n) { return n + ' 오늘 수업에 오지 못해서 숙제 검사를 하지 못했어요. 숙제 검사 프로그램으로 결과를 제출해 주세요.'; },
    outOfRange: function (n) { return n + ' 이번 숙제는 시험 범위가 달라서 검사 대상이 아니에요.'; }
  };
  var STATUS_LABEL = { undone: '숙제 안 함', forgot: '숙제지를 안 가져옴', absent: '결석', outOfRange: '시험 범위 아님' };
  function statusText(status, ctx) { var f = STATUS[status]; return f ? f(nick(ctx.name)) : ''; }

  // parts: {auto, checks:[{text}], free}, ctx: {name}
  function assemble(parts, ctx) {
    var n = nick(ctx.name), full = base(ctx.name);
    var pieces = [parts.auto].concat((parts.checks || []).map(function (c) { return c.text; })).concat([parts.free]);
    var seen = {}, sents = [];
    pieces.forEach(function (p) {
      String(p || '').replace(/\{애칭\}/g, n).split(/(?<=[.!?])\s+/).forEach(function (s) {
        s = s.trim(); if (!s || seen[s]) return; seen[s] = 1; sents.push(s);
      });
    });
    var t = sents.join(' ').replace(/\s*·\s*/g, ', ').replace(/\s{2,}/g, ' ');
    if (full) { var first = t.indexOf(full); if (first >= 0) t = t.slice(0, first + full.length) + t.slice(first + full.length).split(full).join(n); }
    return t;
  }

  // 문자 발송 분류(missing|incomplete|done)에 조교가 그 주차에 고른 상태 반영. t.canSend=false(번호, 동의 없음)면 체크하지 않음.
  //  분류는 옮기지 않는다: 「검사 미응답」 문구가 안 함, 안 가져옴, 결석에 모두 맞고, 「숙제 미완료」 문구(과제 해결 정도 #{완수율})는 제출 없는 학생에게 맞지 않음(검토 I9).
  function applyStatus(t, status) {
    if (status === 'outOfRange') return { group: t.group, checked: false };
    return { group: t.group, checked: t.checked };
  }
  var api = { applyStatus: applyStatus, pickRecord: pickRecord, nick: nick, autoText: autoText, statusText: statusText, STATUS_LABEL: STATUS_LABEL, assemble: assemble, _base: base, _norm: norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CmtCompose = api;
})(this);
