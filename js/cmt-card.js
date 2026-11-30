// 코멘트 카드(고3 코멘트 양식) 그리기와 브라우저 인쇄. A4 세로 한 쪽에 2×2(카드 105×148.5mm).
// 배경 그림 assets/cmt-card-bg.jpg = 양식 hwpx의 BinData/image1(테두리, 구호, 훈민정음 배경, 서명)을 줄인 것.
(function (root) {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var cleanName = function (s) { return String(s || '').replace(/[\(（][^\)）]*[\)）]/g, '').trim(); };
  function paginate(cards, per) { per = per || 4; var out = []; for (var i = 0; i < (cards || []).length; i += per) out.push(cards.slice(i, i + per)); return out; }
  function cardHTML(c) {
    return '<div class="cc-card"><div class="cc-cls">' + esc(c.cls) + '</div><div class="cc-name">' + esc(cleanName(c.name)) + '</div>'
      + '<div class="cc-box"><div class="cc-text">' + esc(c.text).replace(/\r?\n/g, '<br>') + '</div></div><div class="cc-date">' + esc(c.date) + '</div></div>';
  }
  // measure(size) → 그 글자 크기에서 글 높이. 칸 높이 boxH 안에 들어가는 가장 큰 크기.
  function pickSize(measure, boxH, opt) {
    opt = opt || {}; var max = opt.max || 11, min = opt.min || 8.5, step = opt.step || 0.5;
    for (var s = max; s >= min - 1e-9; s = Math.round((s - step) * 100) / 100) if (measure(s) <= boxH) return { size: s, overflow: false };
    return { size: min, overflow: true };
  }
  var CSS = ''
    + '.cc-card{position:relative;width:105mm;height:148.5mm;box-sizing:border-box;background:#fff url(BG) center/100% 100% no-repeat;overflow:hidden;color:#1f1f1f;'
    + 'font-family:"HG꼬딕씨 40g","HGGGothicssi 40g","함초롬돋움","HCR Dotum","Malgun Gothic",sans-serif}'
    + '.cc-cls{position:absolute;left:12.5%;top:11.6%;font-family:"국립박물관문화재단클래식 Bold","국립박물관문화재단클래식","함초롬바탕","Batang",serif;font-size:13pt;letter-spacing:.5px}'
    + '.cc-name{position:absolute;right:9%;top:7.6%;font-family:"국립박물관문화재단클래식 Bold","국립박물관문화재단클래식","함초롬바탕","Batang",serif;font-size:24pt;font-weight:700;letter-spacing:1px}'
    + '.cc-box{position:absolute;left:12.5%;right:9%;top:27%;bottom:21%;display:flex;align-items:center}'
    + '.cc-text{width:100%;font-size:11pt;line-height:1.62;text-align:justify;word-break:keep-all;overflow-wrap:anywhere}'
    + '.cc-date{position:absolute;right:11%;bottom:6.3%;font-family:"HG꼬딕씨 60g","HG꼬딕씨 40g","함초롬돋움","Malgun Gothic",sans-serif;font-size:12.5pt;letter-spacing:.5px}'
    + '.cc-card.over .cc-box{outline:2px dashed #d9534f;outline-offset:2px}'
    + '.cc-page{width:210mm;height:297mm;display:grid;grid-template-columns:105mm 105mm;grid-template-rows:148.5mm 148.5mm;break-after:page;page-break-after:always}'
    + '.cc-page:last-child{break-after:auto;page-break-after:auto}';
  function css(bgUrl) { return CSS.replace('BG', bgUrl || 'assets/cmt-card-bg.jpg'); }
  // 브라우저: 카드마다 글자 크기 맞추기. 넘친 카드 수를 돌려준다.
  function fitAll(rootEl) {
    var over = 0;
    Array.prototype.forEach.call(rootEl.querySelectorAll('.cc-card'), function (card) {
      var box = card.querySelector('.cc-box'), t = card.querySelector('.cc-text');
      var r = pickSize(function (s) { t.style.fontSize = s + 'pt'; return t.scrollHeight; }, box.clientHeight, { max: 11, min: 8.5, step: 0.5 });
      t.style.fontSize = r.size + 'pt'; card.classList.toggle('over', r.overflow); if (r.overflow) over++;
    });
    return over;
  }
  function pagesHTML(cards) { return paginate(cards, 4).map(function (p) { return '<div class="cc-page">' + p.map(cardHTML).join('') + '</div>'; }).join(''); }
  // 숨은 칸(iframe)에 A4 쪽들을 그리고 인쇄 창을 연다(팝업 차단과 상관없음). 돌려주는 값: 넘친 카드 수(약속).
  function printCards(cards, opt) {
    opt = opt || {};
    var bg = new URL(opt.bg || 'assets/cmt-card-bg.jpg', location.href).href;
    var old = document.getElementById('ccPrintFrame'); if (old) old.remove();
    var f = document.createElement('iframe'); f.id = 'ccPrintFrame'; f.setAttribute('aria-hidden', 'true');
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:210mm;height:297mm;border:0;opacity:0;pointer-events:none;z-index:-1';
    document.body.appendChild(f);
    var w = f.contentWindow, d = w.document;
    d.open(); d.write('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>' + esc(opt.title || '코멘트 카드') + '</title><style>@page{size:A4;margin:0}html,body{margin:0;padding:0;background:#fff}'
      + '*{-webkit-print-color-adjust:exact;print-color-adjust:exact}' + css(bg) + '</style></head><body>' + pagesHTML(cards) + '</body></html>'); d.close();
    return new Promise(function (res) {
      var go = function () { var over = fitAll(d.body); res(over); setTimeout(function () { (opt.noPrint ? null : (w.focus(), w.print())); }, 150); };
      var img = new Image(); img.onload = img.onerror = function () { (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(go); }; img.src = bg;
    });
  }
  var api = { paginate: paginate, cardHTML: cardHTML, pickSize: pickSize, css: css, fitAll: fitAll, pagesHTML: pagesHTML, printCards: printCards };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CmtCard = api;
})(this);
