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
 * status: 'active'(진행중) | 'tentative'(예정/준비중) | 'closed'(마감)
 *
 * roster: (선택) 수강생 이름 배열. 넣어두면 대시보드 '학생별 리포트'에서
 *         주차를 선택했을 때 '미제출자'를 자동으로 골라 독려 코멘트를 띄워줍니다.
 *         학생이 입력하는 이름과 정확히 일치해야 합니다.
 */

/* ▣ 학원 목록 — 학생은 [학원 선택 → 수업 선택 → 주차] 순으로 들어갑니다.
 *    각 강좌의 academy 값이 아래 id와 연결됩니다. (academy 없으면 'oreum'으로 간주) */
window.ACADEMY_LIST = [
  { id: 'oreum', name: '[오름] 국어학원', desc: '고3 정규반' },
  { id: 'hanti', name: 'MEXX 학원', desc: '종합반과 단과 강좌' }
];

window.COURSE_LIST = [

  // ═══ 고3 정규반 (월별 → 주차) ═══
  {
    id: 'go3-regular',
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
    academy: 'hanti',
    name: '화법과언어(연합반)',
    grade: '고2',
    period: '연합반',
    roster: ['김도윤','김서윤','박호진','배지환','손영서','유현승','장이준'],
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
      { week: 14, file: 'data/hw-hanti-dan-h2-suneung-s4-1.json', label: '시즌4 1주차 · 교재+워크북 (평가원 기출 ①)', date: '12/6(일)', releaseDate: '2026-11-29', area: '수능 독서·문학', status: 'active' }
    ]
  },

  // ┌─ 새 수업 추가 예시 (주석 해제해서 사용) ─────────────────────────
  // {
  //   id: 'dokseo',
  //   name: '독서 논리 특강',
  //   grade: '고3',
  //   desc: '인문·과학·기술·경제 지문의 정보 구조를 잡는 6주 과정.',
  //   period: '2026 여름방학',
  //   weeks: [
  //     { week: 1, file: 'data/hw-dokseo-w1.json', label: '1주차 · 인문', area: '인문', status: 'active' },
  //   ]
  // },
  // └────────────────────────────────────────────────────────────────

];
