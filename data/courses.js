/**
 * 수업(강좌) 레지스트리 — 방학 숙제 진단 시스템
 * ───────────────────────────────────────────────
 * 학생 화면(index.html)과 대시보드(dashboard.html)가 공통으로 읽습니다.
 *
 * ▣ 새 수업 추가:  COURSE_LIST 배열에 { id, name, ... weeks:[...] } 한 덩어리 추가
 * ▣ 새 주차 추가:  해당 수업의 weeks 배열에 한 줄 추가 + data/hw-<id>-w<n>.json 파일 생성
 *
 * ▣ 월별 수업(정규반):  weeks 대신 months:[{ key, month, status, weeks:[...] }] 사용
 *    → 화면 흐름: 반 선택 → 월 선택 → 주차 선택 → 진단
 *    → 각 주차 JSON의 weekMeta에 month:'9월' 을 넣으면 대시보드에 월이 함께 기록됩니다.
 *
 * plan: 수강생 사이트(hanti)에 보이는 요일별 분량 [[요일, 이름, 범위], ...]. 없으면 보이지 않는다.
 * status: 'active'(진행중) | 'tentative'(예정/준비중) | 'closed'(마감)
 *
 * confidence: true면 오답 마킹 앞에서 문항별 확신 표시(○ △ ×)를 받습니다(js/conf.js).
 *
 * roster: (선택) 수강생 이름 배열. 넣어두면 대시보드 '학생별 리포트'에서
 *         주차를 선택했을 때 '미제출자'를 자동으로 골라 독려 코멘트를 띄워줍니다.
 *         학생이 입력하는 이름과 정확히 일치해야 합니다.
 */

/* ▣ 학원 목록 — 학생은 [학원 선택 → 수업 선택 → 주차] 순으로 들어갑니다.
 *    각 강좌의 academy 값이 아래 id와 연결됩니다. (academy 없으면 'oreum'으로 간주) */
window.ACADEMY_LIST = [
  { id: 'oreum', name: '[오름] 국어학원', desc: '고3 정규반과 겨울 강좌' },
  { id: 'hanti', name: 'MEXX 학원', desc: '종합반과 단과 강좌' }
];

window.COURSE_LIST = [

  // ═══ 고3 정규반 (월별 → 주차) ═══
  {
    id: 'go3-regular',
    year: 2026, archived: true,   // 2026-12-13 종강, 기록은 서버 「…_2026」 보관 탭
    name: '고3 정규반',
    academy: 'oreum',
    grade: '고3',
    desc: '정규반 월별 과제 — 월을 고르고 주차를 선택하세요.',
    period: '정규반',
    // roster: ['학생1','학생2'],   // (선택) 수강생 명단 → 미제출자 자동 체크
    months: [
      {
        key: '2026-06', month: '6월', status: 'active', desc: '6월 보충 — 수수활 + 이감 선택과목 N제',
        weeks: [
          { week: 1, file: 'data/hw-go3-2606-susu.json', label: '1주차에 한 숙제 검사 · 수수활 보충', date: '6/12(금)~6/13(토)', area: '수수활', status: 'active' },
          { week: 2, file: 'data/hw-go3-2606-w2.json', label: '2주차에 한 숙제 검사 · N제 1~7회 + 이매진', date: '6/19(금)~6/20(토)', area: '선택+이매진', status: 'active' },
          { week: 3, file: 'data/hw-go3-2606-w3.json', label: '3주차에 한 숙제 검사 · N제 8~14회 + 이매진', date: '6/26(금)~6/27(토)', area: '선택+이매진', status: 'active' },
          { week: 4, file: 'data/hw-go3-2606-w4.json', label: '4주차에 한 숙제 검사 · N제 15~18회 + 이매진', date: '7/3(금)~7/4(토)', area: '선택+이매진', status: 'active' }
        ]
      },
      {
        key: '2026-07', month: '7월', status: 'active', desc: '7월 수능완성 + 수능 기출 — 매일 한 항목씩, 완료한 것을 체크하세요.',
        weeks: [
          { week: 1, file: 'data/hw-go3-2607-w3.json', label: '1주차에 한 숙제 검사 · 수능완성 독서 유형편 + 2018학년도 수능', date: '7/17(금)~7/18(토)', area: '독서 + 수능 기출', status: 'active' },
          { week: 2, file: 'data/hw-go3-2607-w4.json', label: '2주차에 한 숙제 검사 · 수능완성 문학 유형편과 선택 + 2019학년도 수능', date: '7/24(금)~7/25(토)', area: '문학, 선택과목 + 수능 기출', status: 'active' },
          { week: 3, file: 'data/hw-go3-2607-w5.json', label: '3주차에 한 숙제 검사 · 수능완성 실전편 1~3회와 선택 + 2020학년도 수능', date: '7/31(금)', area: '실전 모의고사, 선택과목 + 수능 기출', status: 'active' }
        ]
      },
      {
        key: '2026-08', month: '8월', status: 'active', desc: '8월 수능완성 실전편 마무리 + 수능 기출(2021~2023학년도) → 8/22부터 이매진 6호 매일 과제 · 상상 시즌4 실모.',
        weeks: [
          { week: 1, file: 'data/hw-go3-2608-w1.json', label: '1주차에 한 숙제 검사 · 수능완성 실전편 마무리(4·5회) + 2021학년도 수능', date: '8/7(금)~8/8(토)', area: '실전 모의고사 + 수능 기출', status: 'active' },
          { week: 2, file: 'data/hw-go3-2608-w2.json', label: '2주차에 한 숙제 검사 · 2022학년도 수능', date: '8/14(금)~8/15(토)', area: '수능 기출', status: 'active' },
          { week: 3, file: 'data/hw-go3-2608-w3.json', label: '3주차에 한 숙제 검사 · 2023학년도 수능(마지막) + 상상 시즌4-1회', date: '8/21(금)~8/22(토)', area: '수능 기출', status: 'active' },
          { week: 4, file: 'data/hw-go3-2608-w4.json', label: '4주차에 한 숙제 검사 · 이매진 6호 1주차 + 상상 시즌4-2회', date: '8/28(금)~8/29(토)', area: '이매진 6호', status: 'active' }
        ]
      },
      {
        key: '2026-09', month: '9월', status: 'active', desc: '9월 이매진 6호 3·4주차 완주(9/1~10) + 수능 분석 수업(9평·2023·2024·2025). 2024·2025수능은 그 주 숙제.',
        weeks: [
          { week: 1, file: 'data/hw-go3-2609-w1.json', label: '1주차에 한 숙제 검사 · 이매진 6호 3주차 + 9월 평가원 분석', date: '9/4(금)~9/5(토)', area: '이매진 6호', status: 'active' },
          { week: 2, file: 'data/hw-go3-2609-w2.json', label: '2주차에 한 숙제 검사 · 이매진 6호 4주차(완주) + 2023학년도 수능 분석', date: '9/11(금)~9/12(토)', area: '이매진 6호', status: 'active' },
          { week: 3, file: 'data/hw-go3-2609-w3.json', label: '3주차에 한 숙제 검사 · 2024학년도 수능(풀이) + 분석 · 온바탕 1~3회', date: '9/18(금)~9/19(토)', area: '수능 기출', status: 'active' },
          { week: 4, file: 'data/hw-go3-2609-w4.json', label: '4주차에 한 숙제 검사 · 2025학년도 수능(풀이) + 분석 · 온바탕 4~6회', date: '9/25(금)~9/26(토)', area: '수능 기출', status: 'active' },
          { week: 5, file: 'data/hw-go3-2609-w5.json', label: '5주차에 한 숙제 검사 · 온바탕 문학 미니 모의고사 7~10회(격일 9/26~10/2)', date: '10/2(목)~10/3(금)', area: '온바탕', status: 'active' }
        ]
      },
      {
        key: '2026-10', month: '10월', status: 'active', desc: '10월 이매진 8호 1~4주차 완주(10/3~10/22, 매일 1Day) + 매주 금·토 등원 사설 실전 모의고사(실모) 분석.',
        weeks: [
          { week: 1, file: 'data/hw-go3-2610-w1.json', label: '1주차에 한 숙제 검사 · 이매진 8호 1주차 + 실모 분석', date: '10/9(금)~10/10(토)', area: '이매진 8호', status: 'active' },
          { week: 2, file: 'data/hw-go3-2610-w2.json', label: '2주차에 한 숙제 검사 · 이매진 8호 2주차 + 실모 분석', date: '10/16(금)~10/17(토)', area: '이매진 8호', status: 'active' },
          { week: 3, file: 'data/hw-go3-2610-w3.json', label: '3주차에 한 숙제 검사 · 이매진 8호 3주차 + 실모 분석', date: '10/23(금)~10/24(토)', area: '이매진 8호', status: 'active' },
          { week: 4, file: 'data/hw-go3-2610-w4.json', label: '4주차에 한 숙제 검사 · 이매진 8호 4주차(완주) + 실모 분석', date: '10/30(금)~10/31(토)', area: '이매진 8호', status: 'active' }
        ]
      },
      {
        key: '2026-11', month: '11월', status: 'active', desc: '11월 수능 직전 — 칠기모(7일의 기적 모의고사) 1~7일차를 11/7~11/17에 풀고 분석합니다. 1~4일차는 풀이 다음 날 분석, 5~7일차는 하루에 풀이와 분석.',
        weeks: [
          { week: 1, file: 'data/hw-go3-2611-w1.json', label: '1주차에 한 숙제 검사 · EBS 고전소설 작품 분석 8편 + 바탕 8회 연계 분석', date: '11/6(금)~11/7(토)', area: 'EBS 고전소설', status: 'active' },
          { week: 2, file: 'data/hw-go3-2611-w2.json', label: '2주차에 한 숙제 검사 · 칠기모 1~3일차 (11/7~11/12)', date: '11/13(금)~11/14(토)', area: '칠기모', status: 'active' },
          { week: 3, file: 'data/hw-go3-2611-w3.json', label: '수능 전 마무리 체크 · 칠기모 4~7일차 (11/13~11/18)', date: '11/18(수)까지 스스로 체크', area: '칠기모', status: 'active' }
        ]
      },
      // (다음 달은 여기에 months 항목 추가)
    ]
  },

  // ═══ MEXX 2학기 단과 (고2) ═══
  {
    id: 'hanti-dan-h2-hwaeon2',
    year: 2026, archived: true,   // 2026-12-13 종강, 기록은 서버 「…_2026」 보관 탭
    academy: 'hanti',
    name: '화법과언어(연합반)',
    grade: '고2',
    period: '연합반',
    desc: '고2 화법과 언어 — 언어(문법) 3주 과정(품사 · 형태소와 단어 · 음운(정의와 체계 + 변동)).',
    weeks: [
      { week: 1, file: 'data/hw-hanti-dan-h2-hwaeon2-w1.json', label: '1주차 · 국어의 품사', area: '품사', status: 'active' },
      { week: 2, file: 'data/hw-hanti-dan-h2-hwaeon2-w2.json', label: '2주차 · 형태소와 단어', area: '형태소와 단어', status: 'active' },
      { week: 3, file: 'data/hw-hanti-dan-h2-hwaeon2-w3.json', label: '3주차 · 음운의 정의와 체계 + 음운변동', area: '음운', status: 'active' },
      { week: 4, file: 'data/hw-hanti-dan-h2-hwaeon2-w4.json', label: '4주차 · 음운의 변동 워크북', area: '음운', status: 'active' },
      { week: 5, file: 'data/hw-hanti-dan-h2-hwaeon2-s2-1.json', label: '시즌2 1주차 · 문장 성분', date: '10/18(일)', releaseDate: '2026-10-11', area: '문장 성분', status: 'active' },
      { week: 6, file: 'data/hw-hanti-dan-h2-hwaeon2-s2-2.json', label: '시즌2 2주차 · 문장의 짜임새', date: '10/25(일)', releaseDate: '2026-10-18', area: '문장의 짜임새', status: 'active' },
      { week: 7, file: 'data/hw-hanti-dan-h2-hwaeon2-s2-3.json', label: '시즌2 3주차 · 문법 요소 ① (높임·시간)', date: '11/1(일)', releaseDate: '2026-10-25', area: '문법 요소', status: 'active' },
      { week: 8, file: 'data/hw-hanti-dan-h2-hwaeon2-s2-4.json', label: '시즌2 4주차 · 문법 요소 ② (피동·사동·인용·부정)', date: '11/8(일)', releaseDate: '2026-11-01', area: '문법 요소', status: 'active' },
      { week: 9, file: 'data/hw-hanti-dan-h2-hwaeon2-s3-1.json', label: '기말 1주차 · 고전문법 1~35 + 문장 성분 워크북', date: '11/15(일)', releaseDate: '2026-11-08', area: '고전문법·문장 성분', status: 'active' },
      { week: 10, file: 'data/hw-hanti-dan-h2-hwaeon2-s3-2.json', label: '기말 2주차 · 고전문법 36~70 + 문장의 짜임새, 문장편 워크북', date: '11/22(일)', releaseDate: '2026-11-15', area: '고전문법·문장의 짜임새', status: 'active' },
      { week: 11, file: 'data/hw-hanti-dan-h2-hwaeon2-s3-3.json', label: '기말 3주차 · 고전문법 71~92 + 수능 기출', date: '11/29(일)', releaseDate: '2026-11-22', area: '고전문법', status: 'active' }
    ]
  },
  {
    id: 'hanti-dan-h2-suneung',
    year: 2026, archived: true,   // 2026-12-13 종강, 기록은 서버 「…_2026」 보관 탭
    academy: 'hanti',
    name: 'MEXX 단과 고2 수능 대비',
    grade: '고2',
    period: 'MEXX 단과',
    desc: '고2 수능 대비 — 우리들의 첫 수능 국어(문학·독서).',
    weeks: [
      { week: 1, file: 'data/hw-hanti-dan-h2-suneung-w1.json', label: '1주차 · 교재+워크북 (현대소설·독서)', date: '8/30(일)', area: '수능 문학·독서', status: 'active' },
      { week: 2, file: 'data/hw-hanti-dan-h2-suneung-w2.json', label: '2주차 · 교재+워크북 (소설·독서)', date: '9/6(일)', area: '수능 소설·독서', status: 'active' },
      { week: 3, file: 'data/hw-hanti-dan-h2-suneung-w3.json', label: '3주차 · 교재 (문학·독서)', date: '9/13(일)', area: '수능 문학·독서', status: 'active' },
      { week: 4, tag: '3주차 (2)', file: 'data/hw-hanti-dan-h2-suneung-w3-2.json', label: '3주차 (2) · 워크북 (문학·독서)', date: '9/13(일)', area: '수능 문학·독서', status: 'active' },
      { week: 5, file: 'data/hw-hanti-dan-h2-suneung-w4.json', label: '4주차 · 교재+워크북 (문학·독서)', date: '9/20(일)', area: '수능 문학·독서', status: 'active' },
      { week: 6, file: 'data/hw-hanti-dan-h2-suneung-s2w1.json', label: '5주차 · 교재+워크북 (현대시)', date: '9/27(일)', area: '수능 문학', status: 'active' },
      { week: 7, file: 'data/hw-hanti-dan-h2-suneung-s2-1.json', label: '시즌2 1주차 · 교재+워크북 (법·사회 독서)', date: '10/18(일)', releaseDate: '2026-10-11', area: '수능 독서(법)', status: 'active' },
      { week: 8, file: 'data/hw-hanti-dan-h2-suneung-s2-2.json', label: '시즌2 2주차 · 교재+워크북 (고전 문학)', date: '10/25(일)', releaseDate: '2026-10-18', area: '수능 고전 문학', status: 'active' },
      { week: 9, file: 'data/hw-hanti-dan-h2-suneung-s2-3.json', label: '시즌2 3주차 · 교재+워크북 (경제 독서)', date: '11/1(일)', releaseDate: '2026-10-25', area: '수능 독서(경제)', status: 'active' },
      { week: 10, file: 'data/hw-hanti-dan-h2-suneung-s3-1.json', label: '시즌3 1주차 · 교재+워크북 (고전 소설)', date: '11/8(일)', releaseDate: '2026-11-01', area: '수능 고전 소설', status: 'active' },
      { week: 11, file: 'data/hw-hanti-dan-h2-suneung-s3-2.json', label: '시즌3 2주차 · 교재+워크북 (기술 독서)', date: '11/15(일)', releaseDate: '2026-11-08', area: '수능 독서(기술)', status: 'active' },
      { week: 12, file: 'data/hw-hanti-dan-h2-suneung-s3-3.json', label: '시즌3 3주차 · 교재+워크북 (문학)', date: '11/22(일)', releaseDate: '2026-11-15', area: '수능 문학', status: 'active' },
      { week: 13, file: 'data/hw-hanti-dan-h2-suneung-s3-4.json', label: '시즌3 4주차 · 교재+워크북 (복합 지문 독서)', date: '11/29(일)', releaseDate: '2026-11-22', area: '수능 독서(주제 통합)', status: 'active' },
      { week: 14, file: 'data/hw-hanti-dan-h2-suneung-s4-1.json', label: '시즌4 1주차 · 교재+워크북 (평가원 기출 ①)', date: '12/6(일)', releaseDate: '2026-11-29', area: '수능 독서·문학', status: 'active' },
      { week: 15, file: 'data/hw-hanti-dan-h2-suneung-s4-2.json', label: '시즌4 2주차 · 교재+워크북 (평가원 기출 ②)', date: '12/13(일)', releaseDate: '2026-12-06', area: '수능 독서·문학', status: 'active' }
    ]
  },

  // ═══ 2027 겨울 (2026-12-14 원장님 확정, 강의계획서 기준. 주차 JSON이 생기면 status를 active로) ═══
  {
    id: 'y27-mexx-h2-suneung',
    confidence: true,   // 확신 표시(○ △ ×) 받는 반(js/conf.js)
    year: 2027,
    academy: 'hanti',
    name: 'MEXX 고2 수능반',
    grade: '고2',
    period: '2027 겨울 · 일 14:00',
    desc: '우리들의 첫 수능 국어(문학, 독서) 1월 4회 + 2월 4회. 2/7 설 연휴 휴강.',
    weeks: [
      { week: 1, file: 'data/hw-y27-h2-suneung-w1.json', label: '1주차 · OT, 문학 출제 관점과 거시적으로 읽기', date: '1/10(일)', releaseDate: '2027-01-03', area: '수능 문학, 독서', plan: [['월', '현대시', '교재 6~7쪽, 워크북 7~14쪽 (11문항)'], ['화', '현대소설', '교재 14~15쪽, 워크북 16~23쪽 (11문항)'], ['수', '현대소설', '교재 22~23쪽, 워크북 24~31쪽 (12문항)'], ['목', '독서', '교재 28~29쪽, 워크북 33~41쪽 (17문항)'], ['금', '독서', '워크북 42~49쪽 (12문항)'], ['토', '독서', '워크북 50~57쪽 (12문항)']], status: 'active' },
      { week: 2, file: 'data/hw-y27-mexx-h2-suneung-w2.json', label: '2주차 · 고전소설과 현대소설, 전개 방식과 정보 처리', date: '1/17(일)', releaseDate: '2027-01-10', area: '수능 문학, 독서', status: 'tentative' },
      { week: 3, file: 'data/hw-y27-mexx-h2-suneung-w3.json', label: '3주차 · 문학의 〈보기〉, 메모와 도식화', date: '1/24(일)', releaseDate: '2027-01-17', area: '수능 문학, 독서', status: 'tentative' },
      { week: 4, file: 'data/hw-y27-mexx-h2-suneung-w4.json', label: '4주차 · 고전시가와 현대시, 선지 유형 분석', date: '1/31(일)', releaseDate: '2027-01-24', area: '수능 문학, 독서', status: 'tentative' },
      { week: 5, file: 'data/hw-y27-mexx-h2-suneung-w5.json', label: '5주차 · 현대시는 무엇부터 잡는가?', date: '2/14(일)', releaseDate: '2027-01-31', area: '수능 문학', status: 'tentative' },
      { week: 6, file: 'data/hw-y27-mexx-h2-suneung-w6.json', label: '6주차 · 독해 심화 ① 전개 방식에 따른 글 읽기', date: '2/21(일)', releaseDate: '2027-02-14', area: '수능 독서', status: 'tentative' },
      { week: 7, file: 'data/hw-y27-mexx-h2-suneung-w7.json', label: '7주차 · 고전시가는 무엇부터 잡는가?', date: '2/28(일)', releaseDate: '2027-02-21', area: '수능 문학', status: 'tentative' },
      { week: 8, file: 'data/hw-y27-mexx-h2-suneung-w8.json', label: '8주차 · 독해 심화 ② 영역별 특성에 따른 글 읽기', date: '다음 과정 첫 수업', releaseDate: '2027-02-28', area: '수능 독서', status: 'tentative' }
    ]
  },
  {
    id: 'y27-mexx-hwaeon',
    confidence: true,   // 확신 표시(○ △ ×) 받는 반(js/conf.js)
    year: 2027,
    academy: 'hanti',
    name: 'MEXX 화법과 언어반',
    grade: '예비 고2',
    period: '2027 겨울 · 일 10:00',
    desc: '현대문법 가뿐하게, 경쾌하게! 6회 과정. 2/7 설 연휴 휴강.',
    weeks: [
      { week: 1, file: 'data/hw-y27-mexx-hwaeon-w1.json', label: '1주차 · OT, 국어의 품사', date: '1/10(일)', releaseDate: '2027-01-03', area: '품사', plan: [['월', '고1 기출', '1~25번'], ['화', '고2 기출', '26~51번'], ['수', '고3 기출 ①', '52~75번'], ['목', '고3 기출 ②', '76~101번'], ['금', '고3, 수능 기출', '102~125번, 정리하기 1~6번'], ['토', '채점과 입력', '틀린 문항 다시 보기']], status: 'active' },
      { week: 2, file: 'data/hw-y27-mexx-hwaeon-w2.json', label: '2주차 · 문장 성분과 문장의 짜임새', date: '1/17(일)', releaseDate: '2027-01-10', area: '문장', status: 'tentative' },
      { week: 3, file: 'data/hw-y27-mexx-hwaeon-w3.json', label: '3주차 · 형태소와 단어의 짜임새', date: '1/24(일)', releaseDate: '2027-01-17', area: '단어', status: 'tentative' },
      { week: 4, file: 'data/hw-y27-mexx-hwaeon-w4.json', label: '4주차 · 문법 요소(높임, 시간, 피동, 사동, 부정, 인용)', date: '1/31(일)', releaseDate: '2027-01-24', area: '문법 요소', status: 'tentative' },
      { week: 5, file: 'data/hw-y27-mexx-hwaeon-w5.json', label: '5주차 · 음운의 정의와 체계, 음운 변동 ①', date: '2/14(일)', releaseDate: '2027-01-31', area: '음운', status: 'tentative' },
      { week: 6, file: 'data/hw-y27-mexx-hwaeon-w6.json', label: '6주차 · 음운 변동 ②', date: '다음 과정 첫 수업', releaseDate: '2027-02-14', area: '음운', status: 'tentative' }
    ]
  },
  {
    id: 'y27-mexx-winter-hwaeon',
    confidence: true,   // 확신 표시(○ △ ×) 받는 반(js/conf.js)
    year: 2027,
    academy: 'hanti',
    name: 'MEXX 종합 화법과 언어(윈터스쿨)',
    grade: '예비 고2',
    fixedGrade: '고2',   // 학년 선택 칸을 숨기고 고2로 기록
    period: '2027 윈터스쿨 · 월',
    desc: '윈터스쿨 화법과 언어 1월 과정 4주(1/4 개강).',
    weeks: [
      { week: 1, file: 'data/hw-y27-mexx-winter-hwaeon-w1.json', label: '1주차 · 현대문법 OT, 국어의 품사', date: '1/11(월)', releaseDate: '2027-01-04', area: '품사', plan: [['화', '고1 기출', '1~25번'], ['수', '고2 기출', '26~51번'], ['목', '고3 기출 ①', '52~75번'], ['금', '고3 기출 ②', '76~101번'], ['토', '고3, 수능 기출', '102~125번, 정리하기 1~6번'], ['일', '채점과 입력', '틀린 문항 다시 보기']], status: 'active' },
      { week: 2, file: 'data/hw-y27-mexx-winter-hwaeon-w2.json', label: '2주차 · 형태소와 단어, 단어의 짜임새', date: '1/18(월)', releaseDate: '2027-01-11', area: '단어', status: 'tentative' },
      { week: 3, file: 'data/hw-y27-mexx-winter-hwaeon-w3.json', label: '3주차 · 음운의 정의와 체계, 음운 변동 ①', date: '1/25(월)', releaseDate: '2027-01-18', area: '음운', status: 'tentative' },
      { week: 4, file: 'data/hw-y27-mexx-winter-hwaeon-w4.json', label: '4주차 · 음운 변동 ②', date: '다음 과정 첫 수업', releaseDate: '2027-01-25', area: '음운', status: 'tentative' }
    ]
  },
  {
    id: 'y27-oreum-h2-suneung',
    confidence: true,   // 확신 표시(○ △ ×) 받는 반(js/conf.js)
    year: 2027,
    academy: 'oreum',
    name: '예비 고2 수능반',
    grade: '예비 고2',
    period: '2027 겨울 · 목 14:00',
    desc: '출제자의 시선으로, 감이 아닌 근거로. 8주 과정.',
    weeks: [
      { week: 1, file: 'data/hw-y27-h2-suneung-w1.json', label: '1주차 · OT, 문학 출제 관점과 거시적으로 읽기', date: '1/14(목)', releaseDate: '2027-01-07', area: '수능 문학, 독서', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-h2-suneung-w2.json', label: '2주차 · 고전소설과 현대소설, 전개 방식과 정보 처리', date: '1/21(목)', releaseDate: '2027-01-14', area: '수능 문학, 독서', status: 'tentative' },
      { week: 3, file: 'data/hw-y27-oreum-h2-suneung-w3.json', label: '3주차 · 문학의 〈보기〉, 메모와 도식화', date: '1/28(목)', releaseDate: '2027-01-21', area: '수능 문학, 독서', status: 'tentative' },
      { week: 4, file: 'data/hw-y27-oreum-h2-suneung-w4.json', label: '4주차 · 고전시가와 현대시, 선지 유형 분석', date: '2/4(목)', releaseDate: '2027-01-28', area: '수능 문학, 독서', status: 'tentative' },
      { week: 5, file: 'data/hw-y27-oreum-h2-suneung-w5.json', label: '5주차 · 현대시는 무엇부터 잡는가?', date: '2/11(목)', releaseDate: '2027-02-04', area: '수능 문학', status: 'tentative' },
      { week: 6, file: 'data/hw-y27-oreum-h2-suneung-w6.json', label: '6주차 · 독해 심화 ① 전개 방식에 따른 글 읽기', date: '2/18(목)', releaseDate: '2027-02-11', area: '수능 독서', status: 'tentative' },
      { week: 7, file: 'data/hw-y27-oreum-h2-suneung-w7.json', label: '7주차 · 고전시가는 무엇부터 잡는가?', date: '2/25(목)', releaseDate: '2027-02-18', area: '수능 문학', status: 'tentative' },
      { week: 8, file: 'data/hw-y27-oreum-h2-suneung-w8.json', label: '8주차 · 독해 심화 ② 영역별 특성에 따른 글 읽기', date: '다음 과정 첫 수업', releaseDate: '2027-02-25', area: '수능 독서', status: 'tentative' }
    ]
  },
  // 현대문법 다섯 반(2026-12-24 원장님): 숙제 파일은 다섯 반이 함께 쓰고, 반마다 검사일만 다름. 토, 일은 설 연휴(2/6, 2/7) 휴강
  {
    id: 'y27-oreum-grammar-wed-jiyeon',
    year: 2027,
    academy: 'oreum',
    name: '현대문법 통합반 (수 지연T)',
    group: '현대문법 통합반',
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 수 14:00',
    desc: '문법 개념은 고1부터 고3까지 동일하다. 8주 완성 과정.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-grammar-w1.json', label: '1주차 · OT, 국어의 품사', date: '1/13(수)', releaseDate: '2027-01-06', area: '품사', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-grammar-w2.json', label: '2주차 · 문장 성분', date: '1/20(수)', releaseDate: '2027-01-13', area: '문장', status: 'tentative' },
      { week: 3, file: 'data/hw-y27-oreum-grammar-w3.json', label: '3주차 · 형태소와 단어의 짜임새', date: '1/27(수)', releaseDate: '2027-01-20', area: '단어', status: 'tentative' },
      { week: 4, file: 'data/hw-y27-oreum-grammar-w4.json', label: '4주차 · 문장의 짜임새', date: '2/3(수)', releaseDate: '2027-01-27', area: '문장', status: 'tentative' },
      { week: 5, file: 'data/hw-y27-oreum-grammar-w5.json', label: '5주차 · 문법 요소 ①', date: '2/10(수)', releaseDate: '2027-02-03', area: '문법 요소', status: 'tentative' },
      { week: 6, file: 'data/hw-y27-oreum-grammar-w6.json', label: '6주차 · 문법 요소 ②', date: '2/17(수)', releaseDate: '2027-02-10', area: '문법 요소', status: 'tentative' },
      { week: 7, file: 'data/hw-y27-oreum-grammar-w7.json', label: '7주차 · 음운의 정의와 체계, 음운 변동 ①', date: '2/24(수)', releaseDate: '2027-02-17', area: '음운', status: 'tentative' },
      { week: 8, file: 'data/hw-y27-oreum-grammar-w8.json', label: '8주차 · 음운 변동 ②', date: '다음 과정 첫 수업', releaseDate: '2027-02-24', area: '음운', status: 'tentative' }
    ]
  },
  {
    id: 'y27-oreum-grammar',
    year: 2027,
    academy: 'oreum',
    name: '현대문법 통합반 (금 가경T)',
    group: '현대문법 통합반',
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 금 10:00',
    desc: '문법 개념은 고1부터 고3까지 동일하다. 8주 완성 과정.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-grammar-w1.json', label: '1주차 · OT, 국어의 품사', date: '1/15(금)', releaseDate: '2027-01-08', area: '품사', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-grammar-w2.json', label: '2주차 · 문장 성분', date: '1/22(금)', releaseDate: '2027-01-15', area: '문장', status: 'tentative' },
      { week: 3, file: 'data/hw-y27-oreum-grammar-w3.json', label: '3주차 · 형태소와 단어의 짜임새', date: '1/29(금)', releaseDate: '2027-01-22', area: '단어', status: 'tentative' },
      { week: 4, file: 'data/hw-y27-oreum-grammar-w4.json', label: '4주차 · 문장의 짜임새', date: '2/5(금)', releaseDate: '2027-01-29', area: '문장', status: 'tentative' },
      { week: 5, file: 'data/hw-y27-oreum-grammar-w5.json', label: '5주차 · 문법 요소 ①', date: '2/12(금)', releaseDate: '2027-02-05', area: '문법 요소', status: 'tentative' },
      { week: 6, file: 'data/hw-y27-oreum-grammar-w6.json', label: '6주차 · 문법 요소 ②', date: '2/19(금)', releaseDate: '2027-02-12', area: '문법 요소', status: 'tentative' },
      { week: 7, file: 'data/hw-y27-oreum-grammar-w7.json', label: '7주차 · 음운의 정의와 체계, 음운 변동 ①', date: '2/26(금)', releaseDate: '2027-02-19', area: '음운', status: 'tentative' },
      { week: 8, file: 'data/hw-y27-oreum-grammar-w8.json', label: '8주차 · 음운 변동 ②', date: '다음 과정 첫 수업', releaseDate: '2027-02-26', area: '음운', status: 'tentative' }
    ]
  },
  {
    id: 'y27-oreum-grammar-fri-eungyu',
    year: 2027,
    academy: 'oreum',
    name: '현대문법 통합반 (금 은규T)',
    group: '현대문법 통합반',
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 금 14:00',
    desc: '문법 개념은 고1부터 고3까지 동일하다. 8주 완성 과정.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-grammar-w1.json', label: '1주차 · OT, 국어의 품사', date: '1/15(금)', releaseDate: '2027-01-08', area: '품사', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-grammar-w2.json', label: '2주차 · 문장 성분', date: '1/22(금)', releaseDate: '2027-01-15', area: '문장', status: 'tentative' },
      { week: 3, file: 'data/hw-y27-oreum-grammar-w3.json', label: '3주차 · 형태소와 단어의 짜임새', date: '1/29(금)', releaseDate: '2027-01-22', area: '단어', status: 'tentative' },
      { week: 4, file: 'data/hw-y27-oreum-grammar-w4.json', label: '4주차 · 문장의 짜임새', date: '2/5(금)', releaseDate: '2027-01-29', area: '문장', status: 'tentative' },
      { week: 5, file: 'data/hw-y27-oreum-grammar-w5.json', label: '5주차 · 문법 요소 ①', date: '2/12(금)', releaseDate: '2027-02-05', area: '문법 요소', status: 'tentative' },
      { week: 6, file: 'data/hw-y27-oreum-grammar-w6.json', label: '6주차 · 문법 요소 ②', date: '2/19(금)', releaseDate: '2027-02-12', area: '문법 요소', status: 'tentative' },
      { week: 7, file: 'data/hw-y27-oreum-grammar-w7.json', label: '7주차 · 음운의 정의와 체계, 음운 변동 ①', date: '2/26(금)', releaseDate: '2027-02-19', area: '음운', status: 'tentative' },
      { week: 8, file: 'data/hw-y27-oreum-grammar-w8.json', label: '8주차 · 음운 변동 ②', date: '다음 과정 첫 수업', releaseDate: '2027-02-26', area: '음운', status: 'tentative' }
    ]
  },
  {
    id: 'y27-oreum-grammar-sat-yedam',
    year: 2027,
    academy: 'oreum',
    name: '현대문법 통합반 (토 예담T)',
    group: '현대문법 통합반',
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 토 10:00',
    desc: '문법 개념은 고1부터 고3까지 동일하다. 8주 완성 과정.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-grammar-w1.json', label: '1주차 · OT, 국어의 품사', date: '1/9(토)', releaseDate: '2027-01-02', area: '품사', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-grammar-w2.json', label: '2주차 · 문장 성분', date: '1/16(토)', releaseDate: '2027-01-09', area: '문장', status: 'tentative' },
      { week: 3, file: 'data/hw-y27-oreum-grammar-w3.json', label: '3주차 · 형태소와 단어의 짜임새', date: '1/23(토)', releaseDate: '2027-01-16', area: '단어', status: 'tentative' },
      { week: 4, file: 'data/hw-y27-oreum-grammar-w4.json', label: '4주차 · 문장의 짜임새', date: '1/30(토)', releaseDate: '2027-01-23', area: '문장', status: 'tentative' },
      { week: 5, file: 'data/hw-y27-oreum-grammar-w5.json', label: '5주차 · 문법 요소 ①', date: '2/13(토)', releaseDate: '2027-01-30', area: '문법 요소', status: 'tentative' },
      { week: 6, file: 'data/hw-y27-oreum-grammar-w6.json', label: '6주차 · 문법 요소 ②', date: '2/20(토)', releaseDate: '2027-02-13', area: '문법 요소', status: 'tentative' },
      { week: 7, file: 'data/hw-y27-oreum-grammar-w7.json', label: '7주차 · 음운의 정의와 체계, 음운 변동 ①', date: '2/27(토)', releaseDate: '2027-02-20', area: '음운', status: 'tentative' },
      { week: 8, file: 'data/hw-y27-oreum-grammar-w8.json', label: '8주차 · 음운 변동 ②', date: '다음 과정 첫 수업', releaseDate: '2027-02-27', area: '음운', status: 'tentative' }
    ]
  },
  {
    id: 'y27-oreum-grammar-sun-eungyu',
    year: 2027,
    academy: 'oreum',
    name: '현대문법 통합반 (일 은규T)',
    group: '현대문법 통합반',
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 일 10:00',
    desc: '문법 개념은 고1부터 고3까지 동일하다. 8주 완성 과정.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-grammar-w1.json', label: '1주차 · OT, 국어의 품사', date: '1/10(일)', releaseDate: '2027-01-03', area: '품사', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-grammar-w2.json', label: '2주차 · 문장 성분', date: '1/17(일)', releaseDate: '2027-01-10', area: '문장', status: 'tentative' },
      { week: 3, file: 'data/hw-y27-oreum-grammar-w3.json', label: '3주차 · 형태소와 단어의 짜임새', date: '1/24(일)', releaseDate: '2027-01-17', area: '단어', status: 'tentative' },
      { week: 4, file: 'data/hw-y27-oreum-grammar-w4.json', label: '4주차 · 문장의 짜임새', date: '1/31(일)', releaseDate: '2027-01-24', area: '문장', status: 'tentative' },
      { week: 5, file: 'data/hw-y27-oreum-grammar-w5.json', label: '5주차 · 문법 요소 ①', date: '2/14(일)', releaseDate: '2027-01-31', area: '문법 요소', status: 'tentative' },
      { week: 6, file: 'data/hw-y27-oreum-grammar-w6.json', label: '6주차 · 문법 요소 ②', date: '2/21(일)', releaseDate: '2027-02-14', area: '문법 요소', status: 'tentative' },
      { week: 7, file: 'data/hw-y27-oreum-grammar-w7.json', label: '7주차 · 음운의 정의와 체계, 음운 변동 ①', date: '2/28(일)', releaseDate: '2027-02-21', area: '음운', status: 'tentative' },
      { week: 8, file: 'data/hw-y27-oreum-grammar-w8.json', label: '8주차 · 음운 변동 ②', date: '다음 과정 첫 수업', releaseDate: '2027-02-28', area: '음운', status: 'tentative' }
    ]
  },
  // 고전문학 다섯 반(2026-12-18 원장님 확정): 숙제 파일은 다섯 반이 함께 쓰고, 반마다 검사일만 다름. 6주차는 설 연휴 뒤로 밀린 반이 있음
  {
    id: 'y27-oreum-gojeon-tue-yedam',
    year: 2027,
    academy: 'oreum',
    name: '고전문학 (화 예담T)',
    group: '고전문학',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고2',
    period: '2027 겨울 · 화 10:00',
    desc: '고전 시가 8주 완성. 교재 문제편 382문항을 8주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-gojeon-w1.json', label: '1주차 · OT, 고전 문학의 이해와 고대가요', date: '1/12(화)', releaseDate: '2027-01-05', area: '고대가요', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-gojeon-w2.json', label: '2주차 · 향가', date: '1/19(화)', releaseDate: '2027-01-12', area: '향가', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-gojeon-w3.json', label: '3주차 · 고려 가요', date: '1/26(화)', releaseDate: '2027-01-19', area: '고려 가요', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-gojeon-w4.json', label: '4주차 · 평시조와 사설시조, 연시조 ①', date: '2/2(화)', releaseDate: '2027-01-26', area: '시조', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-gojeon-w5.json', label: '5주차 · 경기체가와 한시, 연시조 ②', date: '2/9(화)', releaseDate: '2027-02-02', area: '한시, 시조', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-gojeon-w6.json', label: '6주차 · 연시조 ③', date: '2/16(화)', releaseDate: '2027-02-09', area: '시조', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-gojeon-w7.json', label: '7주차 · 가사', date: '2/23(화)', releaseDate: '2027-02-16', area: '가사', status: 'active' },
      { week: 8, file: 'data/hw-y27-oreum-gojeon-w8.json', label: '8주차 · 조선 후기 가사', date: '다음 과정 첫 수업', releaseDate: '2027-02-23', area: '가사', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-gojeon-thu-eungyu',
    year: 2027,
    academy: 'oreum',
    name: '고전문학 (목 은규T)',
    group: '고전문학',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고2',
    period: '2027 겨울 · 목 10:00',
    desc: '고전 시가 8주 완성. 교재 문제편 382문항을 8주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-gojeon-w1.json', label: '1주차 · OT, 고전 문학의 이해와 고대가요', date: '1/14(목)', releaseDate: '2027-01-07', area: '고대가요', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-gojeon-w2.json', label: '2주차 · 향가', date: '1/21(목)', releaseDate: '2027-01-14', area: '향가', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-gojeon-w3.json', label: '3주차 · 고려 가요', date: '1/28(목)', releaseDate: '2027-01-21', area: '고려 가요', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-gojeon-w4.json', label: '4주차 · 평시조와 사설시조, 연시조 ①', date: '2/4(목)', releaseDate: '2027-01-28', area: '시조', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-gojeon-w5.json', label: '5주차 · 경기체가와 한시, 연시조 ②', date: '2/11(목)', releaseDate: '2027-02-04', area: '한시, 시조', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-gojeon-w6.json', label: '6주차 · 연시조 ③', date: '2/18(목)', releaseDate: '2027-02-11', area: '시조', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-gojeon-w7.json', label: '7주차 · 가사', date: '2/25(목)', releaseDate: '2027-02-18', area: '가사', status: 'active' },
      { week: 8, file: 'data/hw-y27-oreum-gojeon-w8.json', label: '8주차 · 조선 후기 가사', date: '다음 과정 첫 수업', releaseDate: '2027-02-25', area: '가사', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-gojeon-sat-eungyu',
    year: 2027,
    academy: 'oreum',
    name: '고전문학 (토 은규T)',
    group: '고전문학',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고2',
    period: '2027 겨울 · 토 14:00',
    desc: '고전 시가 8주 완성. 교재 문제편 382문항을 8주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-gojeon-w1.json', label: '1주차 · OT, 고전 문학의 이해와 고대가요', date: '1/9(토)', releaseDate: '2027-01-02', area: '고대가요', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-gojeon-w2.json', label: '2주차 · 향가', date: '1/16(토)', releaseDate: '2027-01-09', area: '향가', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-gojeon-w3.json', label: '3주차 · 고려 가요', date: '1/23(토)', releaseDate: '2027-01-16', area: '고려 가요', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-gojeon-w4.json', label: '4주차 · 평시조와 사설시조, 연시조 ①', date: '1/30(토)', releaseDate: '2027-01-23', area: '시조', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-gojeon-w5.json', label: '5주차 · 경기체가와 한시, 연시조 ②', date: '2/13(토)', releaseDate: '2027-01-30', area: '한시, 시조', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-gojeon-w6.json', label: '6주차 · 연시조 ③', date: '2/20(토)', releaseDate: '2027-02-13', area: '시조', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-gojeon-w7.json', label: '7주차 · 가사', date: '2/27(토)', releaseDate: '2027-02-20', area: '가사', status: 'active' },
      { week: 8, file: 'data/hw-y27-oreum-gojeon-w8.json', label: '8주차 · 조선 후기 가사', date: '다음 과정 첫 수업', releaseDate: '2027-02-27', area: '가사', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-gojeon-sat-yedam',
    year: 2027,
    academy: 'oreum',
    name: '고전문학 통합반 (토 예담T)',
    group: '고전문학',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 토 14:00',
    desc: '고전 시가 8주 완성. 교재 문제편 382문항을 8주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-gojeon-w1.json', label: '1주차 · OT, 고전 문학의 이해와 고대가요', date: '1/9(토)', releaseDate: '2027-01-02', area: '고대가요', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-gojeon-w2.json', label: '2주차 · 향가', date: '1/16(토)', releaseDate: '2027-01-09', area: '향가', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-gojeon-w3.json', label: '3주차 · 고려 가요', date: '1/23(토)', releaseDate: '2027-01-16', area: '고려 가요', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-gojeon-w4.json', label: '4주차 · 평시조와 사설시조, 연시조 ①', date: '1/30(토)', releaseDate: '2027-01-23', area: '시조', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-gojeon-w5.json', label: '5주차 · 경기체가와 한시, 연시조 ②', date: '2/13(토)', releaseDate: '2027-01-30', area: '한시, 시조', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-gojeon-w6.json', label: '6주차 · 연시조 ③', date: '2/20(토)', releaseDate: '2027-02-13', area: '시조', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-gojeon-w7.json', label: '7주차 · 가사', date: '2/27(토)', releaseDate: '2027-02-20', area: '가사', status: 'active' },
      { week: 8, file: 'data/hw-y27-oreum-gojeon-w8.json', label: '8주차 · 조선 후기 가사', date: '다음 과정 첫 수업', releaseDate: '2027-02-27', area: '가사', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-gojeon-sun-jiyeon',
    year: 2027,
    academy: 'oreum',
    name: '고전문학 (일 지연T)',
    group: '고전문학',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고2',
    period: '2027 겨울 · 일 10:00',
    desc: '고전 시가 8주 완성. 교재 문제편 382문항을 8주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-gojeon-w1.json', label: '1주차 · OT, 고전 문학의 이해와 고대가요', date: '1/10(일)', releaseDate: '2027-01-03', area: '고대가요', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-gojeon-w2.json', label: '2주차 · 향가', date: '1/17(일)', releaseDate: '2027-01-10', area: '향가', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-gojeon-w3.json', label: '3주차 · 고려 가요', date: '1/24(일)', releaseDate: '2027-01-17', area: '고려 가요', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-gojeon-w4.json', label: '4주차 · 평시조와 사설시조, 연시조 ①', date: '1/31(일)', releaseDate: '2027-01-24', area: '시조', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-gojeon-w5.json', label: '5주차 · 경기체가와 한시, 연시조 ②', date: '2/14(일)', releaseDate: '2027-01-31', area: '한시, 시조', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-gojeon-w6.json', label: '6주차 · 연시조 ③', date: '2/21(일)', releaseDate: '2027-02-14', area: '시조', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-gojeon-w7.json', label: '7주차 · 가사', date: '2/28(일)', releaseDate: '2027-02-21', area: '가사', status: 'active' },
      { week: 8, file: 'data/hw-y27-oreum-gojeon-w8.json', label: '8주차 · 조선 후기 가사', date: '다음 과정 첫 수업', releaseDate: '2027-02-28', area: '가사', status: 'active' }
    ]
  },
  // 문학개념어 일곱 반(2026-12-18 원장님): 숙제 파일 여덟 개를 일곱 반이 함께 쓰고, 반마다 검사일만 다름. 6주차에 고전 소설 단원을 함께 둠
  {
    id: 'y27-oreum-litterm-tue-yedam',
    year: 2027,
    academy: 'oreum',
    name: '문학개념어 (화 예담T)',
    group: '문학개념어',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 화 14:00',
    desc: '문학에도 개념이 있다. 8주 완성. 교재 기출 276문항을 8주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-litterm-w1.json', label: '1주차 · OT, 시 ① 처음 보는 시를 해석하는 방법', date: '1/12(화)', releaseDate: '2027-01-05', area: '시', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-litterm-w2.json', label: '2주차 · 시 ② 시상 전개 방식', date: '1/19(화)', releaseDate: '2027-01-12', area: '시', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-litterm-w3.json', label: '3주차 · 시 ③ 시의 표현 기법', date: '1/26(화)', releaseDate: '2027-01-19', area: '시', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-litterm-w4.json', label: '4주차 · 시 ④ 심상과 어조, 실전 해석', date: '2/2(화)', releaseDate: '2027-01-26', area: '시', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-litterm-w5.json', label: '5주차 · 소설 ① 소설의 3요소와 구성의 3요소', date: '2/9(화)', releaseDate: '2027-02-02', area: '소설', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-litterm-w6.json', label: '6주차 · 소설 ② 서술자와 시점, 고전 소설', date: '2/16(화)', releaseDate: '2027-02-09', area: '소설', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-litterm-w7.json', label: '7주차 · 극, 수필의 특징', date: '2/23(화)', releaseDate: '2027-02-16', area: '극, 수필', status: 'active' },
      { week: 8, file: 'data/hw-y27-oreum-litterm-w8.json', label: '8주차 · 문학의 실전 해석 방법', date: '다음 과정 첫 수업', releaseDate: '2027-02-23', area: '실전', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-litterm-wed-jiyeon',
    year: 2027,
    academy: 'oreum',
    name: '문학개념어 (수 지연T)',
    group: '문학개념어',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 수 10:00',
    desc: '문학에도 개념이 있다. 8주 완성. 교재 기출 276문항을 8주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-litterm-w1.json', label: '1주차 · OT, 시 ① 처음 보는 시를 해석하는 방법', date: '1/13(수)', releaseDate: '2027-01-06', area: '시', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-litterm-w2.json', label: '2주차 · 시 ② 시상 전개 방식', date: '1/20(수)', releaseDate: '2027-01-13', area: '시', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-litterm-w3.json', label: '3주차 · 시 ③ 시의 표현 기법', date: '1/27(수)', releaseDate: '2027-01-20', area: '시', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-litterm-w4.json', label: '4주차 · 시 ④ 심상과 어조, 실전 해석', date: '2/3(수)', releaseDate: '2027-01-27', area: '시', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-litterm-w5.json', label: '5주차 · 소설 ① 소설의 3요소와 구성의 3요소', date: '2/10(수)', releaseDate: '2027-02-03', area: '소설', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-litterm-w6.json', label: '6주차 · 소설 ② 서술자와 시점, 고전 소설', date: '2/17(수)', releaseDate: '2027-02-10', area: '소설', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-litterm-w7.json', label: '7주차 · 극, 수필의 특징', date: '2/24(수)', releaseDate: '2027-02-17', area: '극, 수필', status: 'active' },
      { week: 8, file: 'data/hw-y27-oreum-litterm-w8.json', label: '8주차 · 문학의 실전 해석 방법', date: '다음 과정 첫 수업', releaseDate: '2027-02-24', area: '실전', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-litterm-wed-woncheol',
    year: 2027,
    academy: 'oreum',
    name: '문학개념어 (수 원철T)',
    group: '문학개념어',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 수 10:00',
    desc: '문학에도 개념이 있다. 8주 완성. 교재 기출 276문항을 8주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-litterm-w1.json', label: '1주차 · OT, 시 ① 처음 보는 시를 해석하는 방법', date: '1/13(수)', releaseDate: '2027-01-06', area: '시', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-litterm-w2.json', label: '2주차 · 시 ② 시상 전개 방식', date: '1/20(수)', releaseDate: '2027-01-13', area: '시', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-litterm-w3.json', label: '3주차 · 시 ③ 시의 표현 기법', date: '1/27(수)', releaseDate: '2027-01-20', area: '시', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-litterm-w4.json', label: '4주차 · 시 ④ 심상과 어조, 실전 해석', date: '2/3(수)', releaseDate: '2027-01-27', area: '시', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-litterm-w5.json', label: '5주차 · 소설 ① 소설의 3요소와 구성의 3요소', date: '2/10(수)', releaseDate: '2027-02-03', area: '소설', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-litterm-w6.json', label: '6주차 · 소설 ② 서술자와 시점, 고전 소설', date: '2/17(수)', releaseDate: '2027-02-10', area: '소설', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-litterm-w7.json', label: '7주차 · 극, 수필의 특징', date: '2/24(수)', releaseDate: '2027-02-17', area: '극, 수필', status: 'active' },
      { week: 8, file: 'data/hw-y27-oreum-litterm-w8.json', label: '8주차 · 문학의 실전 해석 방법', date: '다음 과정 첫 수업', releaseDate: '2027-02-24', area: '실전', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-litterm-fri-eungyu',
    year: 2027,
    academy: 'oreum',
    name: '문학개념어 예비 고1 전용반 (금 은규T)',
    group: '문학개념어',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고1',
    period: '2027 겨울 · 금 10:00',
    desc: '문학에도 개념이 있다. 8주 완성. 교재 기출 276문항을 8주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-litterm-w1.json', label: '1주차 · OT, 시 ① 처음 보는 시를 해석하는 방법', date: '1/15(금)', releaseDate: '2027-01-08', area: '시', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-litterm-w2.json', label: '2주차 · 시 ② 시상 전개 방식', date: '1/22(금)', releaseDate: '2027-01-15', area: '시', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-litterm-w3.json', label: '3주차 · 시 ③ 시의 표현 기법', date: '1/29(금)', releaseDate: '2027-01-22', area: '시', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-litterm-w4.json', label: '4주차 · 시 ④ 심상과 어조, 실전 해석', date: '2/5(금)', releaseDate: '2027-01-29', area: '시', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-litterm-w5.json', label: '5주차 · 소설 ① 소설의 3요소와 구성의 3요소', date: '2/12(금)', releaseDate: '2027-02-05', area: '소설', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-litterm-w6.json', label: '6주차 · 소설 ② 서술자와 시점, 고전 소설', date: '2/19(금)', releaseDate: '2027-02-12', area: '소설', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-litterm-w7.json', label: '7주차 · 극, 수필의 특징', date: '2/26(금)', releaseDate: '2027-02-19', area: '극, 수필', status: 'active' },
      { week: 8, file: 'data/hw-y27-oreum-litterm-w8.json', label: '8주차 · 문학의 실전 해석 방법', date: '다음 과정 첫 수업', releaseDate: '2027-02-26', area: '실전', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-litterm',
    year: 2027,
    academy: 'oreum',
    name: '문학개념어 (금 가경T)',
    group: '문학개념어',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 금 14:00',
    desc: '문학에도 개념이 있다. 8주 완성. 교재 기출 276문항을 8주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-litterm-w1.json', label: '1주차 · OT, 시 ① 처음 보는 시를 해석하는 방법', date: '1/15(금)', releaseDate: '2027-01-08', area: '시', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-litterm-w2.json', label: '2주차 · 시 ② 시상 전개 방식', date: '1/22(금)', releaseDate: '2027-01-15', area: '시', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-litterm-w3.json', label: '3주차 · 시 ③ 시의 표현 기법', date: '1/29(금)', releaseDate: '2027-01-22', area: '시', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-litterm-w4.json', label: '4주차 · 시 ④ 심상과 어조, 실전 해석', date: '2/5(금)', releaseDate: '2027-01-29', area: '시', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-litterm-w5.json', label: '5주차 · 소설 ① 소설의 3요소와 구성의 3요소', date: '2/12(금)', releaseDate: '2027-02-05', area: '소설', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-litterm-w6.json', label: '6주차 · 소설 ② 서술자와 시점, 고전 소설', date: '2/19(금)', releaseDate: '2027-02-12', area: '소설', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-litterm-w7.json', label: '7주차 · 극, 수필의 특징', date: '2/26(금)', releaseDate: '2027-02-19', area: '극, 수필', status: 'active' },
      { week: 8, file: 'data/hw-y27-oreum-litterm-w8.json', label: '8주차 · 문학의 실전 해석 방법', date: '다음 과정 첫 수업', releaseDate: '2027-02-26', area: '실전', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-litterm-sun-woncheol',
    year: 2027,
    academy: 'oreum',
    name: '문학개념어 (일 원철T)',
    group: '문학개념어',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 일 10:00',
    desc: '문학에도 개념이 있다. 8주 완성. 교재 기출 276문항을 8주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-litterm-w1.json', label: '1주차 · OT, 시 ① 처음 보는 시를 해석하는 방법', date: '1/10(일)', releaseDate: '2027-01-03', area: '시', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-litterm-w2.json', label: '2주차 · 시 ② 시상 전개 방식', date: '1/17(일)', releaseDate: '2027-01-10', area: '시', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-litterm-w3.json', label: '3주차 · 시 ③ 시의 표현 기법', date: '1/24(일)', releaseDate: '2027-01-17', area: '시', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-litterm-w4.json', label: '4주차 · 시 ④ 심상과 어조, 실전 해석', date: '1/31(일)', releaseDate: '2027-01-24', area: '시', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-litterm-w5.json', label: '5주차 · 소설 ① 소설의 3요소와 구성의 3요소', date: '2/14(일)', releaseDate: '2027-01-31', area: '소설', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-litterm-w6.json', label: '6주차 · 소설 ② 서술자와 시점, 고전 소설', date: '2/21(일)', releaseDate: '2027-02-14', area: '소설', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-litterm-w7.json', label: '7주차 · 극, 수필의 특징', date: '2/28(일)', releaseDate: '2027-02-21', area: '극, 수필', status: 'active' },
      { week: 8, file: 'data/hw-y27-oreum-litterm-w8.json', label: '8주차 · 문학의 실전 해석 방법', date: '다음 과정 첫 수업', releaseDate: '2027-02-28', area: '실전', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-litterm-sun-eungyu',
    year: 2027,
    academy: 'oreum',
    name: '문학개념어 (일 은규T)',
    group: '문학개념어',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 일 14:00',
    desc: '문학에도 개념이 있다. 8주 완성. 교재 기출 276문항을 8주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-litterm-w1.json', label: '1주차 · OT, 시 ① 처음 보는 시를 해석하는 방법', date: '1/10(일)', releaseDate: '2027-01-03', area: '시', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-litterm-w2.json', label: '2주차 · 시 ② 시상 전개 방식', date: '1/17(일)', releaseDate: '2027-01-10', area: '시', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-litterm-w3.json', label: '3주차 · 시 ③ 시의 표현 기법', date: '1/24(일)', releaseDate: '2027-01-17', area: '시', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-litterm-w4.json', label: '4주차 · 시 ④ 심상과 어조, 실전 해석', date: '1/31(일)', releaseDate: '2027-01-24', area: '시', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-litterm-w5.json', label: '5주차 · 소설 ① 소설의 3요소와 구성의 3요소', date: '2/14(일)', releaseDate: '2027-01-31', area: '소설', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-litterm-w6.json', label: '6주차 · 소설 ② 서술자와 시점, 고전 소설', date: '2/21(일)', releaseDate: '2027-02-14', area: '소설', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-litterm-w7.json', label: '7주차 · 극, 수필의 특징', date: '2/28(일)', releaseDate: '2027-02-21', area: '극, 수필', status: 'active' },
      { week: 8, file: 'data/hw-y27-oreum-litterm-w8.json', label: '8주차 · 문학의 실전 해석 방법', date: '다음 과정 첫 수업', releaseDate: '2027-02-28', area: '실전', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-litterm-sun-jiyeon',
    year: 2027,
    academy: 'oreum',
    name: '문학개념어 예비 고1 전용반 (일 지연T)',
    group: '문학개념어',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고1',
    period: '2027 겨울 · 일 18:00',
    desc: '문학에도 개념이 있다. 8주 완성. 교재 기출 276문항을 8주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-litterm-w1.json', label: '1주차 · OT, 시 ① 처음 보는 시를 해석하는 방법', date: '1/10(일)', releaseDate: '2027-01-03', area: '시', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-litterm-w2.json', label: '2주차 · 시 ② 시상 전개 방식', date: '1/17(일)', releaseDate: '2027-01-10', area: '시', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-litterm-w3.json', label: '3주차 · 시 ③ 시의 표현 기법', date: '1/24(일)', releaseDate: '2027-01-17', area: '시', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-litterm-w4.json', label: '4주차 · 시 ④ 심상과 어조, 실전 해석', date: '1/31(일)', releaseDate: '2027-01-24', area: '시', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-litterm-w5.json', label: '5주차 · 소설 ① 소설의 3요소와 구성의 3요소', date: '2/14(일)', releaseDate: '2027-01-31', area: '소설', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-litterm-w6.json', label: '6주차 · 소설 ② 서술자와 시점, 고전 소설', date: '2/21(일)', releaseDate: '2027-02-14', area: '소설', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-litterm-w7.json', label: '7주차 · 극, 수필의 특징', date: '2/28(일)', releaseDate: '2027-02-21', area: '극, 수필', status: 'active' },
      { week: 8, file: 'data/hw-y27-oreum-litterm-w8.json', label: '8주차 · 문학의 실전 해석 방법', date: '다음 과정 첫 수업', releaseDate: '2027-02-28', area: '실전', status: 'active' }
    ]
  },
  // 독해기초 세 반(2026-12-18 원장님 진도): 수업은 8주, 숙제는 1~7주차(다음 주 단원 예습). 8주차 복합 지문 수업 뒤에는 숙제 없음
  {
    id: 'y27-oreum-dokhae-thu-eungyu',
    year: 2027,
    academy: 'oreum',
    name: '독해기초 (목 은규T)',
    group: '독해기초',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 목 14:00',
    desc: '지문을 읽는 눈 8주 완성. 리뉴얼 교재의 기출 175문항을 7주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-dokhae-w1.json', label: '1주차 · 지문 독해의 아주 간단한 도구 예습', date: '1/14(목)', releaseDate: '2027-01-07', area: '도구', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-dokhae-w2.json', label: '2주차 · 내용 전개 방식 ① 예습', date: '1/21(목)', releaseDate: '2027-01-14', area: '내용 전개 방식', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-dokhae-w3.json', label: '3주차 · 내용 전개 방식 ② 예습', date: '1/28(목)', releaseDate: '2027-01-21', area: '내용 전개 방식', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-dokhae-w4.json', label: '4주차 · 독해의 눈 ①~③ 예습', date: '2/4(목)', releaseDate: '2027-01-28', area: '독해의 눈', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-dokhae-w5.json', label: '5주차 · 독해의 눈 ④~⑥ 예습', date: '2/11(목)', releaseDate: '2027-02-04', area: '독해의 눈', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-dokhae-w6.json', label: '6주차 · 독해의 눈 ⑦~⑨ 예습', date: '2/18(목)', releaseDate: '2027-02-11', area: '독해의 눈', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-dokhae-w7.json', label: '7주차 · 신유형 복합 지문 예습', date: '2/25(목)', releaseDate: '2027-02-18', area: '복합 지문', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-dokhae-sat-yedam',
    year: 2027,
    academy: 'oreum',
    name: '독해기초 (토 예담T)',
    group: '독해기초',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 토 18:00',
    desc: '지문을 읽는 눈 8주 완성. 리뉴얼 교재의 기출 175문항을 7주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-dokhae-w1.json', label: '1주차 · 지문 독해의 아주 간단한 도구 예습', date: '1/9(토)', releaseDate: '2027-01-02', area: '도구', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-dokhae-w2.json', label: '2주차 · 내용 전개 방식 ① 예습', date: '1/16(토)', releaseDate: '2027-01-09', area: '내용 전개 방식', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-dokhae-w3.json', label: '3주차 · 내용 전개 방식 ② 예습', date: '1/23(토)', releaseDate: '2027-01-16', area: '내용 전개 방식', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-dokhae-w4.json', label: '4주차 · 독해의 눈 ①~③ 예습', date: '1/30(토)', releaseDate: '2027-01-23', area: '독해의 눈', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-dokhae-w5.json', label: '5주차 · 독해의 눈 ④~⑥ 예습', date: '2/13(토)', releaseDate: '2027-01-30', area: '독해의 눈', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-dokhae-w6.json', label: '6주차 · 독해의 눈 ⑦~⑨ 예습', date: '2/20(토)', releaseDate: '2027-02-13', area: '독해의 눈', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-dokhae-w7.json', label: '7주차 · 신유형 복합 지문 예습', date: '2/27(토)', releaseDate: '2027-02-20', area: '복합 지문', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-dokhae-sun-jiyeon',
    year: 2027,
    academy: 'oreum',
    name: '독해기초 (일 지연T)',
    group: '독해기초',   // 숙제가 같은 반끼리 학생 화면에서 한 카드로 묶음
    grade: '예비 고1, 고2',
    period: '2027 겨울 · 일 14:00',
    desc: '지문을 읽는 눈 8주 완성. 리뉴얼 교재의 기출 175문항을 7주 숙제로 모두 풉니다.',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-dokhae-w1.json', label: '1주차 · 지문 독해의 아주 간단한 도구 예습', date: '1/10(일)', releaseDate: '2027-01-03', area: '도구', status: 'active' },
      { week: 2, file: 'data/hw-y27-oreum-dokhae-w2.json', label: '2주차 · 내용 전개 방식 ① 예습', date: '1/17(일)', releaseDate: '2027-01-10', area: '내용 전개 방식', status: 'active' },
      { week: 3, file: 'data/hw-y27-oreum-dokhae-w3.json', label: '3주차 · 내용 전개 방식 ② 예습', date: '1/24(일)', releaseDate: '2027-01-17', area: '내용 전개 방식', status: 'active' },
      { week: 4, file: 'data/hw-y27-oreum-dokhae-w4.json', label: '4주차 · 독해의 눈 ①~③ 예습', date: '1/31(일)', releaseDate: '2027-01-24', area: '독해의 눈', status: 'active' },
      { week: 5, file: 'data/hw-y27-oreum-dokhae-w5.json', label: '5주차 · 독해의 눈 ④~⑥ 예습', date: '2/14(일)', releaseDate: '2027-01-31', area: '독해의 눈', status: 'active' },
      { week: 6, file: 'data/hw-y27-oreum-dokhae-w6.json', label: '6주차 · 독해의 눈 ⑦~⑨ 예습', date: '2/21(일)', releaseDate: '2027-02-14', area: '독해의 눈', status: 'active' },
      { week: 7, file: 'data/hw-y27-oreum-dokhae-w7.json', label: '7주차 · 신유형 복합 지문 예습', date: '2/28(일)', releaseDate: '2027-02-21', area: '복합 지문', status: 'active' }
    ]
  },
  {
    id: 'y27-oreum-go3',
    confidence: true,   // 확신 표시(○ △ ×) 받는 반(js/conf.js)
    year: 2027,
    academy: 'oreum',
    name: '고3 정규반',
    grade: '고3',
    period: '2027',
    desc: '매주 평가원 기출 1회분과 교재 예습',
    weeks: [
      { week: 1, file: 'data/hw-y27-oreum-go3-w1.json', label: '1주차 · 17년 6월 모평, 고전소설과 현대소설', date: '1/8(금), 1/9(토)', releaseDate: '2027-01-01', area: '수능 국어 전 영역', status: 'active' }
    ]
  },

  // ┌─ 새 수업 추가 예시 (주석 해제해서 사용) ─────────────────────────
  // {
  //   id: 'dokseo'
  //   name: '독서 논리 특강'
  //   grade: '고3'
  //   desc: '인문·과학·기술·경제 지문의 정보 구조를 잡는 6주 과정.'
  //   period: '2026 여름방학'
  //   weeks: [
  //     { week: 1, file: 'data/hw-dokseo-w1.json', label: '1주차 · 인문', area: '인문', status: 'active' }
  //   ]
  // }
  // └────────────────────────────────────────────────────────────────

];
