/* 확신 표시(○ △ ×): 채점하기 전에 문항마다 적은 확신을 받아 정답 여부와 대조한다.
 * 켜는 법: data/courses.js의 반에 confidence:true (2026-12-29 원장님: 고3 수능 정규반과 고2 수능반, 2027-01-02: MEXX 화법과 언어반과 종합 화법과 언어 추가)
 * 시트에 남는 칸: 확신표시('○ 27, 28 | △ 29 | × 30 | 안 풂 31' 또는 '표시 안 함'), 확신요약(표시별 문항 수와 틀린 수)
 * 앞에 기호를 붙여 보내므로 시트가 '12, 28'을 날짜로 바꾸지 않는다. */
(function(root){
  var MARKS = ['○','△','×','안 풂'];
  var NONE = '표시 안 함';
  function byNo(a,b){ return Number(a)-Number(b); }
  // conf {번호: 표시} → 시트 글
  function encode(conf){
    return MARKS.map(function(m){
      var ns = Object.keys(conf||{}).filter(function(k){ return conf[k]===m; }).sort(byNo);
      return ns.length ? m+' '+ns.join(', ') : '';
    }).filter(Boolean).join(' | ');
  }
  // 시트 글 → {번호: 표시}. 표시가 없으면 null
  function decode(s){
    s = String(s||'').trim();
    if(!s || s===NONE) return null;
    var out = {}, n = 0;
    s.split('|').forEach(function(part){
      part = part.trim();
      MARKS.forEach(function(m){
        if(part.indexOf(m+' ')===0) part.slice(m.length).split(',').forEach(function(x){ x=x.trim(); if(x){ out[x]=m; n++; } });
      });
    });
    return n ? out : null;
  }
  // 표시별 문항 수, 틀린 수, 눈여겨볼 번호. '안 풂'은 맞고 틀림에서 뺀다
  function tally(conf, wrong){
    var w = {}; (wrong||[]).forEach(function(x){ w[String(x).trim()] = true; });
    var t = { rows:{}, sureWrong:[], unsureRight:[], skipped:[] };
    MARKS.slice(0,3).forEach(function(m){ t.rows[m] = { n:0, wrong:0 }; });
    Object.keys(conf||{}).sort(byNo).forEach(function(k){
      var m = conf[k];
      if(!t.rows[m]){ t.skipped.push(k); return; }
      t.rows[m].n++;
      if(w[k]){ t.rows[m].wrong++; if(m==='○') t.sureWrong.push(k); }
      else if(m!=='○') t.unsureRight.push(k);
    });
    return t;
  }
  function summary(t){
    return MARKS.slice(0,3).map(function(m){ return m+' '+t.rows[m].n+'문항 중 '+t.rows[m].wrong+'개 틀림'; }).join(' | ');
  }
  // 시트 '선택선지' 글('문학 33번[3]:①, …') → {순번: 문항 이름}
  function names(s){
    var out = {}, re = /([^,\[\]]+)\[(\d+)\]:/g, m;
    while((m = re.exec(String(s||'')))) out[m[2]] = m[1].trim();
    return out;
  }
  var api = { MARKS:MARKS, NONE:NONE, encode:encode, decode:decode, tally:tally, summary:summary, names:names };
  if(typeof module!=='undefined' && module.exports) module.exports = api; else root.CONF = api;
})(typeof window!=='undefined' ? window : this);
