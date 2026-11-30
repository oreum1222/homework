// 대시보드 「코멘트 작성」 탭(2026-12-01). 조교가 주차별로 학생 코멘트를 쓰고, 카드로 인쇄하고, 조교피드백 시트에 저장한다.
// 대시보드 전역 함수(hwFetch, val, jparse, esc, rosterActiveJS, smsSolveOf, isTestName, pwDoneRate, smsReloadRoster)와 var 전역(SMS, NL_TAFB)을 쓴다.
// let/const 전역(SCRIPT_URL, COURSES, ALL_DATA)은 window에 없으므로 대시보드가 window.CMT_ENV = {url(), courses(), data()}로 넘긴다.
// 학생 데이터는 서버에서만 받는다(이 파일에 학생 정보 없음).
(function (root) {
  'use strict';
  // ── 순수 함수(node 시험) ──
  function md(s) { var m = String(s || '').match(/(\d{1,2})\/(\d{1,2})/); return m ? { m: +m[1], d: +m[2] } : null; }
  function headFor(w) {
    var c = md(w && w.date), r = (w && w.releaseDate) ? String(w.releaseDate).match(/^\d{4}-(\d{2})-(\d{2})/) : null;
    var cs = c ? c.m + '/' + c.d : '';
    if (r) return '[' + (+r[1]) + '/' + (+r[2]) + '에 배부한 숙제, ' + cs + ' 검사] ';
    return cs ? '[' + cs + ' 검사] ' : '';
  }
  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
  function weekDate(w, today) {
    var c = md(w && w.date); if (!c) return null;
    var y = today.getFullYear(), r = (w && w.releaseDate) ? String(w.releaseDate).match(/^(\d{4})-(\d{2})/) : null;
    if (r) { y = +r[1]; if (c.m < +r[2]) y += 1; }
    return new Date(y, c.m - 1, c.d);
  }
  function cardDate(w, today) {
    var d = weekDate(w, today) || today;
    return d.getFullYear() + '.' + p2(d.getMonth() + 1) + '.' + p2(d.getDate());
  }
  function defaultWeek(weeks, today) {
    var t = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime(), best = null, bestT = -Infinity, maxW = null;
    (weeks || []).forEach(function (w) {
      if (maxW == null || w.week > maxW) maxW = w.week;
      var d = weekDate(w, today); if (!d) return; var x = d.getTime();
      if (x <= t && x > bestT) { bestT = x; best = w.week; }
    });
    return best != null ? best : maxW;
  }
  function checkDiff(before, after) {
    var a = new Set(before || []), b = new Set(after || []);
    return { on: (after || []).filter(function (x) { return !a.has(x); }), off: (before || []).filter(function (x) { return !b.has(x); }) };
  }
  var CLS = { 'hanti-dan-h2-hwaeon2': '화언반', 'hanti-dan-h2-suneung': '수능반', 'go3-regular': '고3 정규반' };
  function clsLabel(cid, name) { return CLS[cid] || String(name || cid).replace(/\s*[\[(（].*$/, '').trim(); }
  // 월별 강좌는 학생 페이지(index.html loadWeek)와 같은 합성 주차 (월 순서+1)*100+주차
  function flatWeeks(c) {
    var out = (c.weeks || []).map(function (w) { return Object.assign({}, w); });
    (c.months || []).forEach(function (m, mi) { (m.weeks || []).forEach(function (w) { out.push(Object.assign({}, w, { week: (mi + 1) * 100 + w.week, _month: m.month, _origWeek: w.week })); }); });
    return out;
  }
  // 불러온 뒤 서버 카드 저장 시각이 바뀌었으면(누가 썼든) 덮어쓰기 전에 묻는다
  function needConfirm(loadedTs, serverTs) { return !!serverTs && String(serverTs) !== String(loadedTs || ''); }
  function sameAsSent(sent, cur) { return sent.text === cur.text && sent.free === cur.free && sent.status === cur.status && JSON.stringify(sent.checks) === JSON.stringify(cur.checks); }
  // 관찰 체크 바뀐 것: 문구 id가 아니라 obsKey 단위(같은 관찰 문장에 짝지은 문구가 둘일 수 있음)
  function obsDiff(before, after, look) {
    var ks = function (ids) { var s = {}; (ids || []).forEach(function (id) { var it = look(id); if (it && it.obsKey) s[it.obsKey] = 1; }); return s; };
    var a = ks(before), b = ks(after);
    return { on: Object.keys(b).filter(function (k) { return !a[k]; }), off: Object.keys(a).filter(function (k) { return !b[k]; }) };
  }
  var pure = { flatWeeks: flatWeeks, needConfirm: needConfirm, sameAsSent: sameAsSent, obsDiff: obsDiff, headFor: headFor, cardDate: cardDate, defaultWeek: defaultWeek, checkDiff: checkDiff, clsLabel: clsLabel };
  if (typeof module !== 'undefined' && module.exports) { module.exports = pure; return; }

  // ── 브라우저 ──
  var G = root;
  var ENV = function () { return G.CMT_ENV || { url: function () { return G.SCRIPT_URL; }, courses: function () { return G.COURSES || []; }, data: function () { return G.ALL_DATA || []; } }; };
  var CMT = G.CMT = { cid: '', week: null, weeks: [], list: [], sel: null, dict: null, grid: {}, tafb: [], by: '' };
  var STATUS_OPTS = [['', '제출 기록대로'], ['undone', '숙제 안 함'], ['forgot', '숙제지 안 가져옴'], ['absent', '결석'], ['outOfRange', '시험 범위 아님']];
  var $ = function (id) { return document.getElementById(id); };
  var e = function (s) { return G.esc ? G.esc(s) : String(s == null ? '' : s); };
  var LS = { get: function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (x) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (x) {} }, del: function (k) { try { localStorage.removeItem(k); } catch (x) {} } };
  var dkey = function (nm) { return 'cmtDraft|' + CMT.cid + '|' + CMT.week + '|' + nm; };
  function post(params) {
    var body = Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&');
    return G.hwFetch(ENV().url(), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }, body: body }).then(function (r) { return r.json(); });
  }
  function courseWeeks(c) { return flatWeeks(c); }
  function loadDict() { return CMT.dict ? Promise.resolve(CMT.dict) : fetch('data/cmt-dict.json?t=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) { CMT.dict = d; return d; }); }
  function loadTafb() { return post({ action: 'taFeedback' }).then(function (d) { CMT.tafb = Array.isArray(d) ? d : (d.rows || d.data || []); return CMT.tafb; }); }
  function gridTotal(w) {
    if (!w || !w.file) return Promise.resolve(null);
    if (CMT.grid[w.file] != null) return Promise.resolve(CMT.grid[w.file]);
    return fetch(w.file + '?t=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
      var n = 0; (d.sections || []).forEach(function (s) { n += (s.questions || []).length; }); CMT.grid[w.file] = n || null; return CMT.grid[w.file];
    }).catch(function () { return null; });
  }
  function dictItems() {
    var d = CMT.dict; if (!d) return [];
    var gs = d.courseGroups[CMT.cid] || d.courseGroups._default || ['common'];
    return d.groups.filter(function (g) { return gs.indexOf(g.id) >= 0; });
  }
  function itemById(id) { var out = null; (CMT.dict ? CMT.dict.groups : []).forEach(function (g) { g.items.forEach(function (i) { if (i.id === id) out = i; }); }); return out; }
  function normRows() {
    return (ENV().data() || []).map(function (r) {
      return { name: G.val(r, 'name', '이름').trim(), courseId: G.val(r, 'courseId', '수업ID'), week: parseInt(G.val(r, 'week', '주차'), 10) || 0, solve: G.smsSolveOf(r), ts: G.val(r, 'timestamp', '제출시각'), raw: r };
    }).filter(function (x) { return x.name && !G.isTestName(x.name); });
  }
  function recFrom(r) {
    var pw = { solveRate: (function () { var v = String(G.val(r, '과제해결정도', '과제해결정도')).replace('%', '').trim(); return v === '' ? null : parseFloat(v); })(),
      doneLabel: G.val(r, '완수상태', '완수상태'), studyDiag: G.jparse(G.val(r, 'studyDiagJson', 'studyDiagJson')) || [] };
    return { total: parseInt(G.val(r, '총문항', '총문항'), 10) || 0, correct: parseInt(G.val(r, '맞은개수', '맞은개수'), 10) || 0, wrongN: parseInt(G.val(r, '틀린개수', '틀린개수'), 10) || 0,
      rate: parseFloat(G.val(r, '정답률', '정답률')) || 0, doneRate: G.pwDoneRate ? G.pwDoneRate(pw) : null,
      areaStat: G.jparse(G.val(r, 'areaStatJson', 'areaStatJson')) || {}, wrongDetails: G.jparse(G.val(r, 'wrongDetailsJson', 'wrongDetailsJson')) || [] };
  }

  // ── 화면 ──
  function init() {
    CMT.by = LS.get('cmtBy') || '';
    var sel = $('cmtCourse'); if (!sel) return;
    if (!sel.options.length) {
      (ENV().courses() || []).filter(function (c) { return !c.hidden && courseWeeks(c).length; }).forEach(function (c) { var o = document.createElement('option'); o.value = c.id; o.textContent = c.name; sel.appendChild(o); });
      var saved = LS.get('cmtCourse'); if (saved && [].some.call(sel.options, function (o) { return o.value === saved; })) sel.value = saved;
    }
    if ($('cmtBy')) $('cmtBy').value = CMT.by;
    if (!G.SMS || !G.SMS.loaded) { if (G.smsReloadRoster) G.smsReloadRoster(); }
    Promise.all([loadDict(), loadTafb()]).then(function () { onCourse(); }).catch(function (x) { msg('불러오기 실패: ' + x.message, true); });
  }
  function msg(t, bad) { var m = $('cmtMsg'); if (m) { m.textContent = t || ''; m.style.color = bad ? '#d68a8a' : 'var(--text-muted)'; } }
  function onCourse() {
    CMT.cid = $('cmtCourse').value; LS.set('cmtCourse', CMT.cid);
    var c = (ENV().courses() || []).find(function (x) { return x.id === CMT.cid; }) || {};
    CMT.weeks = courseWeeks(c); CMT.course = c;
    var ws = $('cmtWeek'); ws.innerHTML = '';
    CMT.weeks.slice().sort(function (a, b) { return b.week - a.week; }).forEach(function (w) { var o = document.createElement('option'); o.value = w.week; o.textContent = (w._month ? w._month + ' ' : '') + (w.date ? w.date + ' 검사 · ' : '') + (w.label || (w.week + '주차')); ws.appendChild(o); });
    var dw = defaultWeek(CMT.weeks, new Date()); if (dw != null) ws.value = dw;
    onWeek();
  }
  function onWeek() {
    CMT.week = Number($('cmtWeek').value); CMT.w = CMT.weeks.find(function (w) { return w.week === CMT.week; }) || {};
    var wait = function () { if (G.SMS && G.SMS.loaded) build(); else setTimeout(wait, 300); };
    gridTotal(CMT.w).then(function (n) { CMT.gridN = n; wait(); });
  }
  function build() {
    var roster = (G.SMS.roster || []).filter(function (r) { return String(r.courseId) === CMT.cid && G.rosterActiveJS(r) && !G.isTestName(r.name); });
    var seen = {}, names = [];
    roster.forEach(function (r) { var n = String(r.name || '').trim(); var k = n.replace(/\s/g, ''); if (n && !seen[k]) { seen[k] = 1; names.push(n); } });
    var rows = normRows();
    CMT.list = names.map(function (nm) {
      var pick = CmtCompose.pickRecord(rows, { cid: CMT.cid, week: CMT.week, name: nm, rosterNames: names });
      var prevW = null, prev = null;
      rows.forEach(function (x) { if (x.courseId === CMT.cid && x.week < CMT.week && (prevW == null || x.week > prevW)) { var p = CmtCompose.pickRecord(rows, { cid: CMT.cid, week: x.week, name: nm, rosterNames: names }); if (p) { prevW = x.week; prev = p; } } });
      var saved = CMT.tafb.find(function (t) { return t.courseId === CMT.cid && String(t.week) === String(CMT.week) && CmtCompose._norm(t.name) === CmtCompose._norm(nm); }) || null;
      var st = { name: nm, rec: pick ? recFrom(pick.raw) : null, prevRate: prev ? (parseFloat(G.val(prev.raw, '정답률', '정답률')) || null) : null,
        saved: saved, savedChecks: [], status: '', checks: [], free: '', text: '', manual: false, dirty: false, print: false, cardTs: saved ? saved.cardTs : '' };
      if (saved && saved.card) { var sc = []; try { sc = JSON.parse(saved.checks || '[]'); } catch (x) {} st.savedChecks = sc.filter(function (c) { return String(c).indexOf('free:') !== 0; }); st.free = (sc.filter(function (c) { return String(c).indexOf('free:') === 0; })[0] || 'free:').slice(5); st.checks = st.savedChecks.slice(); st.status = saved.status || ''; st.text = saved.card; st.print = true; st.manual = false; st.manual = (compose(st) !== saved.card); }   // 손으로 고친 글이면 그대로 두고, 체크로 만든 글과 같으면 체크를 바꿀 때 다시 만든다
      else if (saved && saved.status) st.status = saved.status;
      var dr = LS.get(dkey(nm)); if (dr) { var bt = dr.baseTs; delete dr.baseTs; delete dr.at; Object.assign(st, dr); st.cardTs = bt != null ? bt : st.cardTs; st.dirty = true; }   // 임시 저장은 그때 불러온 서버 시각 기준으로 덮어쓰기 확인
      if (!st.text) st.text = compose(st);
      return st;
    });
    renderList(); if (CMT.list.length) select(CMT.sel && CMT.list.some(function (s) { return s.name === CMT.sel; }) ? CMT.sel : CMT.list[0].name); else { $('cmtEdit').innerHTML = '<div class="empty">이 반, 이 주차 재원생이 없습니다.</div>'; }
    msg('재원 ' + CMT.list.length + '명 · 제출 ' + CMT.list.filter(function (s) { return s.rec; }).length + '명 · 저장 ' + CMT.list.filter(function (s) { return s.saved && s.saved.card; }).length + '명');
  }
  function autoOf(st) {
    if (st.status) return CmtCompose.statusText(st.status, { name: st.name });
    if (!st.rec) return '';
    return CmtCompose.autoText(st.rec, { name: st.name, gridTotal: CMT.gridN, prevRate: st.prevRate });
  }
  function compose(st) {
    return CmtCompose.assemble({ auto: autoOf(st), checks: st.checks.map(itemById).filter(Boolean), free: st.free }, { name: st.name });
  }
  function badge(st) {
    var b = [];
    if (st.status) b.push('<span class="cmt-b warn">' + e(CmtCompose.STATUS_LABEL[st.status] || st.status) + '</span>');
    else if (st.rec) b.push('<span class="cmt-b">' + st.rec.correct + '/' + st.rec.total + '</span>');
    else b.push('<span class="cmt-b warn">미제출</span>');
    if (st.dirty) b.push('<span class="cmt-b draft">저장 안 됨</span>'); else if (st.saved && st.saved.card) b.push('<span class="cmt-b ok">저장됨</span>');
    return b.join('');
  }
  function renderList() {
    $('cmtList').innerHTML = CMT.list.map(function (st, i) {
      return '<div class="cmt-row' + (st.name === CMT.sel ? ' on' : '') + '" onclick="CMT_UI.select(' + i + ')"><input type="checkbox" ' + (st.print ? 'checked' : '') + ' onclick="event.stopPropagation();CMT_UI.togglePrint(' + i + ',this.checked)" title="인쇄에 넣기">'
        + '<span class="cmt-nm">' + e(st.name) + '</span>' + badge(st) + '</div>';
    }).join('');
  }
  function cur() { return CMT.list.find(function (s) { return s.name === CMT.sel; }); }
  function select(x) {
    var st = typeof x === 'number' ? CMT.list[x] : CMT.list.find(function (s) { return s.name === x; }); if (!st) return;
    CMT.sel = st.name; renderList(); renderEdit();
  }
  function renderEdit() {
    var st = cur(); if (!st) return;
    var h = '<div class="cmt-h"><b>' + e(st.name) + '</b> ' + badge(st) + '</div>';
    h += '<div class="cmt-lbl">상태</div><select id="cmtStatus" onchange="CMT_UI.setStatus(this.value)">' + STATUS_OPTS.map(function (o) { return '<option value="' + o[0] + '"' + (st.status === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>';
    if (!st.rec && !st.status) h += '<div class="cmt-warn">이번 주차 제출 기록이 없습니다. 상태를 고르거나 직접 쓰세요.</div>';
    h += '<div class="cmt-lbl">① 자동 문구 <span class="sub">(제출 기록으로 만듦)</span></div><div class="cmt-auto">' + (e(autoOf(st)) || '<span class="sub">없음</span>') + '</div>';
    h += '<div class="cmt-lbl">② 체크 문구</div>' + dictItems().map(function (g) {
      return '<div class="cmt-grp"><div class="cmt-gl">' + e(g.label) + '</div>' + g.items.map(function (it) {
        return '<label class="cmt-ck" title="' + e(it.text) + '"><input type="checkbox" ' + (st.checks.indexOf(it.id) >= 0 ? 'checked' : '') + ' onchange="CMT_UI.toggleCheck(\'' + it.id + '\',this.checked)">' + e(it.label) + (it.obsKey ? ' <span class="cmt-obs" title="가정통신문 관찰 체크로 이어짐">◆</span>' : '') + '</label>';
      }).join('') + '</div>';
    }).join('');
    h += '<div class="cmt-lbl">③ 직접 쓰기 <span class="sub">(이 학생만의 한두 문장)</span></div><textarea id="cmtFree" class="cmt-area" oninput="CMT_UI.setFree(this.value)">' + e(st.free) + '</textarea>';
    h += '<div class="cmt-lbl">최종 글 <span class="sub">(카드에 찍힘, 직접 고쳐도 됩니다)</span> <button class="cmt-mini" onclick="CMT_UI.recompose()">①②③으로 다시 만들기</button></div><textarea id="cmtText" class="cmt-area big" oninput="CMT_UI.setText(this.value)">' + e(st.text) + '</textarea>';
    h += '<div class="cmt-lbl">카드 미리보기</div><div id="cmtPrev" class="cmt-prev"></div><div id="cmtOver" class="cmt-warn" style="display:none">카드에 다 들어가지 않습니다. 글을 줄여 주세요.</div>';
    h += '<div class="cmt-act"><button class="cmt-save" onclick="CMT_UI.save()">저장</button><span id="cmtSaveMsg" class="sub"></span></div>';
    $('cmtEdit').innerHTML = h; preview();
  }
  function preview() {
    var st = cur(); if (!st || !$('cmtPrev')) return;
    var host = $('cmtPrev');
    host.innerHTML = '<style>' + CmtCard.css((G.CMT_BASE || '') + 'assets/cmt-card-bg.jpg') + '</style>' + CmtCard.cardHTML({ cls: clsLabel(CMT.cid, CMT.course && CMT.course.name), name: st.name, text: st.text, date: cardDate(CMT.w, new Date()) });
    var over = CmtCard.fitAll(host); $('cmtOver').style.display = over ? '' : 'none';
  }
  function draft(st) { st.dirty = true; LS.set(dkey(st.name), { status: st.status, checks: st.checks, free: st.free, text: st.text, manual: st.manual, baseTs: st.cardTs || '', at: Date.now() }); }
  function changed(st, rebuild) { if (rebuild && !st.manual) st.text = compose(st); draft(st); var t = $('cmtText'); if (t && rebuild && !st.manual) t.value = st.text; preview(); renderList(); }
  function save(st) {
    st = st || cur(); if (!st) return Promise.resolve();
    var by = ($('cmtBy') && $('cmtBy').value.trim()) || CMT.by || '조교'; LS.set('cmtBy', by); CMT.by = by;
    var m = $('cmtSaveMsg'); if (m) m.textContent = '저장 중…'; var sent = null;
    return loadTafb().then(function () {
      var now = CMT.tafb.find(function (t) { return t.courseId === CMT.cid && String(t.week) === String(CMT.week) && CmtCompose._norm(t.name) === CmtCompose._norm(st.name); });
      if (now && needConfirm(st.cardTs, now.cardTs) && !confirm(st.name + ' 학생 코멘트를 ' + (now.cardBy || '다른 사람') + '이(가) 먼저 저장했습니다(' + now.cardTs + '). 지금 글로 덮어쓸까요?')) throw new Error('덮어쓰기 취소');
      sent = { text: st.text, checks: st.checks.slice(), free: st.free, status: st.status };
      var row = { courseId: CMT.cid, week: String(CMT.week), name: st.name, head: headFor(CMT.w), card: st.text, status: st.status, statusLabel: st.status ? CmtCompose.STATUS_LABEL[st.status] : '', checks: st.checks.concat(st.free ? ['free:' + st.free] : []), by: by };   // 직접 쓴 문장은 'free:'로 checks에 함께 보관
      return post({ action: 'taCard', rows: JSON.stringify([row]) });
    }).then(function (r) {
      if (!r || !r.ok) throw new Error((r && r.error) || '저장 실패');
      var sv = (r.saved || [])[0] || {};
      st.cardTs = sv.cardTs || st.cardTs;   // 카드 저장이 성공하면 바로 기준 시각 갱신(관찰 체크 저장이 실패해도)
      var diff = obsDiff(st.savedChecks, sent.checks, itemById), obs = [];
      diff.on.concat(diff.off).forEach(function (key) {
        var mm = key.match(/^kw:([^|]+)\|(.+)$/);
        obs.push({ courseId: CMT.cid, name: st.name, key: key, kw: mm ? mm[2] : key, cat: mm ? mm[1] : '', week: String(CMT.week), on: diff.on.indexOf(key) >= 0 ? 1 : 0, by: '조교', perWeek: 1 });
      });
      return (obs.length ? post({ action: 'observCheck', rows: JSON.stringify(obs) }) : Promise.resolve(null)).then(function () {
        st.savedChecks = sent.checks.slice(); st.saved = { card: sent.text, status: sent.status, cardTs: st.cardTs, cardBy: by }; st.print = true;
        if (sameAsSent(sent, st)) { st.dirty = false; LS.del(dkey(st.name)); if (m) m.textContent = '저장했습니다 ' + (st.cardTs || ''); }
        else { draft(st); if (m) m.textContent = '저장하는 동안 바뀐 내용이 있어 한 번 더 저장해 주세요.'; }   // 저장 중에 고친 글은 임시 저장 유지
        renderList();
        if (G.NL_TAFB) { G.NL_TAFB.at = 0; G.NL_TAFB.rows = null; G.NL_TAFB.p = null; }   // 가정통신문, 문자 발송 쪽 조교 피드백 캐시 비우기
      });
    }).catch(function (x) {
      if (m) m.innerHTML = '<span style="color:#d68a8a">' + e(x.message) + '</span> <button class="cmt-mini" onclick="CMT_UI.save()">다시 저장</button>';
    });
  }
  function selectedCards() {
    var cls = clsLabel(CMT.cid, CMT.course && CMT.course.name), dt = cardDate(CMT.w, new Date());
    return CMT.list.filter(function (s) { return s.print && s.text; }).map(function (s) { return { cls: cls, name: s.name, text: s.text, date: dt }; });
  }
  G.CMT_UI = {
    init: init, onCourse: onCourse, onWeek: onWeek, select: select,
    togglePrint: function (i, on) { CMT.list[i].print = on; },
    printAll: function (on) { CMT.list.forEach(function (s) { s.print = on && !!s.text; }); renderList(); },
    setStatus: function (v) { var st = cur(); st.status = v; changed(st, true); renderEdit(); },
    toggleCheck: function (id, on) { var st = cur(); var i = st.checks.indexOf(id); if (on && i < 0) st.checks.push(id); if (!on && i >= 0) st.checks.splice(i, 1); changed(st, true); },
    setFree: function (v) { var st = cur(); st.free = v; changed(st, true); },
    setText: function (v) { var st = cur(); st.text = v; st.manual = true; changed(st, false); },
    recompose: function () { var st = cur(); st.manual = false; changed(st, true); },
    save: function () { return save(); },
    saveAllDirty: function () { return CMT.list.filter(function (s) { return s.dirty; }).reduce(function (p, s) { return p.then(function () { return save(s); }); }, Promise.resolve()); },
    print: function () { var c = selectedCards(); if (!c.length) return alert('인쇄할 학생을 고르세요(저장된 학생은 자동으로 체크됩니다).'); CmtCard.printCards(c, { bg: (G.CMT_BASE || '') + 'assets/cmt-card-bg.jpg', title: '코멘트 카드 ' + clsLabel(CMT.cid) + ' ' + (CMT.w.date || '') }).then(function (n) { if (n > 0) alert('카드 ' + n + '장은 글이 넘쳐 잘렸을 수 있습니다. 글을 줄여 다시 인쇄해 주세요.'); }); },
    hwpx: function () {
      var c = selectedCards(); if (!c.length) return alert('내려받을 학생을 고르세요.');
      fetch('assets/cmt-card-template.hwpx').then(function (r) { return r.arrayBuffer(); }).then(function (ab) { return CmtHwpx.buildHwpx(ab, c, G.JSZip); }).then(function (blob) {
        var md0 = md(CMT.w.date), a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = '코멘트카드_' + clsLabel(CMT.cid) + '_' + (md0 ? md0.m + '월' + md0.d + '일' : '') + ' 검사.hwpx'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      }).catch(function (x) { alert('한글 파일 만들기 실패: ' + x.message); });
    },
    reload: function () { Promise.all([loadTafb()]).then(build); }
  };
  root.CmtTab = pure;
})(this);
