/*!
 * International Students in Korea — Korean Localization (ko)
 * Copyright © 2026 Camila Saldivia. All rights reserved.
 */
(() => {
  "use strict";

  const params = new URLSearchParams(window.location.search);
  const qLang = params.get("lang");
  let savedLang = null;
  try {
    if (qLang === "ko" || qLang === "en") {
      localStorage.setItem("kr_students_lang", qLang);
    }
    savedLang = localStorage.getItem("kr_students_lang");
  } catch (e) {}

  const isKo =
    qLang === "ko" ||
    (qLang !== "en" && (document.documentElement.lang === "ko" || savedLang === "ko"));

  document.documentElement.lang = isKo ? "ko" : "en";

  // Load Korean web fonts on demand so English sessions skip CJK font payload
  if (isKo && document.head && !document.getElementById("koFontsLink")) {
    const link = document.createElement("link");
    link.id = "koFontsLink";
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&family=Noto+Serif+KR:wght@700;900&display=swap";
    document.head.appendChild(link);
  }

  const PROV_KO = {
    Seoul: "서울",
    Busan: "부산",
    Daegu: "대구",
    Incheon: "인천",
    Gwangju: "광주",
    Daejeon: "대전",
    Ulsan: "울산",
    Sejong: "세종",
    Gyeonggi: "경기",
    Gangwon: "강원",
    Chungbuk: "충북",
    Chungnam: "충남",
    Jeonbuk: "전북",
    Jeonnam: "전남",
    Gyeongbuk: "경북",
    Gyeongnam: "경남",
    Jeju: "제주"
  };

  const K = (c, t) =>
    `<b class="k" style="background:color-mix(in srgb,var(--${c}) 30%,#ffffff)">${t}</b>`;

  const MINI_PERSON_SHAPES =
    '<circle cx="12" cy="6" r="5.5"/><rect x="4" y="13" width="16" height="15" rx="6"/>' +
    '<rect class="am a1" x="5.2" y="16" width="3.6" height="12.5" rx="1.8"/>' +
    '<rect class="am a2" x="15.2" y="16" width="3.6" height="12.5" rx="1.8"/>' +
    '<rect x="6.5" y="24" width="4.5" height="15" rx="2"/><rect x="13" y="24" width="4.5" height="15" rx="2"/>';

  const P = (n, col) =>
    `<span class="pnum">${n}<svg class="inline-person inline-person-sm" viewBox="0 0 24 40" aria-hidden="true" style="fill:var(--${col})">${MINI_PERSON_SHAPES}</svg></span>`;

  const KO_UI = {
    locale: "ko-KR",
    fontSans: '"Noto Sans KR", "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    genderMapTitle: "성별 유학생 분포",
    genderMapCap: "2026년 4월 · 아이콘 1명 ≈ 유학생 약 3,000명",
    dotsMapTitle: "두 지역에 100명 중 51명이 집중",
    dotsMapCap: "2026년 4월 · 아이콘 1명 ≈ 유학생 약 3,000명",
    rankingHead: "순위",
    womenLabel: "여성",
    menLabel: "남성",
    mapMetaFull: (w, m) => `여성 ${w}% · 남성 ${m}%`,
    studentsCount: (num, share) => `<strong>${num}</strong>명 (${share}%)`,
    provAria: (name, num) => `${name}: 유학생 ${num}명`,
    closeRegion: "지역 정보 닫기",
    closeCountry: "국가 정보 닫기",
    closeModal: "닫기",
    resetCampus: "캠퍼스 선택 해제",
    of2500: "2,500명 중",
    outOf10: "10점 만점",
    per100: (n) => `${n}/100명`,
    surveyCount: (val, pct) => `${val}명 (${pct}%)`,
    univZones: [
      { name: "서울", short: "서울" },
      { name: "경기·인천", short: "경기·인천" },
      { name: "영남권", short: "부산·대구·경상" },
      { name: "충청권", short: "대전·충청" },
      { name: "호남·강원·제주", short: "호남·강원·제주" }
    ],
    univRank: (rank) => `전국 ${rank}위`,
    univSegs: { ug: "학부", ma: "석사", phd: "박사", lang: "어학", oth: "기타" },
    univNoMatchTitle: "389개 캠퍼스 중 검색 결과 없음",
    univNoMatchHint: "다른 한글·영문 대학명이나 지역명으로 검색해 보세요.",
    univLegendCap: (count, tot) => `전국 ${count}개 캠퍼스 · 총 ${tot}명`,
    globeRank: (rank, total, cont) => `전체 ${total}개국 중 ${rank}위 · ${cont}`,
    globeSegs: { ug: "학부", grad: "대학원", lang: "어학", oth: "기타" },
    globeLegendCap: (tot) => `191개국 · 유학생 ${tot}명 · 2026년 통계`,
    lineSeries: { c: "중국", v: "베트남", u: "우즈베키스탄", o: "기타 국가" },
    seeOthersBtn: "기타 국가 자세히 보기 ▸",
    drillTitle: "‘기타 국가’에는 어떤 나라들이 있을까?",
    drillSub: "중국·베트남·우즈베키스탄을 제외한 110,864명의 국가별 분포 (2026년 4월)",
    drillFoot: "출처: KEDI 2026년 외국인 유학생 통계 (총 191개국). Esc 또는 × 버튼으로 돌아갈 수 있습니다.",
    drillMoreAria: (n) => `나머지 ${n}개국 전체 보기`,
    drillMoreTitle: (n) => `그 외 ${n}개국`,
    drillMoreSub: (tot, n) => `2026년 4월 기준 ${n}개 국가·지역 출신 유학생 ${tot}명`,
    drillMorePlaceholder: (n) => `${n}개국 검색 (한글 / EN)…`,
    drillMoreAriaSearch: (n) => `그 외 ${n}개국 검색`,
    drillMoreEmpty: (q) => `“${q}”에 해당하는 국가가 없습니다.`,
    drillMoreFoot: "출처: KEDI 2026년 외국인 유학생 통계 (총 191개국). Esc 또는 × 버튼으로 닫을 수 있습니다.",
    backBtn: "← 돌아가기",
    backAria: "요약으로 돌아가기",
    barCountLabel: (yr, num) => (yr ? `${yr}년 · ${num}명` : `${num}명`),
    barYearLabel: (yr) => `${yr}년`,
    barStudentsLabel: (num) => `${num}명`,
    chapters: {
      intro: "도입",
      history: "추이",
      origins: "출신국",
      world: "세계",
      degrees: "학위",
      gender: "성별",
      regions: "지역",
      campuses: "대학",
      satisfaction: "만족도",
      future: "미래"
    }
  };

  const EN_UI = {
    locale: "en-US",
    fontSans: '"DM Sans", system-ui, sans-serif',
    genderMapTitle: "Students by gender",
    genderMapCap: "April 2026 · each icon is about 3,000 students",
    dotsMapTitle: "Two regions host 51 in 100 students",
    dotsMapCap: "April 2026 · each icon is about 3,000 students",
    rankingHead: "Ranking",
    womenLabel: "women",
    menLabel: "men",
    mapMetaFull: (w, m) => `${w}% women · ${m}% men`,
    studentsCount: (num, share) => `<strong>${num}</strong> ${num === "1" ? "student" : "students"} (${share}%)`,
    provAria: (name, num) => `${name}: ${num} students`,
    closeRegion: "Close region details",
    closeCountry: "Close country details",
    closeModal: "Close",
    resetCampus: "Reset campus selection",
    of2500: "of 2,500",
    outOf10: "out of 10",
    per100: (n) => `${n}/100`,
    surveyCount: (val, pct) => `${val} (${pct}%)`,
    univZones: null,
    univRank: (rank) => `Rank #${rank} in Korea`,
    univSegs: { ug: "UG", ma: "MA", phd: "PhD", lang: "Lang", oth: "Other" },
    univNoMatchTitle: "No match in 389 campuses",
    univNoMatchHint: "Try another English, Korean, or region name.",
    univLegendCap: (count, tot) => `All ${count} host campuses · ${tot} students`,
    globeRank: (rank, total, cont) => `Rank #${rank} of ${total} · ${cont}`,
    globeSegs: { ug: "UG", grad: "Grad", lang: "Lang", oth: "Other" },
    globeLegendCap: (tot) => `191 countries · ${tot} students · 2026 Data`,
    lineSeries: { c: "China", v: "Vietnam", u: "Uzbekistan", o: "Others" },
    seeOthersBtn: "See the other countries ▸",
    drillTitle: "What’s inside “Others”?",
    drillSub: "The 110,864 students from outside China, Vietnam and Uzbekistan, by country, April 2026",
    drillFoot: "Source: KEDI 2026 international student statistics (191 countries total). Press Esc or tap × to go back.",
    drillMoreAria: (n) => `Show all ${n} more countries`,
    drillMoreTitle: (n) => `${n} more countries`,
    drillMoreSub: (tot, n) => `${tot} students from ${n} countries and territories, April 2026`,
    drillMorePlaceholder: (n) => `Search ${n} countries…`,
    drillMoreAriaSearch: (n) => `Search the ${n} more countries`,
    drillMoreEmpty: (q) => `No countries match “${q}”.`,
    drillMoreFoot: "Source: KEDI 2026 international student statistics (191 countries total). Press Esc or tap × to close.",
    backBtn: "← Back",
    backAria: "Back to summary",
    barCountLabel: (yr, num) => (yr ? `${yr} · ${num} Students` : `${num} Students`),
    barYearLabel: (yr) => `${yr}`,
    barStudentsLabel: (num) => `${num} Students`,
    chapters: null
  };

  function uShortKo(kor) {
    if (!kor) return "";
    if (kor === "서울과학기술대학교") return "서울과기대";
    if (kor === "한국외국어대학교") return "한국외대";
    if (kor === "한국과학기술원") return "KAIST";
    if (kor === "한국방송통신대학교") return "방통대";
    return kor
      .replace(/여자대학교$/, "여대")
      .replace(/전문대학교$/, "전문대")
      .replace(/과학기술대학교$/, "과기대")
      .replace(/대학교$/, "대")
      .replace(/대학원대학교$/, "대학원대");
  }

  window.KOREA_I18N = {
    isKo,
    ui: isKo ? KO_UI : EN_UI,
    prov: (en) => (isKo ? PROV_KO[en] || en : en),
    uShort: (eng, kor, fallback) => (isKo ? uShortKo(kor) : fallback),
    fmtCount: (v) => {
      if (isKo) return v >= 1000 ? `${(v / 1000).toFixed(1)}천` : `${v}명`;
      return v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v);
    },
    fmtAxisK: (v) => {
      if (v === 0) return "0";
      return isKo ? `${v / 1000}천` : `${v / 1000}k`;
    },
    switchLang: (next) => {
      try {
        localStorage.setItem("kr_students_lang", next);
        sessionStorage.setItem("kr_students_scroll", String(Math.round(window.scrollY || 0)));
      } catch (e) {}
      const url = new URL(window.location.href);
      url.searchParams.set("lang", next);
      window.location.href = url.toString();
    }
  };

  // Restore scroll position smoothly after language toggle
  try {
    const savedY = sessionStorage.getItem("kr_students_scroll");
    if (savedY !== null) {
      sessionStorage.removeItem("kr_students_scroll");
      const y = parseInt(savedY, 10);
      if (Number.isFinite(y) && y > 0) {
        window.addEventListener("load", () => {
          window.scrollTo({ top: y, behavior: "auto" });
        });
      }
    }
  } catch (e) {}

  if (!isKo) return;

  /* ========================================================================
     1. Translate Static DOM Copy in index.html
     ======================================================================== */
  document.title = "한국의 외국인 유학생";
  const koDesc =
    "2026년 4월 기준 한국 고등교육기관에 재학 중인 외국인 유학생 307,464명의 국적, 학위, 지역, 캠퍼스, 서울 생활 만족도를 살펴보는 인터랙티브 스토리텔링.";
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", koDesc);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute("content", document.title);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute("content", koDesc);
  const ogSite = document.querySelector('meta[property="og:site_name"]');
  if (ogSite) ogSite.setAttribute("content", document.title);
  const ogLocale = document.querySelector('meta[property="og:locale"]');
  if (ogLocale) ogLocale.setAttribute("content", "ko_KR");
  const twTitle = document.querySelector('meta[name="twitter:title"]');
  if (twTitle) twTitle.setAttribute("content", document.title);
  const twDesc = document.querySelector('meta[name="twitter:description"]');
  if (twDesc) twDesc.setAttribute("content", koDesc);
  const langToggleEl = document.getElementById("langToggle");
  if (langToggleEl) langToggleEl.setAttribute("aria-label", "언어 전환");

  const chapHandle = document.getElementById("chapHandle");
  if (chapHandle) chapHandle.setAttribute("aria-label", "챕터 내비게이션 열기");
  const chapHandleLabel = document.getElementById("chapHandleLabel");
  if (chapHandleLabel) chapHandleLabel.textContent = "도입";
  const chapNav = document.getElementById("chapNav");
  if (chapNav) chapNav.setAttribute("aria-label", "스토리 챕터");

  const h1 = document.querySelector("header h1");
  if (h1) {
    h1.innerHTML = "한국의 외국인 유학생이<br><mark>100명의 학급</mark>이라면…";
  }

  const heroP = document.querySelector("header .hero-inner p");
  if (heroP) {
    const personSvg = heroP.querySelector("svg.inline-person");
    const svgHtml = personSvg ? personSvg.outerHTML : "";
    heroP.innerHTML =
      `아이콘 ${svgHtml} 1명은 2026년 4월 기준 한국 대학·대학원에 재학 중인 외국인 유학생 307,464명 중 약 3,000명을 뜻합니다. ` +
      `아래로 스크롤하며 이들이 누구인지, 어디에서 왔고 어디서 공부하는지 살펴보세요.`;
  }

  const heroArrow = document.querySelector("header .arrow");
  if (heroArrow) heroArrow.setAttribute("aria-label", "아래로 스크롤하여 시작");

  const drillEl = document.getElementById("drill");
  if (drillEl) drillEl.setAttribute("aria-label", "‘기타 국가’ 세부 현황");

  const mapRankEl = document.getElementById("mapRank");
  if (mapRankEl) mapRankEl.setAttribute("aria-label", "외국인 유학생 수 기준 전국 시도 순위");

  const univWrapEl = document.getElementById("univWrap");
  if (univWrapEl) univWrapEl.setAttribute("aria-label", "전국 389개 유학생 유치 캠퍼스 가로 롤리팝 그래프");
  const univModes = document.querySelector(".univ-modes");
  if (univModes) univModes.setAttribute("aria-label", "대학 그래프 보기 방식");
  const modeLabels = { all: "순위별", region: "권역별", type: "유형별" };
  document.querySelectorAll(".univ-modes .umode").forEach((btn) => {
    const m = btn.dataset.m;
    if (modeLabels[m]) btn.textContent = modeLabels[m];
  });

  const univSearchEl = document.getElementById("univSearch");
  if (univSearchEl) {
    univSearchEl.placeholder = "389개 캠퍼스 검색 (한글 / EN)…";
    univSearchEl.setAttribute("aria-label", "전국 389개 외국인 유학생 유치 대학 검색");
  }
  const univZoomGrp = document.querySelector(".univ-zoom");
  if (univZoomGrp) univZoomGrp.setAttribute("aria-label", "그래프 간격 확대·축소");
  const uzOut = document.getElementById("univZoomOut");
  if (uzOut) {
    uzOut.setAttribute("aria-label", "축소");
    uzOut.title = "축소";
  }
  const uzReset = document.getElementById("univZoomReset");
  if (uzReset) {
    uzReset.setAttribute("aria-label", "100% 배율로 초기화");
    uzReset.title = "배율 초기화";
  }
  const uzIn = document.getElementById("univZoomIn");
  if (uzIn) {
    uzIn.setAttribute("aria-label", "확대");
    uzIn.title = "확대";
  }
  const univSliderEl = document.getElementById("univSlider");
  if (univSliderEl) univSliderEl.setAttribute("aria-label", "389개 캠퍼스 가로 탐색 슬라이더");

  const globeTitle = document.getElementById("globeTitle");
  if (globeTitle) {
    const gp = document.getElementById("globePerson");
    const gpHtml = gp ? gp.outerHTML : "";
    globeTitle.innerHTML = `그들은 <mark>어디에서</mark> <span class="gt-end">왔을까? ${gpHtml}</span>`;
  }
  const globeWrapEl = document.getElementById("globeWrap");
  if (globeWrapEl) {
    globeWrapEl.setAttribute("aria-label", "한국으로 유학생을 보낸 전 세계 191개국 3D 인터랙티브 지구본");
  }

  const footerH2 = document.querySelector("footer h2");
  if (footerH2) footerH2.innerHTML = "이제 <mark>다음은?</mark>";
  const closingNote = document.querySelector("footer .closing-note");
  if (closingNote) {
    closingNote.textContent =
      "한국은 목표 시점보다 1년 앞서 유학생 30만 명 시대를 열었습니다. 이제 중요한 질문은 ‘얼마나 많이 유치할 것인가’가 아니라, 이 인재들이 한국 사회에 뿌리내리고 함께 미래를 만들어 갈 수 있을지입니다.";
  }
  const footerSrc = document.querySelector("footer .sources");
  if (footerSrc) {
    footerSrc.innerHTML =
      "<b>출처:</b> 교육부·한국교육개발원(KEDI / KESS) 연도별 외국인 유학생 통계(1999~2026년, 매년 4월 1일 기준) — 국가·대륙별, 대학별(본·분교 통합), 재원별, 학위과정별, 시도별, 성별 2026년 공식 집계 포함. " +
      "2026년 9월 정책 전환 내용은 교육부 발표 관련 언론 보도(코리아헤럴드, 서울즈)를 참고했습니다. " +
      "2010~2026년 국적별 추이 그래프에서 ‘기타 국가’는 중국·베트남·우즈베키스탄을 제외한 모든 국가(2026년 기준 네팔·몽골 등 188개국)를 합산했으며, 2010~2014년 수치는 2015년 이후 KEDI 집계 기준에 맞춰 재외동포 항목을 해당 출신국에 통합했습니다. " +
      "시도 경계는 통계청(KOSTAT, 2018) 자료를 시각화에 맞게 단순화했습니다. " +
      "서울 거주 외국인의 만족도, 정주 의향, 생활 애로사항 및 지역사회 유대 수치는 2025 서울서베이(서울특별시, 외국인 2,500명 조사, 2026년 2월 이투데이·조선일보·코리아타임스 보도)를 인용했습니다. " +
      "100명 아이콘은 직관적인 비교를 위해 최대잔여법(largest-remainder)으로 반올림했습니다.";
  }
  const footerCredits = document.getElementById("footerCredits");
  if (footerCredits) {
    footerCredits.innerHTML =
      '<p class="copyright">© 2026 Camila Saldivia. All rights reserved.</p>' +
      '<p class="credit-note"><b>크레딧:</b> 기획·디자인·데이터 시각화·개발: Camila Saldivia · ' +
      "공공데이터 출처: 교육부·한국교육개발원(KEDI), 통계청(KOSTAT), 서울특별시 · 서체: Fraunces, DM Sans, Noto Sans KR.</p>";
  }

  /* ========================================================================
     2. Translate Data Modules (js/data.js & js/globe-data.js)
     ======================================================================== */
  const D = window.KoreaStudentsData;
  if (!D) return;

  const LINE_NOTE_KO = "출처: KEDI 연도별 통계 (2010~2026) · 기타 국가 = 중국·베트남·우즈베키스탄 제외 전체";

  const TS_KO = [
    {
      h: "1999~2007: 첫 번째 물결",
      t: `1999년 한국의 외국인 유학생은 ${P("3,418명", "c")}에 불과했습니다. 2007년에는 ${P("49,270명", "l")}으로 늘었고, 2010년에는 ${P("83,842명", "u")}에 이르렀습니다.`
    },
    {
      h: "2008~2014: 숨 고르기",
      t: `유학생 수는 2011년 ${P("89,537명", "o")}으로 정점을 찍은 뒤 2014년 ${P("84,891명", "v")}까지 잠시 주춤했습니다.`
    },
    {
      h: "2015~2019: 가파른 반등",
      t: `2015년 ${P("91,332명", "u")}에서 2019년 ${P("160,165명", "c")}으로, 불과 4년 만에 75% 급증했습니다.`
    },
    {
      h: "2020~2021: 팬데믹의 멈춤",
      t: `코로나19 팬데믹 기간에는 2020년 ${P("153,695명", "o")}, 2021년 ${P("152,281명", "l")}으로 일시 감소했습니다.`
    },
    {
      h: "2022~2026: 기록적인 급증",
      t: `2024년 ${P("208,962명", "c")}, 2025년 ${P("253,434명", "u")}을 거쳐 2026년 ${P("307,464명", "v")}을 돌파했습니다. 팬데믹 이전인 2019년의 거의 두 배 규모입니다.`
    },
    {
      h: "주로 어느 나라에서 왔을까?",
      t: "같은 출발선에서 국가별 변화를 비교하기 위해 차트를 2010~2026년 구간으로 확대합니다. 계속 스크롤하면 연도별 국적 경쟁이 펼쳐집니다."
    },
    {
      h: "2010~2014: 중국의 압도적 비중과 조정",
      t: `2010년 중국은 ${P("59,490명", "c")}(전체의 71%)으로 압도적 1위였으나 2014년 ${P("50,336명", "c")}으로 완만히 줄었습니다. 같은 해 베트남은 ${P("3,181명", "v")}, 기타 국가는 ${P("30,620명", "o")}으로 늘었습니다.`
    },
    {
      h: "2015~2019: 베트남의 도약",
      t: `중국이 2019년 ${P("71,067명", "c")}으로 반등하는 사이, 베트남은 2015년 ${P("4,451명", "v")}에서 2019년 ${P("37,426명", "v")}으로 8배 넘게 급증했고 우즈베키스탄도 ${P("7,492명", "u")}에 달했습니다.`
    },
    {
      h: "2020~2023: 정체를 딛고 다시 상승",
      t: `중국이 2023년 ${P("68,065명", "c")} 선에서 보합세를 유지하는 동안, 베트남은 ${P("43,361명", "v")}으로 올라섰고 우즈베키스탄은 ${P("10,409명", "u")}을 넘어섰습니다.`
    },
    {
      h: "2024~2025: 좁혀진 격차",
      t: `베트남은 2023년 ${P("43,361명", "v")}에서 2025년 ${P("75,144명", "v")}으로 뛰어오르며 중국(${P("76,541명", "c")})을 턱밑까지 추격했습니다.`
    },
    {
      h: "2026: 베트남, 1위에 올라서다",
      t: `베트남 유학생이 ${P("96,834명", "v")}에 이르며 중국(${P("78,890명", "c")})을 제치고 최대 유학생 출신국이 되었습니다.`
    },
    {
      h: "다른 국가들도 함께 늘고 있다",
      t: `2010년 이후 우즈베키스탄은 ${P("427명", "u")}에서 ${P("20,876명", "u")}으로 늘었고, 네팔(${P("20,118명", "l")})·몽골(${P("17,189명", "o")})·미얀마(${P("11,372명", "v")})가 이끄는 기타 국가 전체도 ${P("22,006명", "o")}에서 ${P("110,864명", "o")}으로 급증했습니다. ‘기타 국가’를 클릭해 2026년 세부 현황을 확인해 보세요.`
    }
  ];

  D.TS.forEach((step, idx) => {
    if (TS_KO[idx]) {
      step.h = TS_KO[idx].h;
      step.t = TS_KO[idx].t;
    }
    if (step.note) step.note = LINE_NOTE_KO;
  });

  const NAT_KO = [
    ["c", "중국"],
    ["v", "베트남"],
    ["u", "우즈베키스탄"],
    ["l", "몽골"],
    ["o", "기타 국가"]
  ];
  const PRG_KO = [
    ["l", "어학연수"],
    ["c", "학부"],
    ["o", "대학원"],
    ["n", "기타 연수"]
  ];
  const GEN_KO = [
    ["v", "여성"],
    ["c", "남성"]
  ];

  const S_KO = [
    {
      h: "100명 중 92명은 아시아 출신",
      t: `2026년 기준 유학생 100명 중 ${K("u", "92명")}은 ${K("u", "아시아")}(283,138명)에서 왔습니다. ${K("v", "유럽")}은 약 5명(14,065명), ${K("l", "아프리카·아메리카·오세아니아")}를 모두 합쳐도 4명 미만(10,261명)입니다.`,
      lg: [["u", "아시아"], ["v", "유럽"], ["l", "그 외 대륙"]]
    },
    {
      h: "2010년: 한 나라가 압도하던 시절",
      t: `100명 중 ${K("c", "71명")}이 ${K("c", "중국")} 출신(83,842명 중 59,490명)이었습니다. ${K("v", "베트남")}은 100명 중 2명(1,919명)으로, ${K("l", "몽골")}(100명 중 4명, 3,335명)보다 적었습니다.`,
      lg: NAT_KO
    },
    {
      h: "2025년: 중국을 따라잡은 베트남",
      t: `2010년 이후 ${K("v", "베트남")} 유학생은 39배 증가해 75,144명이 되었고, ${K("c", "중국")}은 29% 늘어 76,541명을 기록했습니다. 두 나라가 나란히 100명 중 약 ${K("v", "30명")}씩 차지합니다.`,
      lg: NAT_KO
    },
    {
      h: "2026년: 선두에 선 베트남",
      t: `2026년 4월 공식 통계에서 ${K("v", "베트남")}이 96,834명(31.5%)으로 1위를 차지했고, ${K("c", "중국")} 78,890명(25.7%), ${K("u", "우즈베키스탄")} 20,876명(6.8%), ${K("l", "네팔")} 20,118명(6.5%)이 뒤를 이으며 몽골(17,189명)을 앞질렀습니다.`,
      lg: [["v", "베트남"], ["c", "중국"], ["u", "우즈베키스탄"], ["l", "네팔"], ["o", "기타 국가"]]
    },
    {
      h: "중국",
      t: `비슷한 규모라도 유학 경로는 크게 다릅니다. 2026년 중국 유학생 100명 중 ${K("o", "37명")}이 대학원 과정(28,896명)에 재학 중이며, 어학연수는 6명 미만(4,339명)입니다.`,
      lg: PRG_KO
    },
    {
      h: "베트남",
      t: `2026년 베트남 유학생 100명 중 ${K("l", "39명")}은 어학연수 과정(37,424명), 12명은 대학원(11,839명)에 재학 중이며, ${K("c", "48명")}이 학부생입니다.`,
      lg: PRG_KO
    },
    {
      h: "네팔",
      t: `2026년 네팔 유학생 100명 중 ${K("c", "87명")}(20,118명 중 17,383명)이 학부 과정에 집중되어 있으며, 어학연수생은 3명에 불과합니다.`,
      lg: PRG_KO.slice(0, 3)
    },
    {
      h: "그들은 어디에서 <mark>왔을까?</mark>",
      t: "주요 유학생 송출국을 넘어, 전 세계 모든 대륙의 191개 국가와 지역에서 유학생들이 한국을 찾고 있습니다."
    },
    {
      h: "191개국에서 한국으로",
      t: "전 세계 모든 대륙의 191개 국가·지역에서 외국인 유학생이 한국으로 옵니다. 지구본을 드래그해 회전시키고, 원하는 국가를 클릭해 유학생 수를 확인해 보세요."
    },
    {
      h: "100명 중 73명은 학위과정",
      t: `2026년 전체 191개국 유학생 100명 중 ${K("c", "73명")}이 학위과정에 재학 중입니다(${K("c", "학사 51명")}, ${K("o", "석사 17명")}, ${K("u", "박사 5명")} — 전체 307,464명 중 223,191명). 어학연수는 63,270명, 기타 연수는 21,003명입니다.`,
      title: "무엇을 공부할까?",
      cap: "전체 외국인 유학생 (191개국 307,464명)",
      lg: [
        ["c", "학사"],
        ["o", "석사"],
        ["u", "박사"],
        ["l", "어학연수"],
        ["n", "기타 연수"]
      ]
    },
    {
      h: "학사는 30% 증가, 박사는 8% 감소",
      t: "1년 사이의 성장세가 모든 과정에 고르게 나타나지는 않았습니다. 학부 재학생이 30% 급증한 반면, 박사과정 유학생은 줄어들었습니다.",
      bars: {
        title: "1년간 과정별 재학생 변화",
        cap: "2025년 4월 → 2026년 4월",
        rows: [
          ["기타 연수", 136, "o", "+36%", "D-2-6 / D-2-8 / D-4 비자 · 15,480 → 21,003명 · 교환·방문·단기 연수"],
          ["학사", 130, "c", "+30%", "D-2-2 / D-2-1 비자 · 120,150 → 155,778명 · 학부 및 전문학사 과정"],
          ["석사", 124, "u", "+24%", "D-2-3 비자 · 41,278 → 51,106명 · 석사 학위과정"],
          ["어학연수", 108, "l", "+8%", "D-4-1 비자 · 58,764 → 63,270명 · 한국어 연수 과정"],
          ["박사", 92, "v", "−8%", "D-2-4 비자 · 17,762 → 16,307명 · 박사(Ph.D.) 학위과정"]
        ]
      }
    },
    {
      h: "100명 중 94명은 자비 유학",
      t: `2026년 유학생 100명 중 ${K("u", "94명")}(289,988명)이 스스로 학비와 생활비를 부담합니다. 정부·대학·자국 장학금을 받는 학생은 100명 중 약 4명(12,688명)에 그칩니다.`,
      lg: [["u", "자비 유학"], ["l", "장학금·기타"]]
    },
    {
      h: "과반은 여성 유학생",
      t: `유학생 100명 중 ${K("v", "55명")}이 여성입니다(여성 170,352명 대 남성 137,112명). 2022~2023년 60%를 소폭 웃돌았다가 2010년(55%)과 거의 같은 수준으로 돌아왔습니다.`,
      lg: GEN_KO
    },
    {
      h: "서울은 100명 중 69명이 여성",
      t: `서울에는 총 96,078명의 외국인 유학생이 공부하고 있으며, 이 중 100명 중 ${K("v", "69명")}(66,100명)이 여성입니다.`,
      lg: GEN_KO
    },
    {
      h: "충북에서는 성비가 뒤집힌다",
      t: `충청북도에서는 유학생 100명 중 ${K("c", "60명")}(14,454명 중 8,739명)이 남성입니다. 경상북도 역시 남성 비중이 55%로 비슷한 흐름을 보입니다.`,
      lg: GEN_KO
    },
    {
      h: "성별 유학생 분포",
      t: `서울(69%), 인천(58%), 대구(57%)에서는 ${K("v", "여성")} 비중이 높은 반면, 충북(40%), 전남(42%), 울산(44%)에서는 ${K("c", "남성")} 유학생이 더 많습니다.`
    },
    {
      h: "서울만이 유일한 목적지는 아니다",
      t: `2010년에는 전체 유학생의 40%(83,842명 중 33,406명)가 서울에 집중되어 있었지만, 2026년에는 31%로 낮아졌습니다. 이제 100명 중 ${K("u", "47명")}이 수도권(서울·인천·경기) 밖에서 공부하며, 이는 2025년(45.8%)보다 더 높아진 수치입니다.`
    },
    {
      h: "전국 389개 유학생 유치 캠퍼스",
      t: "2026년 기준 외국인 유학생이 재학 중인 전국 389개 대학 캠퍼스(총 307,464명)를 모두 담았습니다. 그래프를 좌우로 드래그하거나 슬라이더로 1위 한양대부터 389위까지 탐색하고, 보기 방식을 바꾸거나 원하는 대학을 검색해 보세요."
    },
    {
      h: "‘얼마나 많이’에서 <mark>‘얼마나 잘’</mark>로",
      t: "2026년 9월, 교육부는 유학생 수 확대 중심에서 ‘우수 인재 양성’으로 정책 방향을 전환했습니다. 불법체류와 중도탈락 관리가 강화되면서 중도탈락률도 이미 낮아지는 추세입니다."
    },
    {
      h: "2,500명 중 1,875명이 서울 정주 희망",
      t: `서울 거주 외국인 2,500명을 대상으로 한 2025 서울서베이에서 ${K("u", "1,875명")}(75.0%)이 계속 거주할 의향을 밝혔고(전년 56%), ${K("c", "2,045명")}(81.8%)은 한국 거주를 추천한다고 답했습니다.`,
      title: "서울에 사는 외국인들은 어떻게 느낄까?",
      cap: "2025 서울서베이 · 외국인 2,500명 조사 · 아이콘 1명 = 25명",
      sidePie: {
        item: ["한국 거주 추천", 2045, "c", "2,045명", "81.8%", "지인에게 한국 거주를 추천할 의향"]
      },
      lg: [
        ["u", "계속 거주 희망"],
        ["n", "미정 또는 이주 의향"]
      ]
    },
    {
      h: "서울 생활에 대한 높은 만족도",
      t: `2025 서울서베이(외국인 2,500명)에서 전반적인 삶의 질 만족도는 10점 만점에 ${K("u", "7.62점")}으로 높아졌으며, 교육환경(${K("c", "7.86점")}), 복지·서비스(${K("o", "7.69점")}), 도시 안전(${K("l", "7.60점")}) 순으로 높았습니다.`,
      bars: {
        title: "삶의 질 만족도",
        cap: "2025 서울서베이 · 10점 척도",
        rows: [
          ["전반적", 7.62, "u", "7.62 / 10", "전반적인 서울 삶의 질"],
          ["교육", 7.86, "c", "7.86 / 10", "교육 및 학습 환경"],
          ["복지", 7.69, "o", "7.69 / 10", "사회복지 및 공공 서비스"],
          ["안전", 7.60, "l", "7.60 / 10", "일상적인 도시 안전"]
        ]
      }
    },
    {
      h: "여전히 남아 있는 일상의 장벽",
      t: `하지만 조사 대상 2,500명 중 ${K("v", "31.3%")}는 공공·행정기관 이용의 어려움을, ${K("l", "31.1%")}는 경제활동·취업 기회의 장벽을, ${K("m", "31.0%")}는 보육·교육의 어려움을 호소합니다.`,
      title: "일상 속 어려움",
      cap: "2025 서울서베이 · 응답 외국인 2,500명 기준 · 아이콘 1명 ≈ 25명",
      customVals: ["약 783명 (31.3%)", "약 778명 (31.1%)", "775명 (31.0%)"],
      subDescs: [
        "공공·행정기관 이용 어려움",
        "취업 및 경제활동 기회의 어려움",
        "자녀 보육 및 교육 어려움"
      ],
      lg: [
        ["v", "행정 장벽"],
        ["l", "취업·경제"],
        ["m", "보육·교육"]
      ]
    },
    {
      h: "연결되어 있지만, 지역사회와는 거리가 있다",
      t: `이웃과의 유대감은 모든 지표에서 하락했습니다. 이웃 돕기 의향은 41.1%(전년 45.4%), 이웃 인지 40.5%, 지역 문제 관심 39.0%, 동네 행사 참여는 38.1%로 내려갔습니다. 정기 모임에 참여하는 ${K("o", "77.8%")} 가운데서도 가장 많은 ${K("v", "31.6%")}가 출신국 친구들과의 모임에 머물러 있습니다.`,
      pie: {
        title: "외국인 주민의 모임 유형",
        cap: "2025 서울서베이",
        slices: [
          ["출신국 친구", 31.6, "v", "모국 출신 지인", "같은 출신국 친구·지인들과의 친목 모임"],
          ["취미·동호회", 21.1, "c", "스포츠·문화·취미", "운동·예술·언어교환 등 취미 동호회 활동"],
          ["봉사활동", 21.0, "u", "지역 봉사", "지역사회 봉사 및 나눔 활동"],
          ["종교 모임", 18.6, "l", "신앙 모임", "교회·사찰·모스크 등 종교 기반 모임"],
          ["기타", 7.7, "o", "기타 모임", "그 밖의 정기적인 커뮤니티 및 사교 모임"]
        ]
      }
    },
    {
      h: `아이콘 <svg class="inline-person" viewBox="0 0 24 40" role="img" aria-label="사람 아이콘">${MINI_PERSON_SHAPES}</svg> 하나하나는 실제 사람입니다`,
      t: "각 아이콘 뒤에는 새로운 언어를 배우고, 방을 구하고, 아르바이트를 하며 타국에서 삶을 일구는 한 사람이 있습니다."
    }
  ];

  D.S.forEach((step, idx) => {
    const tr = S_KO[idx];
    if (!tr) return;
    step.h = tr.h;
    step.t = tr.t;
    if (tr.title) step.title = tr.title;
    if (tr.cap) step.cap = tr.cap;
    if (tr.lg) step.lg = tr.lg;
    if (tr.customVals) step.customVals = tr.customVals;
    if (tr.subDescs) step.subDescs = tr.subDescs;
    if (tr.bars && step.bars) {
      step.bars.title = tr.bars.title;
      step.bars.cap = tr.bars.cap;
      step.bars.rows = tr.bars.rows;
    }
    if (tr.sidePie && step.sidePie) {
      step.sidePie.item = tr.sidePie.item;
    }
    if (tr.pie && step.pie) {
      step.pie.title = tr.pie.title;
      step.pie.cap = tr.pie.cap;
      step.pie.slices = tr.pie.slices;
    }
  });

  // Translate DR ("Others" top 12 + 176 more countries)
  const DR_KO_NAMES = {
    Nepal: "네팔",
    Mongolia: "몽골",
    Myanmar: "미얀마",
    Bangladesh: "방글라데시",
    Japan: "일본",
    Russia: "러시아",
    "United States": "미국",
    Indonesia: "인도네시아",
    Kyrgyzstan: "키르기스스탄",
    France: "프랑스",
    Kazakhstan: "카자흐스탄",
    Pakistan: "파키스탄",
    "176 more countries": "그 외 176개국"
  };
  D.DR.forEach((row) => {
    row[2] = row[0]; // preserve original English key for DR_EXCLUDED matching
    if (DR_KO_NAMES[row[0]]) row[0] = DR_KO_NAMES[row[0]];
  });

  // Translate UNIV_REGIONS & UNIV_TYPES
  const UNIV_REGIONS_KO = [
    "서울", "경기", "인천", "부산", "대구", "대전", "광주",
    "울산", "세종", "강원", "충북", "충남", "전북",
    "전남", "경북", "경남", "제주"
  ];
  const UNIV_TYPES_KO = ["4년제 대학", "전문대학", "대학원대학", "사이버·기능대"];
  UNIV_REGIONS_KO.forEach((name, idx) => {
    D.UNIV_REGIONS[idx] = name;
  });
  UNIV_TYPES_KO.forEach((name, idx) => {
    D.UNIV_TYPES[idx] = name;
  });

  // Translate Globe Continents
  const G = window.KoreaGlobeData;
  if (G && Array.isArray(G.CONTINENTS)) {
    const CONT_KO = ["아시아", "유럽", "아메리카", "아프리카", "오세아니아"];
    G.CONTINENTS.forEach((ct, idx) => {
      if (CONT_KO[idx]) ct.name = CONT_KO[idx];
    });
  }
})();
