/*!
 * International Students in Korea — Interactive Visualization Engine
 * Copyright © 2026 Camila Saldivia. All rights reserved.
 */
(() => {
  "use strict";

  const { C, MP, MP_PUZZLE, MC, PR, TOT, NY, DR, TS, S, UNIV_REGIONS, UNIV_TYPES, UNIV } =
    window.KoreaStudentsData;
  const GLOBE_DATA = window.KoreaGlobeData || { CONTINENTS: [], COUNTRIES: [], WORLD_LAND: [] };
  const I18N = window.KOREA_I18N || {
    isKo: false,
    ui: {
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
      closeRegion: "Reset selection",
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
    },
    prov: (en) => en,
    uShort: (eng, kor, fb) => fb,
    fmtCount: (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)),
    fmtAxisK: (v) => (v === 0 ? "0" : `${v / 1000}k`),
    switchLang: () => { }
  };
  const UI = I18N.ui;

  // Wire top-right EN / 한국어 switcher
  const langToggle = document.getElementById("langToggle");
  if (langToggle) {
    langToggle.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = (btn.dataset.lang === "ko") === I18N.isKo;
      btn.classList.toggle("on", active);
      btn.setAttribute("aria-pressed", String(active));
      btn.addEventListener("click", () => {
        if ((btn.dataset.lang === "ko") === I18N.isKo) return;
        I18N.switchLang(btn.dataset.lang);
      });
    });
  }

  /* ========================================================================
     DOM References
     ======================================================================== */
  const prog = document.getElementById("prog");
  const chapNavZone = document.getElementById("chapNavZone");
  const chapHandle = document.getElementById("chapHandle");
  const chapHandleDot = document.getElementById("chapHandleDot");
  const chapHandleLabel = document.getElementById("chapHandleLabel");
  const chapNav = document.getElementById("chapNav");
  const pageScenery = document.getElementById("pageScenery");
  const pageSides = pageScenery ? [...pageScenery.querySelectorAll(".page-side")] : [];
  const mapEl = document.getElementById("map");
  const sceneBg = document.getElementById("sceneBg");
  const mapInfo = document.getElementById("mapInfo");
  const mapRank = document.getElementById("mapRank");
  const univWrap = document.getElementById("univWrap");
  const univCanvas = document.getElementById("univCanvas");
  const univSearch = document.getElementById("univSearch");
  const univInfo = document.getElementById("univInfo");
  const globeWrap = document.getElementById("globeWrap");
  const globeCanvas = document.getElementById("globeCanvas");
  const globeInfo = document.getElementById("globeInfo");
  const globePerson = document.getElementById("globePerson");
  const steps = document.getElementById("steps");
  const stage = document.getElementById("stage");
  const stageSidePie = document.getElementById("stageSidePie");
  const viz1 = stage ? stage.closest(".viz") : null;
  const legend = document.getElementById("legend");
  const bars = document.getElementById("bars");
  const sg = document.getElementById("chart");
  const c2 = document.getElementById("chart2");
  const cap2 = document.getElementById("cap2");
  const lg2 = document.getElementById("legend2");
  const st2 = document.getElementById("steps2");
  const drill = document.getElementById("drill");

  /* ========================================================================
     Color & Map Helpers
     ======================================================================== */
  const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

  const lerpColor = (a, b, t) => {
    const A = hexToRgb(a);
    const B = hexToRgb(b);
    return (
      "#" +
      A.map((x, i) => Math.round(x + (B[i] - x) * t).toString(16).padStart(2, "0")).join("")
    );
  };

  const MET = {
    women: {
      v: (n) => (PR[n][2] / PR[n][1]) * 100,
      f: (v) => `${Math.round(v)}%`,
      div: true,
      title: UI.genderMapTitle,
      cap: UI.genderMapCap
    }
  };

  // Center offset for the interactive Korea map on the 100-person distribution step
  const SMOOTH_OX = 58;
  const MAP_ORDER = [
    "Gyeonggi", "Gangwon", "Chungbuk", "Chungnam", "Jeonbuk", "Jeonnam",
    "Gyeongbuk", "Gyeongnam", "Jeju",
    "Seoul", "Incheon", "Sejong", "Daejeon", "Gwangju", "Daegu", "Ulsan", "Busan"
  ];

  // Precomputed seamless puzzle-piece fills & deduplicated shared border arcs (zero overlapping seams)
  const SMOOTH_MP = MP_PUZZLE.provs;

  function buildPuzzleBorders(key) {
    const isDots = key === "dots";
    const groupOf = (n) => {
      if (!n) return "";
      if (isDots) return dotsRegionKey(n);
      return (PR[n][2] / PR[n][1]) * 100 >= 50 ? "v" : "c";
    };
    const prio = isDots ? { u: 1, o: 2, c: 3, v: 4 } : { c: 1, v: 2 };

    const items = MP_PUZZLE.borders.map(([a, b, d]) => {
      const ga = groupOf(a);
      const gb = groupOf(b);
      let g = ga;
      if (gb && (prio[gb] || 0) > (prio[ga] || 0)) g = gb;
      const soft = isDots && a && b && ga === "u" && gb === "u";
      const rank = soft ? 0 : (prio[g] || 1);
      return { a: a || "", b: b || "", g, soft, rank, d };
    });

    // Draw lower-priority border arcs first so higher-priority group outlines close cleanly at triple junctions
    items.sort((x, y) => x.rank - y.rank);

    return (
      '<g class="map-borders" aria-hidden="true">' +
      items
        .map(
          ({ a, b, g, soft, d }) =>
            `<path class="sborder${soft ? " sborder-soft" : ""}" data-a="${a}" data-b="${b}" data-g="${g}" d="${d}"/>`
        )
        .join("") +
      "</g>"
    );
  }

  const KOREA_RIVERS = [
    // Geographically accurate Four Major Rivers (4대강), flowing downstream from their inland mountain
    // headwaters to their real sea estuaries (clipped cleanly at each mouth under the coastal borders)
    // 1. Han River (한강): Taebaek Mts (Gangwon) -> Gyeonggi & Seoul -> West Sea (Incheon border)
    { d: "M156 91C136 102 108 98 86 84C68 73 54 77 40 75C32 74 27 75 21 76", sm: false },
    // 2. Nakdong River (낙동강): Taebaek Mts -> Andong & west of Daegu -> South Sea (Busan)
    { d: "M158 95C154 122 134 148 126 178C121 200 132 222 148 232C156 237 159 244 160 256", sm: false },
    // 3. Geum River (금강): Deogyusan (Jeonbuk) -> north past Daejeon & Sejong -> southwest to West Sea (Gunsan)
    { d: "M88 190C90 172 86 154 70 146C54 139 46 164 34 176C28 181 24 183 18 186", sm: true },
    // 4. Yeongsan River (영산강): Damyang hills -> through Gwangju -> West Sea (Mokpo)
    { d: "M54 228C48 238 40 245 30 254C22 261 15 267 6 274", sm: true }
  ];

  function buildKoreaDecor(isWomen) {
    const clipPaths = MAP_ORDER.map((n) => `<path d="${SMOOTH_MP[n]}" clip-rule="evenodd"/>`).join("");
    const clipDef = `<clipPath id="korea-land-clip">${clipPaths}</clipPath>`;

    const rivers = KOREA_RIVERS.map(
      ({ d, sm }) =>
        `<path class="map-river${sm ? " map-river-sm" : ""}" d="${d}"/>` +
        `<path class="map-shimmer" d="${d}"/>`
    ).join("");

    // Mint-green illustrated mountain peaks placed at Korea's real ranges (and anchoring each river headwater):
    // Seoraksan (Gangwon), Taebaeksan (Han & Nakdong source), Sobaeksan, Deogyusan (Geum source),
    // Jirisan, Noryeong/Damyang (Yeongsan source), and Hallasan (Jeju)
    const mountains =
      '<g class="map-mtns">' +
      '<path d="M114 42L123 28L132 42Z" opacity="0.86"/>' +
      '<path d="M125 42L133 32L141 42Z" opacity="0.68"/>' +
      '<path d="M147 97L156 82L165 97Z" opacity="0.9"/>' +
      '<path d="M157 97L165 86L173 97Z" opacity="0.72"/>' +
      '<path d="M113 125L120 114L127 125Z" opacity="0.76"/>' +
      '<path d="M81 195L88 183L95 195Z" opacity="0.86"/>' +
      '<path d="M77 228L84 216L91 228Z" opacity="0.82"/>' +
      '<path d="M86 229L92 220L98 229Z" opacity="0.66"/>' +
      '<path d="M47 232L54 221L61 232Z" opacity="0.84"/>' +
      '<path d="M24 370L31 360L38 370Z" opacity="0.86"/>' +
      "</g>";

    // Playful pastel accent dots in open regions not occupied by a landmark
    const accents = isWomen
      ? '<circle cx="94" cy="42" r="2.8" fill="var(--l)" opacity="0.88"/>' +
      '<circle cx="102" cy="136" r="2.8" fill="var(--l)" opacity="0.86"/>' +
      '<circle cx="62" cy="264" r="2.8" fill="var(--l)" opacity="0.86"/>' +
      '<circle cx="114" cy="236" r="2.8" fill="var(--o)" opacity="0.84"/>' +
      '<ellipse cx="53" cy="73" rx="5.2" ry="2.6" fill="var(--u)" opacity="0.88"/>'
      : '<circle cx="94" cy="42" r="2.5" fill="var(--l)" opacity="0.76"/>' +
      '<circle cx="102" cy="136" r="2.5" fill="var(--l)" opacity="0.76"/>' +
      '<circle cx="62" cy="264" r="2.5" fill="var(--l)" opacity="0.76"/>' +
      '<circle cx="114" cy="236" r="2.5" fill="var(--o)" opacity="0.74"/>';

    // Minimalist geometric landmarks (same dark-navy + single pastel accent style as N Seoul Tower)
    const capitalLandmarks = isWomen
      ? // Seoul: N Seoul Tower on Namsan
      '<g class="lm">' +
      '<line x1="53" y1="72" x2="53" y2="59.5" stroke="var(--ink)" stroke-width="1.8" stroke-linecap="round"/>' +
      '<line x1="53" y1="59.5" x2="53" y2="55.5" stroke="var(--ink)" stroke-width="1.05" stroke-linecap="round"/>' +
      '<rect x="50.4" y="61.6" width="5.2" height="2.8" rx="1.2" fill="var(--ink)"/>' +
      '<circle cx="53" cy="54.8" r="1.75" fill="var(--v)"/>' +
      "</g>" +
      // Gyeonggi (Suwon): Hwaseong Fortress Gate
      '<g class="lm">' +
      '<rect x="66.5" y="100.5" width="11" height="5.5" rx="1.2" fill="var(--ink)"/>' +
      '<path d="M70.3 106V103.5A1.7 1.7 0 0 1 73.7 103.5V106Z" fill="var(--bg)"/>' +
      '<path d="M64.8 100.8Q72 97.6 79.2 100.8L77.8 98.4Q72 96.4 66.2 98.4Z" fill="var(--ink)"/>' +
      '<circle cx="72" cy="96.1" r="1.35" fill="var(--o)"/>' +
      "</g>"
      : "";

    const regionalLandmarks =
      // Gangwon (East Coast): Minimalist Lighthouse
      '<g class="lm">' +
      '<ellipse cx="152" cy="65.8" rx="4.2" ry="1.8" fill="var(--u)" opacity="0.85"/>' +
      '<path d="M149.7 65.5L150.7 56.8H153.3L154.3 65.5Z" fill="var(--ink)"/>' +
      '<rect x="150.4" y="54.4" width="3.2" height="2.4" rx="0.6" fill="var(--l)"/>' +
      '<path d="M149.7 54.6L152 52.3L154.3 54.6Z" fill="var(--ink)"/>' +
      '<circle cx="152" cy="51.7" r="1.35" fill="var(--v)"/>' +
      "</g>" +
      // Chungnam (Buyeo): Baekje 3-Story Stone Pagoda
      '<g class="lm">' +
      '<rect x="26.8" y="142.4" width="6.4" height="2.1" rx="0.7" fill="var(--ink)"/>' +
      '<rect x="27.7" y="139.5" width="4.6" height="2.2" rx="0.7" fill="var(--ink)"/>' +
      '<rect x="28.5" y="136.8" width="3.0" height="2.0" rx="0.7" fill="var(--ink)"/>' +
      '<line x1="30" y1="136.8" x2="30" y2="134.2" stroke="var(--ink)" stroke-width="1.2" stroke-linecap="round"/>' +
      '<circle cx="30" cy="133.5" r="1.4" fill="var(--o)"/>' +
      "</g>" +
      // Gyeongbuk (Gyeongju): Cheomseongdae Observatory
      '<g class="lm">' +
      '<path d="M160.2 183.5C161.2 179.6 161.6 176.5 161.3 173.4H166.7C166.4 176.5 166.8 179.6 167.8 183.5Z" fill="var(--ink)"/>' +
      '<rect x="160.6" y="171.8" width="6.8" height="1.9" rx="0.7" fill="var(--ink)"/>' +
      '<rect x="162.8" y="176.2" width="2.4" height="2.6" rx="0.6" fill="var(--l)"/>' +
      "</g>" +
      // Jeonbuk (Jeonju): Minimalist Hanok
      '<g class="lm">' +
      '<rect x="38.2" y="204.2" width="7.6" height="4.8" rx="0.9" fill="var(--ink)"/>' +
      '<rect x="40.7" y="205.8" width="2.6" height="3.2" rx="0.6" fill="var(--l)"/>' +
      '<path d="M36.0 204.4Q42 200.4 48.0 204.4L46.4 201.6Q42 199.4 37.6 201.6Z" fill="var(--ink)"/>' +
      "</g>" +
      // Busan: Gwangan Suspension Bridge
      '<g class="lm">' +
      '<line x1="166.2" y1="245.5" x2="177.8" y2="245.5" stroke="var(--ink)" stroke-width="1.5" stroke-linecap="round"/>' +
      '<line x1="169" y1="245.5" x2="169" y2="239.8" stroke="var(--ink)" stroke-width="1.4" stroke-linecap="round"/>' +
      '<line x1="175" y1="245.5" x2="175" y2="239.8" stroke="var(--ink)" stroke-width="1.4" stroke-linecap="round"/>' +
      '<path d="M166.5 245.1Q169 240.5 169 240.5Q172 245.2 175 240.5Q175 240.5 177.5 245.1" fill="none" stroke="var(--ink)" stroke-width="1.0" stroke-linecap="round"/>' +
      '<circle cx="169" cy="239.2" r="1.15" fill="var(--v)"/>' +
      '<circle cx="175" cy="239.2" r="1.15" fill="var(--v)"/>' +
      "</g>" +
      // Jeju: Minimalist Dol Hareubang + Tangerine dot
      '<g class="lm">' +
      '<rect x="13.4" y="364.8" width="5.2" height="5.6" rx="2.1" fill="var(--ink)"/>' +
      '<ellipse cx="16" cy="364.6" rx="3.4" ry="1.35" fill="var(--ink)"/>' +
      '<path d="M13.6 364.2A2.4 2.2 0 0 1 18.4 364.2Z" fill="var(--ink)"/>' +
      '<circle cx="14.9" cy="366.7" r="0.6" fill="var(--bg)"/>' +
      '<circle cx="17.1" cy="366.7" r="0.6" fill="var(--bg)"/>' +
      '<circle cx="21.2" cy="369.0" r="1.8" fill="var(--l)"/>' +
      "</g>";

    const towerHtml = `<g class="map-landmarks" aria-hidden="true">${capitalLandmarks}${regionalLandmarks}</g>`;

    return {
      clipDef,
      decorHtml:
        '<g class="map-decor" aria-hidden="true">' +
        `<g clip-path="url(#korea-land-clip)">${rivers}${mountains}${accents}</g>` +
        "</g>",
      towerHtml
    };
  }

  // Clickable pill callouts flanking the Korea map so all 17 region names & % sit cleanly outside
  const SMOOTH_PILLS = {
    Seoul: [-54, 24, 88, "left"],
    Incheon: [-54, 58, 88, "left"],
    Sejong: [-54, 104, 88, "left"],
    Chungnam: [-54, 138, 88, "left"],
    Daejeon: [-54, 172, 88, "left"],
    Jeonbuk: [-54, 206, 88, "left"],
    Gwangju: [-54, 240, 88, "left"],
    Jeonnam: [-54, 274, 88, "left"],
    Jeju: [-54, 352, 88, "left"],
    Gangwon: [276, 26, 96, "right"],
    Gyeonggi: [276, 64, 96, "right"],
    Chungbuk: [276, 104, 96, "right"],
    Gyeongbuk: [276, 142, 96, "right"],
    Daegu: [276, 180, 96, "right"],
    Ulsan: [276, 214, 96, "right"],
    Busan: [276, 248, 96, "right"],
    Gyeongnam: [276, 286, 96, "right"]
  };

  const DOTS_MAP_TITLE = UI.dotsMapTitle;
  const DOTS_MAP_CAP = UI.dotsMapCap;
  let defaultMapCap = "";
  let selectedProv = null;

  function getProvinceStats(n) {
    const P = PR[n];
    if (!P) return null;
    const total2026 = Object.values(PR).reduce((a, v) => a + v[1], 0);
    const womenPct = Math.round((P[2] / P[1]) * 100);
    return {
      name: I18N.prov(n),
      students: P[1].toLocaleString(UI.locale),
      share: ((P[1] / total2026) * 100).toFixed(1),
      sign: P[1] >= P[0] ? "+" : "",
      growth: Math.round((P[1] / P[0] - 1) * 100),
      womenPct,
      menPct: 100 - womenPct
    };
  }

  function dotsRegionKey(n) {
    if (n === "Seoul") return "v";
    if (n === "Gyeonggi") return "o";
    if (n === "Incheon") return "c";
    return "u";
  }

  function provinceGroup(n) {
    if (!PR[n]) return "";
    if (mapEl.dataset.k === "women") {
      return (PR[n][2] / PR[n][1]) * 100 >= 50 ? "v" : "c";
    }
    if (mapEl.dataset.k === "dots") {
      return dotsRegionKey(n);
    }
    return "";
  }

  function renderMapInfo(n, pinned = false) {
    if (!mapInfo) return;
    const st = n ? getProvinceStats(n) : null;
    if (!st) {
      mapInfo.classList.remove("show");
      return;
    }
    const g = provinceGroup(n);
    const accent = g && C[g] ? C[g] : "var(--o)";
    const isGenderMap = mapEl.dataset.k === "women";
    const metaHtml = isGenderMap
      ? `<div class="mi-gender">` +
      `<span><strong>${st.womenPct}%</strong> <b class="k" style="background:color-mix(in srgb,var(--v) 30%,#ffffff)">${UI.womenLabel}</b></span>` +
      `<span><strong>${st.menPct}%</strong> <b class="k" style="background:color-mix(in srgb,var(--c) 30%,#ffffff)">${UI.menLabel}</b></span>` +
      `</div>`
      : `<p class="mi-meta">${UI.mapMetaFull(st.womenPct, st.menPct)}</p>`;
    mapInfo.innerHTML =
      `<div class="mi-head">` +
      `<span class="mi-title"><i style="background:${accent}"></i>${st.name}</span>` +
      (pinned ? `<button type="button" class="mi-close" aria-label="${UI.closeRegion}">×</button>` : "") +
      `</div>` +
      `<p class="mi-main">${UI.studentsCount(st.students, st.share)}</p>` +
      metaHtml;
    mapInfo.classList.add("show");
  }

  function setOutline(cls, n) {
    const el = mapEl.querySelector(`.${cls}`);
    if (!el) return;
    if (n && SMOOTH_MP[n]) {
      el.setAttribute("d", SMOOTH_MP[n]);
      const g = provinceGroup(n);
      if (g) el.setAttribute("data-g", g);
      else el.removeAttribute("data-g");
    } else {
      el.setAttribute("d", "");
      el.removeAttribute("data-g");
    }
  }

  function applyProvSelection() {
    mapEl.querySelectorAll(".sprov, .spill, .mt[data-n]").forEach((el) => {
      const isSel = el.dataset.n === selectedProv;
      el.classList.toggle("sel", isSel);
      el.classList.toggle("muted", Boolean(selectedProv) && !isSel);
      if (el.hasAttribute("aria-pressed")) el.setAttribute("aria-pressed", String(isSel));
    });

    mapEl.querySelectorAll(".sborder").forEach((el) => {
      const touches = el.dataset.a === selectedProv || el.dataset.b === selectedProv;
      el.classList.toggle("muted", Boolean(selectedProv) && !touches);
    });

    const decorEl = mapEl.querySelector(".map-decor");
    if (decorEl) decorEl.classList.toggle("muted", Boolean(selectedProv));
    const lmEl = mapEl.querySelector(".map-landmarks");
    if (lmEl) lmEl.classList.toggle("muted", Boolean(selectedProv));

    setOutline("sprov-hl-sel", selectedProv);

    if (mapEl.dataset.k === "dots" || mapEl.dataset.k === "women") {
      const isWomenMap = mapEl.dataset.k === "women";
      dots.forEach((d) => {
        const match = !selectedProv || d.dataset.prov === selectedProv;
        const rk = isWomenMap ? (d.dataset.k || "v") : dotsRegionKey(d.dataset.prov);
        d.classList.toggle("dim", Boolean(selectedProv) && !match);
        d.style.color = selectedProv && match ? `var(--${rk}-dk)` : C[rk];
        d.style.setProperty("--s", selectedProv && match ? 0.68 : 0.54);
      });
    }

    renderMapInfo(selectedProv, Boolean(selectedProv));
    syncMapRankState(selectedProv, null);

    const capEl = document.getElementById("mcap");
    if (capEl) {
      capEl.textContent = defaultMapCap;
    }
  }

  function syncMapRankState(selName, hovName) {
    if (!mapRank) return;
    mapRank.querySelectorAll(".mr-row").forEach((btn) => {
      const n = btn.dataset.n;
      const isSel = Boolean(selName) && n === selName;
      const isHov = Boolean(hovName) && n === hovName;
      btn.classList.toggle("sel", isSel);
      btn.classList.toggle("hov", isHov);
      btn.classList.toggle("muted", Boolean(selName) && !isSel && !isHov);
      btn.setAttribute("aria-pressed", String(isSel));
    });
  }

  function renderMapRank(show) {
    if (!mapRank) return;
    if (!show) {
      mapRank.classList.remove("show");
      stage.classList.remove("has-map-rank");
      return;
    }
    if (!mapRank.dataset.built) {
      const sorted = Object.entries(PR).sort((a, b) => b[1][1] - a[1][1]);
      mapRank.innerHTML =
        `<div class="mr-head">${UI.rankingHead}</div>` +
        `<ol class="mr-list">` +
        sorted
          .map(([name], idx) => {
            const rk = dotsRegionKey(name);
            const col = C[rk] || "var(--u)";
            return (
              `<li><button type="button" class="mr-row" data-n="${name}" aria-pressed="false">` +
              `<span class="mr-num">${idx + 1}</span>` +
              `<i class="mr-dot" style="background:${col}" aria-hidden="true"></i>` +
              `<span class="mr-name">${I18N.prov(name)}</span>` +
              `</button></li>`
            );
          })
          .join("") +
        `</ol>`;
      mapRank.dataset.built = "1";
    }
    stage.classList.add("has-map-rank");
    mapRank.classList.add("show");
    syncMapRankState(selectedProv, null);
  }

  const MAP_HTML_CACHE = Object.create(null);

  function drawMap(key) {
    selectedProv = null;
    renderMapInfo(null);

    const sameKey = mapEl.dataset.k === key && mapEl.childElementCount > 0;
    if (sameKey) {
      mapEl.querySelectorAll(".prov.sel, .prov.muted").forEach((el) => {
        el.classList.remove("sel", "muted");
        el.setAttribute("aria-pressed", "false");
      });
      setOutline("sprov-hl-sel", null);
      setOutline("sprov-hl-hov", null);
    }

    const outlinesHtml =
      `<g class="map-outlines" transform="translate(${SMOOTH_OX} 0)" aria-hidden="true">` +
      `<path class="sprov-hl sprov-hl-sel" d=""/>` +
      `<path class="sprov-hl sprov-hl-hov" d=""/>` +
      `</g>`;

    if (key === "dots") {
      if (!sameKey) {
        if (!MAP_HTML_CACHE.dots) {
          const total2026 = Object.values(PR).reduce((a, v) => a + v[1], 0);
          const { clipDef, decorHtml, towerHtml } = buildKoreaDecor(false);
          const dotsDefs = `<defs>${clipDef}</defs>`;
          const bordersHtml = buildPuzzleBorders("dots");

          const shapesHtml =
            `<g class="map-shapes-wrap" transform="translate(${SMOOTH_OX} 0)">` +
            `<g class="map-provs">` +
            MAP_ORDER.map(
              (n) =>
                `<path class="sprov prov" data-n="${n}" data-g="${dotsRegionKey(n)}" d="${SMOOTH_MP[n]}" fill-rule="evenodd" role="button" tabindex="0" aria-pressed="false" aria-label="${UI.provAria(I18N.prov(n), PR[n][1].toLocaleString(UI.locale))}"/>`
            ).join("") +
            `</g>` +
            decorHtml +
            bordersHtml +
            towerHtml +
            `</g>`;

          const pillsHtml = Object.entries(SMOOTH_PILLS)
            .map(([n, [px, py, pw, side]]) => {
              const [cx, cy] = [MC[n][0] + SMOOTH_OX, MC[n][1]];
              const pct = Math.round((PR[n][1] / total2026) * 100);
              const pctText = pct > 0 ? ` ${pct}%` : "";
              const gAttr = ` data-g="${dotsRegionKey(n)}"`;
              const lx = side === "left" ? px + pw : px;
              const ly = py + 10.5;
              const dispName = I18N.prov(n);
              return (
                `<g class="spill prov" data-n="${n}"${gAttr} role="button" tabindex="0" aria-pressed="false" aria-label="${UI.provAria(dispName, PR[n][1].toLocaleString(UI.locale))}">` +
                `<line class="spill-line" x1="${cx}" y1="${cy}" x2="${lx}" y2="${ly}"/>` +
                `<circle class="spill-dot" cx="${cx}" cy="${cy}" r="2.2"/>` +
                `<rect x="${px}" y="${py}" width="${pw}" height="21" rx="10.5"/>` +
                `<text class="spill-lab" x="${px + pw / 2}" y="${py + 14}">${dispName}${pctText}</text>` +
                `</g>`
              );
            })
            .join("");
          MAP_HTML_CACHE.dots = dotsDefs + shapesHtml + outlinesHtml + pillsHtml;
        }
        mapEl.setAttribute("viewBox", "-60 0 440 379");
        mapEl.innerHTML = MAP_HTML_CACHE.dots;
      }
      defaultMapCap = DOTS_MAP_CAP;
      legend.classList.add("has-title");
      stage.classList.add("has-map-title");
      legend.innerHTML =
        `<span class="lg-title">${DOTS_MAP_TITLE}</span>` +
        `<span class="cap2" id="mcap">${defaultMapCap}</span>`;
      mapEl.dataset.k = key;
      return;
    }

    const M = MET[key];
    if (!sameKey) {
      if (!MAP_HTML_CACHE[key]) {
        const ns = Object.keys(MP);
        const vs = ns.map(M.v);
        const lo = Math.min(...vs);
        const hi = Math.max(...vs);

        // Clean, airy flat pastel fills matching the illustrated Seoul & Chungbuk stickers
        const col = (v) => {
          if (M.div) {
            if (v < 50) {
              const t = Math.min(1, (50 - v) / 12);
              return lerpColor("#f9f6f0", "#4d95ea", 0.14 + 0.28 * t);
            }
            const t = Math.min(1, (v - 50) / 20);
            return lerpColor("#f9f6f0", "#e7637f", 0.14 + 0.28 * t);
          }
          const t = (v - lo) / (hi - lo);
          return lerpColor(M.rg[0], M.rg[1], t);
        };

        const { clipDef, decorHtml, towerHtml } = buildKoreaDecor(true);
        const choroDefs = `<defs>${clipDef}</defs>`;
        const bordersHtml = buildPuzzleBorders("women");

        const shapesHtml =
          `<g class="map-shapes-wrap" transform="translate(${SMOOTH_OX} 0)">` +
          `<g class="map-provs">` +
          MAP_ORDER.map((n) => {
            const v = M.v(n);
            const gAttr = M.div ? ` data-g="${v >= 50 ? "v" : "c"}"` : "";
            const dispName = I18N.prov(n);
            return `<path class="sprov choro prov" data-n="${n}"${gAttr} d="${SMOOTH_MP[n]}" fill-rule="evenodd" style="fill:${col(v)}" role="button" tabindex="0" aria-pressed="false" aria-label="${dispName}: ${M.f(v)}"/>`;
          }).join("") +
          `</g>` +
          decorHtml +
          bordersHtml +
          towerHtml +
          `</g>`;

        const pillsHtml = Object.entries(SMOOTH_PILLS)
          .map(([n, [px, py, pw, side]]) => {
            const [cx, cy] = [MC[n][0] + SMOOTH_OX, MC[n][1]];
            const v = M.v(n);
            const valText = M.f(v);
            const gAttr = M.div ? ` data-g="${v >= 50 ? "v" : "c"}"` : "";
            const lx = side === "left" ? px + pw : px;
            const ly = py + 10.5;
            const dispName = I18N.prov(n);
            return (
              `<g class="spill choro prov" data-n="${n}"${gAttr} role="button" tabindex="0" aria-pressed="false" aria-label="${dispName}: ${valText}">` +
              `<line class="spill-line" x1="${cx}" y1="${cy}" x2="${lx}" y2="${ly}"/>` +
              `<circle class="spill-dot" cx="${cx}" cy="${cy}" r="2.2"/>` +
              `<rect x="${px}" y="${py}" width="${pw}" height="21" rx="10.5"/>` +
              `<text class="spill-lab" x="${px + pw / 2}" y="${py + 14}">${dispName} ${valText}</text>` +
              `</g>`
            );
          })
          .join("");

        MAP_HTML_CACHE[key] = choroDefs + shapesHtml + outlinesHtml + pillsHtml;
      }
      mapEl.setAttribute("viewBox", "-60 0 440 379");
      mapEl.innerHTML = MAP_HTML_CACHE[key];
    }

    defaultMapCap = M.cap;

    const hasMapTitle = Boolean(M.title);
    legend.classList.toggle("has-title", hasMapTitle);
    stage.classList.toggle("has-map-title", hasMapTitle);
    legend.innerHTML =
      (hasMapTitle ? `<span class="lg-title">${M.title}</span>` : "") +
      `<span class="cap2" id="mcap">${defaultMapCap}</span>`;
    mapEl.dataset.k = key;
  }

  function showProvinceDetails(e) {
    const prov = e.target.closest(".prov");
    if (!prov) {
      setOutline("sprov-hl-hov", null);
      renderMapInfo(selectedProv, Boolean(selectedProv));
      syncMapRankState(selectedProv, null);
      return;
    }
    const n = prov.dataset.n;
    setOutline("sprov-hl-hov", n);
    renderMapInfo(n, n === selectedProv);
    syncMapRankState(selectedProv, n);
  }

  const isSelectableMap = () =>
    ["dots", "women"].includes(mapEl.dataset.k);

  function toggleProvinceSelect(prov) {
    if (!prov || !isSelectableMap()) return;
    const n = prov.dataset.n;
    selectedProv = selectedProv === n ? null : n;
    applyProvSelection();
  }

  mapEl.addEventListener("pointerover", showProvinceDetails);
  mapEl.addEventListener("focusin", showProvinceDetails);
  mapEl.addEventListener("focusout", () => {
    setOutline("sprov-hl-hov", null);
    renderMapInfo(selectedProv, Boolean(selectedProv));
  });
  mapEl.addEventListener("click", (e) => {
    const prov = e.target.closest(".prov");
    if (isSelectableMap()) {
      if (prov) {
        toggleProvinceSelect(prov);
      } else if (selectedProv) {
        selectedProv = null;
        applyProvSelection();
      }
    } else if (prov) {
      showProvinceDetails(e);
    }
  });
  mapEl.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const prov = e.target.closest(".sprov, .spill");
    if (!prov) return;
    e.preventDefault();
    toggleProvinceSelect(prov);
  });
  mapEl.addEventListener("pointerleave", () => {
    setOutline("sprov-hl-hov", null);
    renderMapInfo(selectedProv, Boolean(selectedProv));
    syncMapRankState(selectedProv, null);
    const capEl = document.getElementById("mcap");
    if (capEl) capEl.textContent = defaultMapCap;
  });

  if (mapRank) {
    mapRank.addEventListener("pointerover", (e) => {
      const row = e.target.closest(".mr-row");
      if (!row) return;
      const n = row.dataset.n;
      setOutline("sprov-hl-hov", n);
      renderMapInfo(n, n === selectedProv);
      syncMapRankState(selectedProv, n);
    });
    mapRank.addEventListener("pointerleave", () => {
      setOutline("sprov-hl-hov", null);
      renderMapInfo(selectedProv, Boolean(selectedProv));
      syncMapRankState(selectedProv, null);
    });
    mapRank.addEventListener("click", (e) => {
      const row = e.target.closest(".mr-row");
      if (!row || !isSelectableMap()) return;
      const n = row.dataset.n;
      selectedProv = selectedProv === n ? null : n;
      applyProvSelection();
    });
  }

  if (mapInfo) {
    mapInfo.addEventListener("click", (e) => {
      if (e.target.closest(".mi-close") && selectedProv) {
        selectedProv = null;
        applyProvSelection();
      }
    });
  }

  document.addEventListener("click", (e) => {
    if (
      selectedProv &&
      !e.target.closest("#mapInfo") &&
      !e.target.closest("#mapRank") &&
      !e.target.closest("#map .prov")
    ) {
      selectedProv = null;
      applyProvSelection();
    }
    if (uPinned && !e.target.closest("#univInfo") && e.target !== univCanvas) {
      uPinned = null;
      redrawUniv();
      renderUnivInfo(null);
    }
    if (gSelected && !e.target.closest("#globeInfo") && e.target !== globeCanvas) {
      gSelected = null;
      redrawGlobe();
      renderGlobeInfo(null);
    }
  });

  /* ========================================================================
     Section 2: 100-Student Figure Stage & Bar Charts
     ======================================================================== */
  const PERSON_GRADS = {
    v: ["#f7a2b3", "#e56a82", "#b5405c"],
    c: ["#8ec2f8", "#4e90e0", "#2c65b5"],
    u: ["#7cd4c0", "#3aa896", "#1f786b"],
    l: ["#fbc676", "#eb8c3f", "#b85d19"],
    o: ["#bfb2f2", "#8c78d6", "#5e4aa8"],
    m: ["#f39fd8", "#d058a8", "#9e307b"],
    n: ["#a3adc4", "#7884a1", "#525c78"]
  };

  (function buildPersonDefs() {
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    let specks = "";
    for (let i = 0; i < 18; i++) {
      const x = (rand() * 24).toFixed(2);
      const y = (rand() * 40).toFixed(2);
      const r = (0.38 + rand() * 0.34).toFixed(2);
      const light = i % 2 === 0;
      const op = (light ? 0.16 + rand() * 0.12 : 0.1 + rand() * 0.1).toFixed(2);
      specks += `<circle cx="${x}" cy="${y}" r="${r}" fill="${light ? "#fdfbf8" : "#252c42"}" opacity="${op}"/>`;
    }
    let pieDots = "";
    for (let i = 0; i < 14; i++) {
      const x = (rand() * 16).toFixed(2);
      const y = (rand() * 16).toFixed(2);
      const r = (0.34 + rand() * 0.28).toFixed(2);
      const light = i % 2 === 0;
      const op = (light ? 0.13 + rand() * 0.08 : 0.08 + rand() * 0.06).toFixed(2);
      pieDots += `<circle cx="${x}" cy="${y}" r="${r}" fill="${light ? "#fffdf8" : "#252c42"}" opacity="${op}"/>`;
    }
    const defsSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    defsSvg.setAttribute("class", "p-defs");
    defsSvg.setAttribute("aria-hidden", "true");
    defsSvg.innerHTML =
      "<defs>" +
      `<pattern id="pie-stipple" width="16" height="16" patternUnits="userSpaceOnUse">${pieDots}</pattern>` +
      `<radialGradient id="ps-disc-shad" cx="50%" cy="50%" r="50%">` +
      `<stop offset="72%" stop-color="#252c42" stop-opacity="0.13"/>` +
      `<stop offset="100%" stop-color="#252c42" stop-opacity="0"/>` +
      `</radialGradient>` +
      Object.entries(PERSON_GRADS)
        .map(
          ([k, [c0, c1, c2]]) =>
            `<linearGradient id="pg-${k}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="40">` +
            `<stop offset="0%" stop-color="${c0}"/>` +
            `<stop offset="52%" stop-color="${c1}"/>` +
            `<stop offset="100%" stop-color="${c2}"/>` +
            `</linearGradient>` +
            `<pattern id="pf-${k}" width="24" height="40" patternUnits="userSpaceOnUse">` +
            `<rect width="24" height="40" fill="url(#pg-${k})"/>` +
            specks +
            `</pattern>`
        )
        .join("") +
      "</defs>";
    document.body.appendChild(defsSvg);
  })();

  // Bake a lightweight 96x96 alpha-only risograph grain tile once (replaces expensive full-screen mix-blend-mode + SVG feTurbulence)
  (function bakePageGrain() {
    try {
      const sz = 96;
      const cv = document.createElement("canvas");
      cv.width = sz;
      cv.height = sz;
      const gctx = cv.getContext("2d");
      if (!gctx) return;
      const img = gctx.createImageData(sz, sz);
      const data = img.data;
      let seed = 1337;
      for (let p = 0; p < data.length; p += 4) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const v = (seed >>> 24) & 255;
        const dark = v < 128;
        data[p] = dark ? 37 : 253;
        data[p + 1] = dark ? 44 : 251;
        data[p + 2] = dark ? 66 : 248;
        data[p + 3] = Math.round(Math.abs(v - 128) * 0.17);
      }
      gctx.putImageData(img, 0, 0);
      document.documentElement.style.setProperty("--grain-tile", `url("${cv.toDataURL("image/png")}")`);
    } catch (_) { }
  })();

  // Accurately sculpted minimalist monochromatic hairstyles (uniform darker monochromatic shade across the full hair + hairline)
  const PERSON_HAIRS = [
    // 0: Neat short crop / buzz with subtle temple taper
    {
      back: "",
      front:
        '<path class="hair-fill hair-hi" d="M6.5 5.4C6.6 1.6 9.0 0.1 12 0.1C15.0 0.1 17.4 1.6 17.5 5.4C16.5 3.6 14.5 2.7 12 2.7C9.5 2.7 7.5 3.6 6.5 5.4Z"/>'
    },
    // 1: Korean side-part / comma hair (swept volume + curved forehead swoop)
    {
      back: "",
      front:
        '<path class="hair-fill hair-hi" d="M6.2 5.9C5.9 1.9 8.4 -0.4 12.2 -0.3C15.8 -0.2 18.2 1.9 17.8 5.6C16.9 3.6 15.6 2.5 13.8 2.4C11.9 2.3 10.6 3.7 8.4 4.7C7.5 5.1 6.7 5.5 6.2 5.9Z"/>' +
        '<path class="hair-hi" d="M13.6 1.2C14.6 1.6 15.5 2.4 16.0 3.3" fill="none" stroke="#fdfbf8" stroke-width="0.7" stroke-linecap="round" opacity="0.34"/>'
    },
    // 2: Fluffy wavy perm (organic scalloped curls framing crown & temples)
    {
      back:
        '<path class="hair-fill hair-hi" d="M5.4 6.5C4.8 4.4 5.7 1.9 7.8 1.2C8.9 -0.7 11.4 -1.0 12.8 -0.3C14.6 -0.9 16.8 0.2 17.4 1.9C19.0 2.9 19.2 5.1 18.3 6.7Z"/>',
      front:
        '<path class="hair-fill hair-hi" d="M5.9 6.0C5.3 4.1 6.1 1.8 8.1 1.2C9.2 -0.5 11.4 -0.8 12.8 -0.1C14.4 -0.7 16.5 0.3 17.1 1.9C18.5 2.8 18.7 4.8 17.9 6.2C16.9 4.5 15.4 3.4 13.8 3.6C12.7 3.7 12.1 2.9 11.0 3.4C9.5 4.0 7.6 3.8 5.9 6.0Z"/>' +
        '<path class="hair-hi" d="M8.6 1.6C9.6 0.8 11.1 0.8 12.0 1.4M13.6 1.2C14.7 1.0 15.7 1.6 16.3 2.4" fill="none" stroke="#fdfbf8" stroke-width="0.65" stroke-linecap="round" opacity="0.32"/>'
    },
    // 3: Sleek chin-length bob (smoothly curved C-curl ends + airy bangs)
    {
      back:
        '<path class="hair-fill" d="M5.7 6.0C5.5 1.5 8.2 -0.4 12 -0.4C15.8 -0.4 18.5 1.5 18.3 6.0C18.8 8.8 18.8 11.2 17.6 12.7C16.8 13.5 15.6 13.2 15.0 12.2L9.0 12.2C8.4 13.2 7.2 13.5 6.4 12.7C5.2 11.2 5.2 8.8 5.7 6.0Z"/>',
      front:
        '<path class="hair-fill" d="M6.4 5.4C6.6 1.5 9.0 0.1 12 0.1C15.0 0.1 17.4 1.5 17.6 5.4C16.3 3.9 14.3 3.5 12.5 3.6L12 2.4L11.5 3.6C9.7 3.5 7.7 3.9 6.4 5.4Z"/>' +
        '<path d="M8.8 1.8Q12 0.9 15.2 1.8" fill="none" stroke="#fdfbf8" stroke-width="0.65" stroke-linecap="round" opacity="0.32"/>'
    },
    // 4: Clean short layered cut (neat short fringe + tapered sides)
    {
      back: "",
      front:
        '<path class="hair-fill hair-hi" d="M6.3 5.8C6.2 1.7 8.8 -0.1 12 -0.1C15.2 -0.1 17.8 1.7 17.7 5.8C17.0 4.6 16.4 3.7 15.2 3.5C13.9 3.3 13.0 4.0 12.1 4.1C11.1 4.2 10.3 3.4 9.0 3.6C7.8 3.8 7.0 4.7 6.3 5.8Z"/>'
    },
    // 5: High top bun (rounded chignon + tie band + soft curtain bangs)
    {
      back:
        '<circle class="hair-fill hair-hi" cx="12" cy="-0.8" r="3.0"/>' +
        '<path class="hair-hi" d="M9.7 1.1Q12 1.9 14.3 1.1" fill="none" stroke="#fdfbf8" stroke-width="0.95" stroke-linecap="round" opacity="0.52"/>',
      front:
        '<path class="hair-fill" d="M6.5 5.6C6.6 1.8 9.0 0.2 12 0.2C15.0 0.2 17.4 1.8 17.5 5.6C16.1 4.1 14.3 3.1 12.4 2.4L12 3.5L11.6 2.4C9.7 3.1 7.9 4.1 6.5 5.6Z"/>'
    },
    // 6: Long flowing hair (tapered organic waves behind neck & shoulders + center-part curtain bangs)
    {
      back:
        '<path class="hair-fill" d="M5.5 5.8C5.3 1.4 8.2 -0.4 12 -0.4C15.8 -0.4 18.7 1.4 18.5 5.8C19.6 9.8 20.6 14.8 19.8 19.6C19.4 21.0 17.8 21.4 16.6 20.2L15.4 18.6L8.6 18.6L7.4 20.2C6.2 21.4 4.6 21.0 4.2 19.6C3.4 14.8 4.4 9.8 5.5 5.8Z"/>',
      front:
        '<path class="hair-fill" d="M6.3 6.0C6.3 1.7 8.8 0.1 12 0.1C15.2 0.1 17.7 1.7 17.7 6.0C16.2 4.3 14.2 3.1 12.2 2.2L12 3.6L11.8 2.2C9.8 3.1 7.8 4.3 6.3 6.0Z"/>' +
        '<path d="M8.6 2.0Q10.3 1.1 11.7 1.6M12.3 1.6Q13.7 1.1 15.4 2.0" fill="none" stroke="#fdfbf8" stroke-width="0.65" stroke-linecap="round" opacity="0.32"/>'
    },
    // 7: Twin buns (balanced side buns with tie bands + neat straight bangs)
    {
      back:
        '<circle class="hair-fill hair-hi" cx="6.6" cy="1.5" r="2.5"/><circle class="hair-fill hair-hi" cx="17.4" cy="1.5" r="2.5"/>' +
        '<path class="hair-hi" d="M7.6 3.5L9.0 2.0M16.4 3.5L15.0 2.0" stroke="#fdfbf8" stroke-width="0.9" stroke-linecap="round" opacity="0.5"/>',
      front:
        '<path class="hair-fill" d="M6.5 5.0C6.7 1.5 9.1 0.1 12 0.1C14.9 0.1 17.3 1.5 17.5 5.0C15.7 3.8 8.3 3.8 6.5 5.0Z"/>'
    }
  ];

  // Minimalist monochromatic campus outfits (single inherited color + crisp tonal seams, lapels, collars, straps & pleats)
  const PERSON_OUTFITS = [
    // 0: Classic tee + backpack straps
    '<rect x="4" y="13" width="16" height="15" rx="6"/>' +
    '<path d="M9.0 13.3Q12 15.6 15.0 13.3" fill="none" stroke="#fdfbf8" stroke-width="0.95" stroke-linecap="round" opacity="0.42"/>' +
    '<path d="M7.5 13.8L7.2 25.4M16.5 13.8L16.8 25.4" fill="none" stroke="#1c2235" stroke-width="1.35" stroke-linecap="round" opacity="0.16"/>' +
    '<line x1="7.4" y1="19.6" x2="16.6" y2="19.6" stroke="#fdfbf8" stroke-width="0.8" stroke-linecap="round" opacity="0.34"/>',
    // 1: Pullover hoodie (collar, drawstrings, kangaroo pocket & ribbed hem)
    '<rect x="3.8" y="13" width="16.4" height="15.8" rx="6"/>' +
    '<path d="M7.0 13.8C8.4 11.4 15.6 11.4 17.0 13.8C15.2 15.2 8.8 15.2 7.0 13.8Z" fill="#1c2235" opacity="0.14"/>' +
    '<path d="M10.4 14.5L10.2 19.2M13.6 14.5L13.8 19.2" stroke="#fdfbf8" stroke-width="0.85" stroke-linecap="round" opacity="0.46"/>' +
    '<path d="M7.8 26.2L8.8 21.8L15.2 21.8L16.2 26.2Z" fill="#1c2235" opacity="0.12"/>' +
    '<path d="M8.0 26.0L8.9 22.0L15.1 22.0L16.0 26.0" fill="none" stroke="#fdfbf8" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.34"/>' +
    '<line x1="6.4" y1="27.8" x2="17.6" y2="27.8" stroke="#fdfbf8" stroke-width="0.8" stroke-linecap="round" opacity="0.32"/>',
    // 2: Collared shirt / polo (crisp collar wings, placket & subtle buttons)
    '<rect x="4" y="13" width="16" height="15.2" rx="5.4"/>' +
    '<path d="M8.6 13.2L10.4 16.4L12 14.6L13.6 16.4L15.4 13.2" fill="none" stroke="#fdfbf8" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round" opacity="0.48"/>' +
    '<line x1="12" y1="14.8" x2="12" y2="27.2" stroke="#fdfbf8" stroke-width="0.8" stroke-linecap="round" opacity="0.3"/>' +
    '<circle cx="12" cy="18.2" r="0.6" fill="#fdfbf8" opacity="0.52"/>' +
    '<circle cx="12" cy="21.2" r="0.6" fill="#fdfbf8" opacity="0.52"/>' +
    '<circle cx="12" cy="24.2" r="0.6" fill="#fdfbf8" opacity="0.52"/>',
    // 3: Long trench coat (lapels, belted waist, buckle & longer hem)
    '<path d="M4.0 18.6C4.0 14.9 6.7 13 10.2 13L13.8 13C17.3 13 20.0 14.9 20.0 18.6L21.0 30.4C21.1 31.3 20.3 31.8 19.3 31.8L4.7 31.8C3.7 31.8 2.9 31.3 3.0 30.4Z"/>' +
    '<path d="M8.8 13.2L12 18.6L15.2 13.2" fill="none" stroke="#fdfbf8" stroke-width="1.0" stroke-linecap="round" stroke-linejoin="round" opacity="0.44"/>' +
    '<line x1="12" y1="18.6" x2="12" y2="31.2" stroke="#1c2235" stroke-width="0.9" opacity="0.16"/>' +
    '<rect x="5.4" y="21.9" width="13.2" height="1.7" rx="0.8" fill="#1c2235" opacity="0.15"/>' +
    '<rect x="10.8" y="21.7" width="2.4" height="2.1" rx="0.5" fill="none" stroke="#fdfbf8" stroke-width="0.75" opacity="0.54"/>' +
    '<line x1="6.4" y1="26.4" x2="9.4" y2="26.4" stroke="#fdfbf8" stroke-width="0.75" stroke-linecap="round" opacity="0.34"/>' +
    '<line x1="14.6" y1="26.4" x2="17.6" y2="26.4" stroke="#fdfbf8" stroke-width="0.75" stroke-linecap="round" opacity="0.34"/>',
    // 4: A-line dress (sweetheart/scoop neckline, belted waist & graceful flared skirt)
    '<path d="M5.2 17.8C5.2 14.5 7.7 13 10.6 13L13.4 13C16.3 13 18.8 14.5 18.8 17.8L21.6 30.0C21.8 31.0 21.0 31.6 19.9 31.6L4.1 31.6C3.0 31.6 2.2 31.0 2.4 30.0Z"/>' +
    '<path d="M9.0 13.3Q12 16.0 15.0 13.3" fill="none" stroke="#fdfbf8" stroke-width="0.95" stroke-linecap="round" opacity="0.46"/>' +
    '<path d="M6.8 21.4Q12 22.4 17.2 21.4" fill="none" stroke="#1c2235" stroke-width="1.3" stroke-linecap="round" opacity="0.15"/>' +
    '<path d="M6.8 21.4Q12 22.4 17.2 21.4" fill="none" stroke="#fdfbf8" stroke-width="0.7" stroke-linecap="round" opacity="0.44"/>' +
    '<path d="M9.2 23.0L8.0 30.6M14.8 23.0L16.0 30.6" stroke="#fdfbf8" stroke-width="0.75" stroke-linecap="round" opacity="0.28"/>',
    // 5: Oversized cardigan over tee (layered V-neck, button row & hip pockets)
    '<rect x="3.4" y="13" width="17.2" height="16.4" rx="6.2"/>' +
    '<path d="M9.2 13.2L12 18.8L14.8 13.2Z" fill="#fdfbf8" opacity="0.24"/>' +
    '<path d="M9.2 13.2L12 18.8L14.8 13.2" fill="none" stroke="#fdfbf8" stroke-width="0.95" stroke-linecap="round" stroke-linejoin="round" opacity="0.44"/>' +
    '<line x1="12" y1="18.8" x2="12" y2="28.8" stroke="#1c2235" stroke-width="0.85" opacity="0.16"/>' +
    '<circle cx="10.7" cy="21.0" r="0.58" fill="#fdfbf8" opacity="0.5"/>' +
    '<circle cx="10.7" cy="24.0" r="0.58" fill="#fdfbf8" opacity="0.5"/>' +
    '<circle cx="10.7" cy="27.0" r="0.58" fill="#fdfbf8" opacity="0.5"/>' +
    '<rect x="5.4" y="23.8" width="3.2" height="2.8" rx="0.8" fill="#1c2235" opacity="0.12"/>' +
    '<rect x="15.4" y="23.8" width="3.2" height="2.8" rx="0.8" fill="#1c2235" opacity="0.12"/>',
    // 6: Pleated skirt + cropped knit top
    '<rect x="4.6" y="13" width="14.8" height="10.6" rx="5.2"/>' +
    '<path d="M9.2 13.3Q12 15.4 14.8 13.3" fill="none" stroke="#fdfbf8" stroke-width="0.9" stroke-linecap="round" opacity="0.42"/>' +
    '<path d="M5.4 22.8L18.6 22.8L21.0 30.4C21.2 31.1 20.5 31.6 19.6 31.6L4.4 31.6C3.5 31.6 2.8 31.1 3.0 30.4Z"/>' +
    '<path d="M5.4 22.8L18.6 22.8L21.0 30.4C21.2 31.1 20.5 31.6 19.6 31.6L4.4 31.6C3.5 31.6 2.8 31.1 3.0 30.4Z" fill="#1c2235" opacity="0.13"/>' +
    '<line x1="5.6" y1="22.8" x2="18.4" y2="22.8" stroke="#fdfbf8" stroke-width="0.95" stroke-linecap="round" opacity="0.46"/>' +
    '<path d="M8.4 23.6L7.0 30.8M10.8 23.6L10.3 30.8M13.2 23.6L13.7 30.8M15.6 23.6L17.0 30.8" stroke="#fdfbf8" stroke-width="0.72" stroke-linecap="round" opacity="0.34"/>',
    // 7: Korean campus varsity jacket (과잠: raglan sleeves, striped collar/hem & snap buttons)
    '<rect x="3.8" y="13" width="16.4" height="15.4" rx="5.8"/>' +
    '<path d="M8.4 13.4Q12 15.8 15.6 13.4" fill="none" stroke="#fdfbf8" stroke-width="1.35" stroke-linecap="round" opacity="0.46"/>' +
    '<path d="M8.0 13.8L5.4 18.8M16.0 13.8L18.6 18.8" stroke="#fdfbf8" stroke-width="0.85" stroke-linecap="round" opacity="0.36"/>' +
    '<line x1="12" y1="15.4" x2="12" y2="27.4" stroke="#1c2235" stroke-width="0.85" opacity="0.16"/>' +
    '<circle cx="12" cy="17.8" r="0.6" fill="#fdfbf8" opacity="0.56"/>' +
    '<circle cx="12" cy="20.6" r="0.6" fill="#fdfbf8" opacity="0.56"/>' +
    '<circle cx="12" cy="23.4" r="0.6" fill="#fdfbf8" opacity="0.56"/>' +
    '<circle cx="15.0" cy="18.2" r="1.15" fill="#fdfbf8" opacity="0.38"/>' +
    '<line x1="6.0" y1="27.4" x2="18.0" y2="27.4" stroke="#fdfbf8" stroke-width="1.2" stroke-linecap="round" opacity="0.44"/>',
    // 8: Pinafore / overall dress over blouse (straps, bib buttons & flared skirt)
    '<rect x="4.6" y="13" width="14.8" height="9.2" rx="4.8"/>' +
    '<path d="M8.6 13.2Q12 15.6 15.4 13.2Z" fill="#fdfbf8" opacity="0.26"/>' +
    '<path d="M6.4 17.6L17.6 17.6L21.4 30.2C21.6 31.1 20.9 31.7 19.8 31.7L4.2 31.7C3.1 31.7 2.4 31.1 2.6 30.2Z"/>' +
    '<path d="M6.4 17.6L17.6 17.6L21.4 30.2C21.6 31.1 20.9 31.7 19.8 31.7L4.2 31.7C3.1 31.7 2.4 31.1 2.6 30.2Z" fill="#1c2235" opacity="0.13"/>' +
    '<path d="M8.4 13.3L8.2 18.2M15.6 13.3L15.8 18.2" stroke="#1c2235" stroke-width="1.45" stroke-linecap="round" opacity="0.18"/>' +
    '<line x1="6.6" y1="17.8" x2="17.4" y2="17.8" stroke="#fdfbf8" stroke-width="0.85" stroke-linecap="round" opacity="0.42"/>' +
    '<circle cx="8.2" cy="19.2" r="0.62" fill="#fdfbf8" opacity="0.56"/>' +
    '<circle cx="15.8" cy="19.2" r="0.62" fill="#fdfbf8" opacity="0.56"/>',
    // 9: Midi tiered wrap dress (flowing long skirt to mid-calf with tiered ruffle seam)
    '<path d="M5.2 17.6C5.2 14.5 7.7 13 10.6 13L13.4 13C16.3 13 18.8 14.5 18.8 17.6L21.9 33.0C22.1 34.0 21.3 34.6 20.2 34.6L3.8 34.6C2.7 34.6 1.9 34.0 2.1 33.0Z"/>' +
    '<path d="M8.8 13.2L12 17.6L15.2 13.2" fill="none" stroke="#fdfbf8" stroke-width="0.95" stroke-linecap="round" stroke-linejoin="round" opacity="0.46"/>' +
    '<path d="M6.6 21.0Q12 22.0 17.4 21.0" fill="none" stroke="#fdfbf8" stroke-width="0.9" stroke-linecap="round" opacity="0.42"/>' +
    '<path d="M4.0 28.4Q12 29.6 20.0 28.4" fill="none" stroke="#fdfbf8" stroke-width="0.85" stroke-linecap="round" opacity="0.38"/>' +
    '<path d="M4.0 28.4Q12 29.6 20.0 28.4L21.9 33.0C22.1 34.0 21.3 34.6 20.2 34.6L3.8 34.6C2.7 34.6 1.9 34.0 2.1 33.0Z" fill="#1c2235" opacity="0.11"/>',
    // 10: Cropped blazer + flared mini skirt (structured lapels + bouncy A-line skirt)
    '<rect x="4.0" y="13" width="16.0" height="10.0" rx="5.0"/>' +
    '<path d="M9.0 13.2L12 17.4L15.0 13.2Z" fill="#fdfbf8" opacity="0.25"/>' +
    '<path d="M9.0 13.2L12 17.4L15.0 13.2" fill="none" stroke="#fdfbf8" stroke-width="0.95" stroke-linecap="round" stroke-linejoin="round" opacity="0.46"/>' +
    '<line x1="5.0" y1="22.4" x2="19.0" y2="22.4" stroke="#fdfbf8" stroke-width="0.9" stroke-linecap="round" opacity="0.44"/>' +
    '<path d="M5.2 22.6L18.8 22.6L21.8 30.2C22.0 31.1 21.2 31.6 20.1 31.6L3.9 31.6C2.8 31.6 2.0 31.1 2.2 30.2Z"/>' +
    '<path d="M5.2 22.6L18.8 22.6L21.8 30.2C22.0 31.1 21.2 31.6 20.1 31.6L3.9 31.6C2.8 31.6 2.0 31.1 2.2 30.2Z" fill="#1c2235" opacity="0.14"/>' +
    '<path d="M9.4 23.6L8.2 30.6M14.6 23.6L15.8 30.6" stroke="#fdfbf8" stroke-width="0.75" stroke-linecap="round" opacity="0.3"/>'
  ];

  // Lazy-mounted walkway props (injected only onto the ~18 icons that actually wear/carry them, cutting ~2,000 unused SVG DOM nodes!)
  const WALKWAY_PROP_SVGS = {
    "hat-cap":
      '<g class="prop-g hat-cap">' +
      '<path d="M6.3 4.2C6.7 -0.2 17.3 -0.2 17.7 4.2Z" fill="#2c3550"/>' +
      '<path d="M12.2 3.3L20.6 3.3C21.4 3.3 21.5 4.7 20.3 5.0L11.6 4.8Z" fill="#2c3550"/>' +
      '<circle cx="12" cy="0.6" r="1.1" fill="#465274"/>' +
      "</g>",
    "hat-brim":
      '<g class="prop-g hat-brim">' +
      '<ellipse cx="12" cy="3.9" rx="9.4" ry="2.1" fill="#e6b86a"/>' +
      '<path d="M7.2 3.6C7.5 -0.4 16.5 -0.4 16.8 3.6Z" fill="#f0c87e"/>' +
      '<rect x="7.3" y="2.2" width="9.4" height="1.5" rx="0.6" fill="#c76b6b"/>' +
      "</g>",
    "case-prop":
      '<g class="prop-g case-prop">' +
      '<path d="M5.2 25.4L-1.4 29.8" stroke="#3c445c" stroke-width="1.35" stroke-linecap="round"/>' +
      '<rect x="-11.6" y="25.6" width="9.6" height="12.2" rx="2.2" transform="rotate(-11 -6.8 31.7)" fill="#4b587c"/>' +
      '<rect x="-9.6" y="27.4" width="5.6" height="8.4" rx="1" transform="rotate(-11 -6.8 31.7)" fill="#6a7aa6" opacity="0.55"/>' +
      '<circle cx="-9.8" cy="38.2" r="1.45" fill="#1e2436"/>' +
      '<circle cx="-3.6" cy="37.2" r="1.45" fill="#1e2436"/>' +
      "</g>",
    "cane-prop":
      '<g class="prop-g cane-prop">' +
      '<path d="M17.2 24.4C17.2 22.1 20.5 22.1 20.7 24.4L23.4 38.6" fill="none" stroke="#8b5a3c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="23.5" cy="38.8" r="1.15" fill="#2b2f3d"/>' +
      "</g>",
    "dog-prop":
      '<g class="prop-g dog-prop">' +
      '<path class="dog-leash" d="M18.6 25.4Q26.5 31.6 35.8 31.0" fill="none" stroke="#47506b" stroke-width="1.05" stroke-linecap="round"/>' +
      '<g class="dog-body">' +
      '<path class="dog-tail" d="M27.6 32.8C25.2 31.2 25.6 28.4 27.6 29.0" fill="none" stroke="#d48a4a" stroke-width="2.1" stroke-linecap="round"/>' +
      '<rect class="dog-leg dl1" x="28.2" y="34.2" width="2.2" height="4.8" rx="1.1" fill="#c47c3e"/>' +
      '<rect class="dog-leg dl2" x="34.4" y="34.2" width="2.2" height="4.8" rx="1.1" fill="#c47c3e"/>' +
      '<rect x="27.2" y="30.8" width="10.4" height="5.2" rx="2.5" fill="#df9958"/>' +
      '<circle cx="37.4" cy="29.6" r="3.1" fill="#df9958"/>' +
      '<ellipse cx="40.0" cy="30.2" rx="1.7" ry="1.25" fill="#f3d6b4"/>' +
      '<circle cx="41.4" cy="29.8" r="0.7" fill="#232838"/>' +
      '<polygon points="35.3,27.6 36.8,24.8 38.2,27.4" fill="#c98042"/>' +
      '<rect x="35.4" y="30.6" width="2.5" height="1.3" rx="0.6" fill="#d95674"/>' +
      "</g>" +
      "</g>"
  };

  function ensureWalkwayProp(d, propKey) {
    const markup = WALKWAY_PROP_SVGS[propKey];
    if (!markup) return;
    if (!d._props) d._props = new Set();
    if (d._props.has(propKey)) return;
    const bob = d.querySelector(".bob");
    if (!bob) return;
    d._props.add(propKey);
    bob.insertAdjacentHTML("beforeend", markup);
  }

  // Separate short-hair & longer-hair pools (60/40 across the 100 dots so every gender step up to 60% men can assign 100% short-haired icons to Men)
  const SHORT_HAIR_POOL = [0, 1, 2, 4];
  const LONG_HAIR_POOL = [3, 6, 5, 3, 6, 5, 6, 3, 5, 7]; // twin buns (#7) kept rare (4 of 100 icons)
  const SHORT_OUTFIT_POOL = [0, 1, 2, 3, 5, 7]; // tee+backpack, hoodie, polo, trench coat, cardigan, varsity jacket
  const LONG_OUTFIT_POOL = [4, 6, 8, 9, 10, 4, 6, 8, 9, 10, 1, 2, 3, 5, 7, 0]; // rich 5-style skirt/dress rotation + campus tops/coats

  function isShortStyleIndex(idx) {
    const r = idx % 5;
    return r === 0 || r === 1 || r === 2; // exact 60 of 100 icons evenly interleaved
  }

  function buildPersonInner(idx, forceShort) {
    const shortStyle = typeof forceShort === "boolean" ? forceShort : isShortStyleIndex(idx);
    const hairPool = shortStyle ? SHORT_HAIR_POOL : LONG_HAIR_POOL;
    const outfitPool = shortStyle ? SHORT_OUTFIT_POOL : LONG_OUTFIT_POOL;
    const hair = PERSON_HAIRS[hairPool[(idx * 3 + Math.floor(idx / 5)) % hairPool.length]];
    const outfit = PERSON_OUTFITS[outfitPool[(idx * 5 + Math.floor(idx / 7) + 2) % outfitPool.length]];
    return (
      '<g class="bob">' +
      (hair.back ? `<g class="hd">${hair.back}</g>` : "") +
      '<rect class="lg l" x="6.5" y="24" width="4.5" height="15" rx="2"/>' +
      '<rect class="lg r" x="13" y="24" width="4.5" height="15" rx="2"/>' +
      outfit +
      '<rect class="am a1" x="5.2" y="16" width="3.6" height="12.5" rx="1.8"/>' +
      '<rect class="am a2" x="15.2" y="16" width="3.6" height="12.5" rx="1.8"/>' +
      '<g class="hd"><circle cx="12" cy="6" r="5.5"/>' + hair.front + "</g>" +
      '<g class="ph-prop"><rect class="ph-case" x="16.4" y="14.5" width="4.8" height="7.4" rx="1.1"/></g>' +
      "</g>"
    );
  }

  function buildPersonSvg(idx) {
    return (
      '<svg viewBox="0 0 24 40" aria-hidden="true">' +
      '<ellipse class="p-shad" cx="12" cy="39.2" rx="5.5" ry="1.35" fill="#252c42" opacity="0.16"/>' +
      buildPersonInner(idx) +
      "</svg>"
    );
  }

  // Lazy-mounted monochromatic role props for the "Everyday difficulties" person-icon step (zero DOM overhead on other steps)
  const HURDLE_PROPS = {
    // Admin hurdles (rose): folders & paper sheaves hugged to chest or tucked under arm
    folderChest:
      '<g class="hurdle-prop" transform="rotate(-5 12 20.5)">' +
      '<rect x="7.8" y="14.5" width="8.5" height="9.2" rx="0.7" fill="#fffdf8" opacity="0.95"/>' +
      '<path d="M9.4 16.4H14.8M9.4 18.1H13.4" stroke="var(--hair-col)" stroke-width="0.65" opacity="0.45" stroke-linecap="round"/>' +
      '<path d="M6.8 17.6H10.4L11.3 16.4H16.8C17.2 16.4 17.5 16.7 17.5 17.1V24.6C17.5 25 17.2 25.3 16.8 25.3H7.2C6.8 25.3 6.5 25 6.5 24.6V17.9C6.5 17.7 6.6 17.6 6.8 17.6Z" fill="var(--hair-col)" opacity="0.9"/>' +
      '<circle cx="7" cy="21.4" r="1.45" fill="currentColor"/><circle cx="17" cy="21.2" r="1.45" fill="currentColor"/>' +
      "</g>",
    folderSideR:
      '<g class="hurdle-prop">' +
      '<rect x="18.1" y="17.8" width="4.6" height="8.2" rx="0.6" fill="#fffdf8" opacity="0.95" transform="rotate(-7 20.4 21.8)"/>' +
      '<rect x="17.7" y="19.6" width="5.3" height="7.6" rx="0.8" fill="var(--hair-col)" opacity="0.92"/>' +
      '<line x1="19" y1="20.5" x2="19" y2="26.4" stroke="#fffdf8" stroke-width="0.6" opacity="0.5"/>' +
      "</g>",
    folderSideL:
      '<g class="hurdle-prop" transform="translate(24 0) scale(-1 1)">' +
      '<rect x="18.1" y="17.8" width="4.6" height="8.2" rx="0.6" fill="#fffdf8" opacity="0.95" transform="rotate(-7 20.4 21.8)"/>' +
      '<rect x="17.7" y="19.6" width="5.3" height="7.6" rx="0.8" fill="var(--hair-col)" opacity="0.92"/>' +
      '<line x1="19" y1="20.5" x2="19" y2="26.4" stroke="#fffdf8" stroke-width="0.6" opacity="0.5"/>' +
      "</g>",

    // Job hurdles (orange): briefcase (maletin), safety helmet, cafe/shop apron, chef toque
    briefcase:
      '<g class="hurdle-prop">' +
      '<path d="M18.6 26.7V25.5C18.6 24.9 19.1 24.5 19.6 24.5H20.8C21.3 24.5 21.8 24.9 21.8 25.5V26.7" fill="none" stroke="var(--hair-col)" stroke-width="1.15" stroke-linecap="round"/>' +
      '<rect x="16.6" y="26.4" width="7.2" height="5.6" rx="1.1" fill="var(--hair-col)"/>' +
      '<path d="M16.8 28.4H23.6" stroke="#fffdf8" stroke-width="0.6" opacity="0.45"/>' +
      '<rect x="19.6" y="28" width="1.2" height="1.3" rx="0.3" fill="#fffdf8" opacity="0.92"/>' +
      "</g>",
    briefcaseTie:
      '<g class="hurdle-prop">' +
      '<polygon points="11.2,13.4 12.8,13.4 12.6,21.2 12,22.5 11.4,21.2" fill="var(--hair-col)" opacity="0.9"/>' +
      '<path d="M18.6 26.7V25.5C18.6 24.9 19.1 24.5 19.6 24.5H20.8C21.3 24.5 21.8 24.9 21.8 25.5V26.7" fill="none" stroke="var(--hair-col)" stroke-width="1.15" stroke-linecap="round"/>' +
      '<rect x="16.6" y="26.4" width="7.2" height="5.6" rx="1.1" fill="var(--hair-col)"/>' +
      '<rect x="19.6" y="28" width="1.2" height="1.3" rx="0.3" fill="#fffdf8" opacity="0.92"/>' +
      "</g>",
    helmet:
      '<g class="hurdle-prop">' +
      '<path d="M6.2 4.6C6.4 0.8 8.9 -0.7 12 -0.7C15.1 -0.7 17.6 0.8 17.8 4.6Z" fill="var(--hair-col)"/>' +
      '<path d="M10.8 -0.6H13.2L13.5 3.6H10.5Z" fill="#fffdf8" opacity="0.3"/>' +
      '<rect x="5.3" y="4.1" width="13.4" height="1.65" rx="0.8" fill="var(--hair-col)"/>' +
      '<path d="M7.9 14.4V25.5M16.1 14.4V25.5M6.9 22.8H17.1" stroke="#fffdf8" stroke-width="1.05" opacity="0.58" stroke-linecap="round"/>' +
      "</g>",
    apron:
      '<g class="hurdle-prop">' +
      '<path d="M9.6 15.2C9.6 12.6 14.4 12.6 14.4 15.2" fill="none" stroke="#fffdf8" stroke-width="1" opacity="0.88"/>' +
      '<path d="M8.8 15.2H15.2L16.3 20.6H17.1V28.4C17.1 29.1 16.5 29.6 15.8 29.6H8.2C7.5 29.6 6.9 29.1 6.9 28.4V20.6H7.7Z" fill="#fffdf8" opacity="0.88"/>' +
      '<path d="M7 20.8H17" stroke="var(--hair-col)" stroke-width="0.9" opacity="0.55"/>' +
      '<rect x="9.6" y="23.4" width="4.8" height="3.2" rx="0.7" fill="none" stroke="var(--hair-col)" stroke-width="0.8" opacity="0.5"/>' +
      "</g>",
    chef:
      '<g class="hurdle-prop">' +
      '<path d="M7.6 3.8C6.6 2.8 7 0.7 8.8 0.4C9.5 -0.8 11.1 -1.2 12 -0.6C12.9 -1.2 14.5 -0.8 15.2 0.4C17 0.7 17.4 2.8 16.4 3.8Z" fill="#fffdf8" opacity="0.96"/>' +
      '<rect x="7.8" y="3.3" width="8.4" height="1.4" rx="0.5" fill="var(--hair-col)" opacity="0.55"/>' +
      '<path d="M8.8 15.2H15.2L16.3 20.6H17.1V28.4C17.1 29.1 16.5 29.6 15.8 29.6H8.2C7.5 29.6 6.9 29.1 6.9 28.4V20.6H7.7Z" fill="#fffdf8" opacity="0.86"/>' +
      '<path d="M7 20.8H17" stroke="var(--hair-col)" stroke-width="0.85" opacity="0.5"/>' +
      "</g>",

    // Childcare & education (magenta): swaddled baby in arms, dressed child holding hand, graduation cap & gown
    baby:
      '<g class="hurdle-prop">' +
      '<g transform="rotate(-14 12 20.8)">' +
      '<rect x="6.8" y="18.2" width="10.4" height="5.4" rx="2.7" fill="#fffdf8" opacity="0.96"/>' +
      '<path d="M10.4 18.4L12.6 23.4M13.2 18.3L14.8 22.8" stroke="var(--hair-col)" stroke-width="0.65" opacity="0.35" stroke-linecap="round"/>' +
      "</g>" +
      '<circle cx="8.3" cy="18.9" r="2.5" fill="currentColor"/>' +
      '<path d="M6.4 18.1C6.8 16.6 8.4 16.2 9.8 17.1" fill="none" stroke="var(--hair-col)" stroke-width="1.05" stroke-linecap="round"/>' +
      '<path d="M6.5 21.8C8.8 24.4 15.2 24.2 17.4 21.4" fill="none" stroke="var(--hair-col)" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>' +
      "</g>",
    grad:
      '<g class="hurdle-prop">' +
      '<path d="M7.8 3.2C8.2 1.2 9.8 0.8 12 0.8C14.2 0.8 15.8 1.2 16.2 3.2Z" fill="var(--hair-col)"/>' +
      '<polygon points="12,-2.2 19.6,0.9 12,3.4 4.4,0.9" fill="var(--hair-col)"/>' +
      '<path d="M12 0.8L17.8 1.6L18.4 5.8" fill="none" stroke="#fffdf8" stroke-width="0.95" stroke-linecap="round"/>' +
      '<circle cx="18.4" cy="6.2" r="0.95" fill="#fffdf8"/>' +
      '<path d="M9.4 13.4L10.7 25.6H8.5L7.6 14.4ZM14.6 13.4L13.3 25.6H15.5L16.4 14.4Z" fill="#fffdf8" opacity="0.88"/>' +
      "</g>"
  };

  function buildChildProp(variant, mirrorLeft) {
    const tf = mirrorLeft ? ' transform="translate(24 0) scale(-1 1)"' : "";
    let outfitSvg = "";
    let hairSvg = "";
    if (variant === 0) {
      // Miniature pleated dress with crisp collar & ribbon
      outfitSvg =
        '<path d="M20.5 27.6C20.7 26.5 21.8 26 23.5 26C25.2 26 26.3 26.5 26.5 27.6L27.5 33.7H19.5Z" fill="currentColor"/>' +
        '<path d="M22.1 26.4L23.5 27.8L24.9 26.4" fill="none" stroke="#fffdf8" stroke-width="0.85" stroke-linecap="round" stroke-linejoin="round" opacity="0.94"/>' +
        '<line x1="20.3" y1="30.6" x2="26.7" y2="30.6" stroke="#fffdf8" stroke-width="0.7" opacity="0.85"/>' +
        '<path d="M22.2 30.8L21.9 33.5M23.5 30.8V33.5M24.8 30.8L25.1 33.5" stroke="var(--hair-col)" stroke-width="0.55" opacity="0.45"/>';
      hairSvg =
        '<path d="M20.6 24.4C20.6 21.2 22 20.4 23.5 20.4C25 20.4 26.4 21.2 26.4 24.4C26.4 25.2 25.9 25.6 25.4 25.4V23C24.5 22.1 22.5 22.1 21.6 23V25.4C21.1 25.6 20.6 25.2 20.6 24.4Z" fill="var(--hair-col)"/>';
    } else if (variant === 1) {
      // Miniature overalls over light-collared tee
      outfitSvg =
        '<rect x="20.4" y="26.3" width="6.2" height="7.2" rx="2.4" fill="currentColor"/>' +
        '<path d="M21.9 26.5Q23.5 27.6 25.1 26.5" fill="none" stroke="#fffdf8" stroke-width="0.8" opacity="0.9"/>' +
        '<path d="M21.4 26.6V32.4H25.6V26.6H24.6V28.7H22.4V26.6Z" fill="var(--hair-col)" opacity="0.62"/>' +
        '<circle cx="21.9" cy="29.2" r="0.45" fill="#fffdf8"/><circle cx="25.1" cy="29.2" r="0.45" fill="#fffdf8"/>' +
        '<rect x="22.4" y="29.8" width="2.2" height="1.5" rx="0.3" fill="none" stroke="#fffdf8" stroke-width="0.55" opacity="0.72"/>';
      hairSvg =
        '<path d="M20.9 23.1C21.1 20.8 22.6 20.4 23.5 20.4C24.4 20.4 25.9 20.8 26.1 23.1C24.9 22.2 22.1 22.2 20.9 23.1Z" fill="var(--hair-col)"/>';
    } else {
      // Miniature striped cozy sweater + pants
      outfitSvg =
        '<rect x="20.4" y="26.3" width="6.2" height="7.2" rx="2.4" fill="currentColor"/>' +
        '<path d="M21.8 26.5Q23.5 27.7 25.2 26.5" fill="none" stroke="#fffdf8" stroke-width="0.85" opacity="0.92"/>' +
        '<line x1="20.7" y1="29.2" x2="26.3" y2="29.2" stroke="#fffdf8" stroke-width="0.8" opacity="0.8"/>' +
        '<line x1="20.7" y1="31.1" x2="26.3" y2="31.1" stroke="#fffdf8" stroke-width="0.75" opacity="0.65"/>' +
        '<line x1="20.7" y1="32.7" x2="26.3" y2="32.7" stroke="var(--hair-col)" stroke-width="0.65" opacity="0.45"/>';
      hairSvg =
        '<circle cx="21.4" cy="21.2" r="1.15" fill="var(--hair-col)"/><circle cx="25.6" cy="21.2" r="1.15" fill="var(--hair-col)"/>' +
        '<path d="M21 23C21.2 20.8 22.6 20.5 23.5 20.5C24.4 20.5 25.8 20.8 26 23C24.8 22.2 22.2 22.2 21 23Z" fill="var(--hair-col)"/>';
    }
    return (
      `<g class="hurdle-prop"${tf}>` +
      '<path d="M17.5 25.8L20.8 27.6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>' +
      '<ellipse cx="23.4" cy="39.2" rx="3.1" ry="0.9" fill="#252c42" opacity="0.14"/>' +
      '<rect x="21.4" y="32.2" width="1.9" height="6.8" rx="0.95" fill="currentColor"/>' +
      '<rect x="23.8" y="32.2" width="1.9" height="6.8" rx="0.95" fill="currentColor"/>' +
      outfitSvg +
      '<rect x="26.2" y="27.4" width="1.4" height="4.8" rx="0.7" fill="currentColor" transform="rotate(-14 26.8 27.6)"/>' +
      '<circle cx="23.5" cy="23.4" r="2.7" fill="currentColor"/>' +
      hairSvg +
      "</g>"
    );
  }

  let hurdlePropsMounted = false;

  function clearHurdleProps() {
    if (!hurdlePropsMounted) return;
    hurdlePropsMounted = false;
    dots.forEach((d) => {
      d.classList.remove("has-head-prop", "arms-locked-both", "arm-locked-r", "arm-locked-l", "arm-child-r", "arm-child-l");
      const old = d.querySelector(".hurdle-prop");
      if (old) old.remove();
    });
  }

  function applyHurdleProps(enable) {
    if (!enable) {
      clearHurdleProps();
      return;
    }
    clearHurdleProps();
    hurdlePropsMounted = true;
    const ADMIN_CYCLE = ["folderChest", "folderSideR", "folderChest", "folderSideL"];
    const JOB_CYCLE = ["briefcase", "helmet", "apron", "briefcaseTie", "apron", "helmet", "chef"];
    const EDU_INNER = ["baby", "grad", "baby", "grad", "grad"];
    const cols = 7;

    dots.forEach((d, idx) => {
      const k = d.dataset.k;
      if (d.classList.contains("off")) return;
      const bob = d.querySelector(".bob");
      if (!bob) return;
      let propKey = null;
      let propHtml = "";
      if (k === "v") {
        propKey = ADMIN_CYCLE[idx % ADMIN_CYCLE.length];
        propHtml = HURDLE_PROPS[propKey];
      } else if (k === "l") {
        propKey = JOB_CYCLE[idx % JOB_CYCLE.length];
        propHtml = HURDLE_PROPS[propKey];
      } else if (k === "m") {
        // Place dressed little children holding hands along both outer edges of the 7-column Childcare & education block
        const localIdx = idx - 62;
        const rFromBot = Math.floor(localIdx / cols);
        const c = localIdx % cols;
        const rowCount = rFromBot < 4 ? cols : 31 - cols * 4;
        if (c === 0) {
          propKey = "childL";
          propHtml = buildChildProp(rFromBot % 3, true);
        } else if (c === rowCount - 1) {
          propKey = "childR";
          propHtml = buildChildProp((rFromBot + 1) % 3, false);
        } else {
          propKey = EDU_INNER[localIdx % EDU_INNER.length];
          propHtml = HURDLE_PROPS[propKey];
        }
      }
      if (!propKey || !propHtml) return;
      bob.insertAdjacentHTML("beforeend", propHtml);
      if (propKey === "helmet" || propKey === "chef" || propKey === "grad") {
        d.classList.add("has-head-prop");
      }
      // Lock busy arm(s) so figures carrying folders, briefcases, babies, or holding a child's hand never awkwardly raise that arm
      if (propKey === "folderChest" || propKey === "baby") {
        d.classList.add("arms-locked-both");
      } else if (propKey === "folderSideR" || propKey === "briefcase" || propKey === "briefcaseTie") {
        d.classList.add("arm-locked-r");
      } else if (propKey === "folderSideL") {
        d.classList.add("arm-locked-l");
      } else if (propKey === "childR") {
        d.classList.add("arm-locked-r", "arm-child-r");
      } else if (propKey === "childL") {
        d.classList.add("arm-locked-l", "arm-child-l");
      }
    });
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const IDLE_MODES = [
    { cls: "idle-sway", dur: 2800, weight: 48 },
    { cls: "idle-foot", dur: 2600, weight: 30 },
    { cls: "idle-scratch", dur: 2400, weight: 22 }
  ];

  const HOVER_MODES = [
    { cls: "idle-wave", dur: 2100, weight: 38 },
    { cls: "idle-wave-l", dur: 2100, weight: 34 },
    { cls: "idle-jump", dur: 850, weight: 28 }
  ];

  const HOVER_SET = new Set(HOVER_MODES.map((m) => m.cls));

  function pickWeighted(modes) {
    const total = modes.reduce((sum, m) => sum + m.weight, 0);
    let r = Math.random() * total;
    for (const m of modes) {
      r -= m.weight;
      if (r <= 0) return m;
    }
    return modes[0];
  }

  function waveHi(d) {
    if (
      reducedMotion.matches ||
      d._moving ||
      d._dragging ||
      HOVER_SET.has(d._idle) ||
      d.classList.contains("off") ||
      d.classList.contains("walk") ||
      d.classList.contains("act-sit") ||
      d.classList.contains("act-talk") ||
      d.classList.contains("act-phone")
    ) {
      return;
    }
    clearIdle(d);
    let pool = HOVER_MODES;
    if (d.classList.contains("arms-locked-both")) {
      pool = [{ cls: "idle-sway", dur: 2200, weight: 100 }];
    } else if (d.classList.contains("arm-locked-r")) {
      pool = d.classList.contains("arm-child-r")
        ? [{ cls: "idle-wave-l", dur: 2100, weight: 70 }, { cls: "idle-sway", dur: 2200, weight: 30 }]
        : [{ cls: "idle-wave-l", dur: 2100, weight: 65 }, { cls: "idle-jump", dur: 850, weight: 35 }];
    } else if (d.classList.contains("arm-locked-l")) {
      pool = d.classList.contains("arm-child-l")
        ? [{ cls: "idle-wave", dur: 2100, weight: 70 }, { cls: "idle-sway", dur: 2200, weight: 30 }]
        : [{ cls: "idle-wave", dur: 2100, weight: 65 }, { cls: "idle-jump", dur: 850, weight: 35 }];
    }
    const mode = pickWeighted(pool);
    d._idle = mode.cls;
    d.classList.add(mode.cls);
    d._it = setTimeout(() => clearIdle(d), mode.dur);
  }

  let dragState = null;
  let stageW = Math.max(1, stage.clientWidth || 600);
  let stageH = Math.max(1, stage.clientHeight || 516);

  function placeDot(d) {
    const px = (d._x * 0.01) * stageW;
    const py = (d._y * 0.01) * stageH;
    d.style.setProperty("--px", `${px.toFixed(2)}px`);
    d.style.setProperty("--py", `${py.toFixed(2)}px`);
  }

  function syncStageSize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (w < 10 || h < 10 || (w === stageW && h === stageH)) return;
    stageW = w;
    stageH = h;
    for (let j = 0; j < dots.length; j++) placeDot(dots[j]);
  }

  function sendDotHome(d) {
    const dx = d._tx - d._x;
    const dy = d._ty - d._y;
    const dist = Math.hypot(dx, dy);
    if (reducedMotion.matches || dist < 0.3) {
      d._x = d._tx;
      d._y = d._ty;
      placeDot(d);
      d._moving = false;
      d._arrivedAt = performance.now();
      d.classList.remove("walk");
      return;
    }
    const speed = 64;
    const dur = Math.round(Math.max(260, Math.min(1150, (dist / speed) * 1000)));
    const strideSec = "0.28";
    const leanDeg = Math.abs(dx) < 1.5 ? 0 : Math.max(-8, Math.min(8, dx * 0.22)).toFixed(1);
    d.style.setProperty("--step", `${strideSec}s`);
    d.style.setProperty("--lean", `${leanDeg}deg`);
    d._sx = d._x;
    d._sy = d._y;
    d._startAt = performance.now();
    d._dur = dur;
    d._moving = true;
    clearIdle(d);
    d.classList.add("walk");
    if (!walkRaf) walkRaf = requestAnimationFrame(tickWalkers);
  }

  function finishDrag(e) {
    if (!dragState) return;
    if (e && e.pointerId !== dragState.id) return;
    const { d, id, moved } = dragState;
    dragState = null;
    d._dragging = false;
    d.classList.remove("grab");
    d.style.removeProperty("--tilt");
    if (stage.parentElement) stage.parentElement.classList.remove("dragging");
    try {
      if (d.hasPointerCapture(id)) d.releasePointerCapture(id);
    } catch (_) {
      // Ignore if pointer capture already released
    }
    if (!moved) {
      waveHi(d);
      return;
    }
    sendDotHome(d);
  }

  const dots = [];
  for (let i = 0; i < 100; i++) {
    const d = document.createElement("div");
    d.className = "dot";
    d.dataset.k = "n";
    d._shortHair = isShortStyleIndex(i);
    d.innerHTML = buildPersonSvg(i);
    // Speed in % of stage per second: ~70% walk briskly, ~30% walk slower (~1s later arrival)
    d._speed = Math.random() < 0.3 ? 17 + Math.random() * 8 : 34 + Math.random() * 14;
    d._x = 50;
    d._y = 50;
    d._sx = 50;
    d._sy = 50;
    d._tx = 50;
    d._ty = 50;
    d._startAt = 0;
    d._dur = 0;
    d._moving = false;
    d._dragging = false;
    d._arrivedAt = 0;
    d._idle = null;
    d._it = 0;
    d.style.setProperty("--ph", (-Math.random() * 0.5).toFixed(2) + "s");
    d.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "touch") waveHi(d);
    });
    d.addEventListener("click", () => waveHi(d));
    d.addEventListener("pointerdown", (e) => {
      // Never hijack vertical touch scrolling on mobile; tapping still triggers waveHi
      if (
        e.pointerType === "touch" ||
        (e.pointerType === "mouse" && e.button !== 0) ||
        d.classList.contains("off") ||
        stage.classList.contains("on-map")
      ) {
        return;
      }
      e.preventDefault();
      if (dragState) finishDrag();
      const sRect = stage.getBoundingClientRect();
      if (sRect.width < 10 || sRect.height < 10) return;
      const curPxX = sRect.left + (d._x / 100) * sRect.width;
      const curPxY = sRect.top + (d._y / 100) * sRect.height;
      d._dragging = true;
      d._moving = false;
      clearIdle(d);
      clearWalkwayActs(d);
      d.classList.remove("walk");
      d.classList.add("grab");
      if (stage.parentElement) stage.parentElement.classList.add("dragging");
      try {
        d.setPointerCapture(e.pointerId);
      } catch (_) {
        // Ignore capture failures on synthetic events
      }
      dragState = {
        d,
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        offX: curPxX - e.clientX,
        offY: curPxY - e.clientY,
        moved: false
      };
    });
    d.addEventListener("pointermove", (e) => {
      if (!dragState || dragState.d !== d || dragState.id !== e.pointerId) return;
      const distPx = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
      if (distPx > 3) dragState.moved = true;
      if (!dragState.moved) return;
      const sRect = stage.getBoundingClientRect();
      if (sRect.width < 10 || sRect.height < 10) return;
      const clampedX = Math.max(12, Math.min(window.innerWidth - 12, e.clientX + dragState.offX));
      const clampedY = Math.max(12, Math.min(window.innerHeight - 12, e.clientY + dragState.offY));
      d._x = ((clampedX - sRect.left) / sRect.width) * 100;
      d._y = ((clampedY - sRect.top) / sRect.height) * 100;
      stageW = sRect.width;
      stageH = sRect.height;
      placeDot(d);
      const vx = e.clientX - dragState.lastX;
      dragState.lastX = e.clientX;
      const tilt = Math.max(-24, Math.min(24, -vx * 1.35));
      d.style.setProperty("--tilt", `${tilt.toFixed(1)}deg`);
    });
    d.addEventListener("pointerup", finishDrag);
    d.addEventListener("pointercancel", finishDrag);
    stage.appendChild(d);
    placeDot(d);
    dots.push(d);
  }

  if ("ResizeObserver" in window && stage) {
    new ResizeObserver(syncStageSize).observe(stage);
  }

  let walkRaf = 0;

  // Steady walking curve: visible motion right up to the final frame (no slow creeping tail)
  const easeWalk = (t) => 0.65 * t + 0.35 * (0.5 - 0.5 * Math.cos(Math.PI * t));

  function clearIdle(d) {
    if (d._it) {
      clearTimeout(d._it);
      d._it = 0;
    }
    if (d._idle) {
      d.classList.remove(d._idle);
      d._idle = null;
    }
  }

  function stopAllWalkers() {
    stopWalkwayLife();
    if (dragState) finishDrag();
    if (walkRaf) {
      cancelAnimationFrame(walkRaf);
      walkRaf = 0;
    }
    dots.forEach((d) => {
      d._moving = false;
      d._dragging = false;
      d.classList.remove("walk", "grab");
      d.style.removeProperty("--tilt");
      clearIdle(d);
    });
  }

  function tickWalkers(now) {
    let anyActive = false;

    for (let j = 0; j < dots.length; j++) {
      const d = dots[j];
      if (!d._moving) continue;

      if (now < d._startAt) {
        // Still waiting for reaction delay: stand completely still
        anyActive = true;
        continue;
      }

      const t = (now - d._startAt) / d._dur;
      if (t >= 1) {
        // Arrived at exact destination: snap and stop limbs on this exact frame
        d._x = d._tx;
        d._y = d._ty;
        placeDot(d);
        d._moving = false;
        d._arrivedAt = now;
        d.classList.remove("walk");
        continue;
      }

      const p = easeWalk(t);
      d._x = d._sx + (d._tx - d._sx) * p;
      d._y = d._sy + (d._ty - d._sy) * p;
      placeDot(d);
      if (!d.classList.contains("walk")) {
        clearIdle(d);
        d.classList.add("walk");
      }
      anyActive = true;
    }

    walkRaf = anyActive ? requestAnimationFrame(tickWalkers) : 0;
  }

  // Trigger occasional natural standing/waiting animations on settled figures (zero layout reads)
  let isFastScrolling = false;
  setInterval(() => {
    if (
      document.hidden ||
      reducedMotion.matches ||
      !walkwayVisible ||
      isFastScrolling ||
      stage.classList.contains("hide") ||
      stage.classList.contains("fade-out") ||
      walkwayLifeActive
    ) {
      return;
    }

    const now = performance.now();
    const candidates = dots.filter(
      (d) =>
        !d._moving &&
        !d._dragging &&
        !d._idle &&
        !d.classList.contains("off") &&
        !d.classList.contains("walk") &&
        now - d._arrivedAt > 700
    );
    if (!candidates.length) return;

    const picks = Math.min(candidates.length, Math.random() < 0.55 ? 2 : 1);
    for (let p = 0; p < picks; p++) {
      const idx = Math.floor(Math.random() * candidates.length);
      const d = candidates.splice(idx, 1)[0];
      const noRightArm = d.classList.contains("arms-locked-both") || d.classList.contains("arm-locked-r");
      const mode = pickWeighted(noRightArm ? IDLE_MODES.filter((m) => m.cls !== "idle-scratch") : IDLE_MODES);
      d._idle = mode.cls;
      d.classList.add(mode.cls);
      d._it = setTimeout(() => clearIdle(d), mode.dur);
    }
  }, 450);

  const labs = [];
  for (let i = 0; i < 6; i++) {
    const d = document.createElement("div");
    d.className = "gl";
    stage.appendChild(d);
    labs.push(d);
  }

  const FLAG_CLOTH = "M16 14Q34 11.5 52 14T88 14L88 62Q70 64.5 52 62T16 62Z";
  const FLAGS = {
    cn:
      `<path d="${FLAG_CLOTH}" fill="#de2910"/>` +
      '<polygon points="28.0,18.8 29.6,23.7 34.8,23.8 30.7,26.9 32.2,31.8 28.0,28.8 23.8,31.8 25.3,26.9 21.2,23.8 26.4,23.7" fill="#ffde00"/>' +
      '<polygon points="40.9,16.8 40.8,18.5 42.4,19.2 40.7,19.6 40.5,21.3 39.6,19.9 37.9,20.2 39.1,18.9 38.2,17.4 39.8,18.1" fill="#ffde00"/>' +
      '<polygon points="46.7,22.3 45.9,23.9 47.1,25.1 45.4,24.9 44.6,26.4 44.3,24.7 42.6,24.3 44.2,23.6 43.9,21.8 45.2,23.1" fill="#ffde00"/>' +
      '<polygon points="45.0,28.6 45.6,30.2 47.3,30.3 45.9,31.3 46.4,32.9 45.0,31.9 43.6,32.9 44.1,31.3 42.7,30.3 44.4,30.2" fill="#ffde00"/>' +
      '<polygon points="40.8,33.7 40.8,35.5 42.4,36.1 40.7,36.6 40.7,38.3 39.7,36.9 38.0,37.3 39.1,36.0 38.1,34.5 39.7,35.1" fill="#ffde00"/>',
    vn:
      `<path d="${FLAG_CLOTH}" fill="#da251d"/>` +
      '<polygon points="52.0,24.5 55.1,33.8 64.8,33.8 56.9,39.6 59.9,48.9 52.0,43.2 44.1,48.9 47.1,39.6 39.2,33.8 48.9,33.8" fill="#ffde00"/>',
    np:
      '<path d="M16 12L68 38L35 38L68 68L16 68Z" fill="#dc143c" stroke="#003893" stroke-width="3.6" stroke-linejoin="round"/>' +
      '<path d="M24.2 29.8a7.4 7.4 0 0 0 13.6 0a9.5 9.5 0 0 1-13.6 0Z" fill="#ffffff"/>' +
      '<polygon points="31.0,27.9 31.8,29.7 33.5,29.0 32.8,30.7 34.6,31.5 32.8,32.3 33.5,34.0 31.8,33.3 31.0,35.1 30.2,33.3 28.5,34.0 29.2,32.3 27.4,31.5 29.2,30.7 28.5,29.0 30.2,29.7" fill="#ffffff"/>' +
      '<polygon points="31.0,48.5 32.1,51.7 34.8,49.5 34.1,52.9 37.5,52.2 35.3,54.9 38.5,56.0 35.3,57.1 37.5,59.8 34.1,59.1 34.8,62.5 32.1,60.3 31.0,63.5 29.9,60.3 27.2,62.5 27.9,59.1 24.5,59.8 26.7,57.1 23.5,56.0 26.7,54.9 24.5,52.2 27.9,52.9 27.2,49.5 29.9,51.7" fill="#ffffff"/>'
  };

  const flagBox = document.createElement("div");
  flagBox.className = "flag-box";
  flagBox.setAttribute("aria-hidden", "true");
  stage.appendChild(flagBox);

  function renderFlag(code) {
    if (!code || !FLAGS[code]) {
      flagBox.classList.remove("show");
      stage.classList.remove("on-flag");
      return;
    }
    if (flagBox.dataset.code !== code) {
      flagBox.dataset.code = code;
      flagBox.innerHTML =
        '<svg viewBox="0 0 100 112">' +
        '<ellipse cx="14" cy="107" rx="10" ry="2.6" fill="var(--ink)" opacity="0.12"/>' +
        `<g class="flag-cloth">${FLAGS[code]}</g>` +
        '<rect x="12" y="10" width="4" height="97" rx="2" fill="var(--mute)"/>' +
        '<circle cx="14" cy="9" r="3.6" fill="#eb8c3f"/>' +
        "</svg>";
    }
    flagBox.classList.add("show");
    stage.classList.add("on-flag");
  }

  const SEOUL_PATH =
    "M96.3 30.7Q102.7 14.8 118.5 18.0Q134.3 21.2 137.5 40.2Q140.7 59.2 137.5 68.7" +
    "Q134.3 78.2 147.0 71.8Q159.7 65.5 162.8 75.0Q166.0 84.5 156.5 87.7" +
    "Q147.0 90.8 150.2 97.2Q153.3 103.5 153.3 109.8Q153.3 116.2 134.3 125.7" +
    "Q115.3 135.2 112.2 125.7Q109.0 116.2 86.8 125.7Q64.7 135.2 58.3 119.3" +
    "Q52.0 103.5 42.5 109.8Q33.0 116.2 33.0 100.3Q33.0 84.5 23.5 81.3" +
    "Q14.0 78.2 20.3 68.7Q26.7 59.2 39.3 62.3Q52.0 65.5 58.3 65.5" +
    "Q64.7 65.5 64.7 52.8Q64.7 40.2 71.0 37.0Q77.3 33.8 83.7 40.2Q90.0 46.5 96.3 30.7Z";

  const SEOUL_RIVER = "M166 75C148 80 134 94 114 91C96 88 86 95 70 86C54 77 40 67 16 64";

  const CHUNGBUK_PATH =
    "M36.2 68.2Q36.2 66.2 41.7 62.7Q47.2 59.3 42.4 51.0Q37.6 42.7 41.0 39.3" +
    "Q44.5 35.8 51.4 33.8Q58.3 31.7 59.7 29.6Q61.0 27.6 64.5 24.8Q67.9 22.0 75.5 20.7" +
    "Q83.1 19.3 84.5 16.5Q85.9 13.8 90.7 15.8Q95.5 17.9 100.3 16.5Q105.2 15.1 112.1 15.1" +
    "Q119.0 15.1 121.0 17.9Q123.1 20.7 128.6 24.1Q134.1 27.6 138.3 29.6Q142.4 31.7 139.0 33.8" +
    "Q135.5 35.8 131.4 43.4Q127.2 51.0 119.7 49.6Q112.1 48.2 110.7 51.0Q109.3 53.8 103.1 53.8" +
    "Q96.9 53.8 92.8 57.2Q88.6 60.7 87.9 64.1Q87.2 67.6 83.8 69.6Q80.3 71.7 79.0 73.8" +
    "Q77.6 75.8 80.3 80.7Q83.1 85.5 83.8 91.7Q84.5 97.9 83.8 102.0Q83.1 106.2 88.6 106.2" +
    "Q94.1 106.2 95.5 109.6Q96.9 113.1 93.4 119.3Q90.0 125.5 81.7 128.2Q73.4 131.0 70.0 129.6" +
    "Q66.6 128.2 61.7 119.3Q56.9 110.3 55.5 104.8Q54.1 99.3 54.8 95.1Q55.5 91.0 52.8 90.3" +
    "Q50.0 89.6 47.2 83.4Q44.5 77.2 40.3 73.8Q36.2 70.3 36.2 68.2Z";

  const CHUNGBUK_RIVER = "M138 29C120 34 106 39 92 36C79 33 70 25 58 28";

  const CAPITAL_COLORS = {
    Seoul: "color-mix(in srgb, var(--v) 52%, var(--bg))",
    Gyeonggi: "color-mix(in srgb, var(--o) 42%, var(--bg))",
    Incheon: "color-mix(in srgb, var(--c) 50%, var(--bg))"
  };

  const CAPITAL_SVG =
    '<svg viewBox="-12 -8 222 394">' +
    MAP_ORDER.map((n) => {
      const fill = CAPITAL_COLORS[n] || "color-mix(in srgb, var(--u) 36%, var(--bg))";
      return `<path d="${MP[n]}" fill="${fill}" stroke="var(--bg)" stroke-width="2" stroke-linejoin="round"/>`;
    }).join("") +
    '<circle cx="52" cy="76" r="44" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.35"/>' +
    "</svg>";

  const ILLUSTS = {
    seoul:
      '<svg viewBox="0 0 180 162">' +
      `<defs><clipPath id="illust-clip-seoul"><path d="${SEOUL_PATH}"/></clipPath></defs>` +
      `<path class="illust-land land-v" d="${SEOUL_PATH}"/>` +
      '<g clip-path="url(#illust-clip-seoul)">' +
      `<path class="illust-river" d="${SEOUL_RIVER}"/>` +
      `<path class="illust-shimmer" d="${SEOUL_RIVER}"/>` +
      '<circle cx="65" cy="68" r="4" fill="var(--o)" opacity="0.85"/>' +
      '<circle cx="116" cy="58" r="4" fill="var(--l)" opacity="0.9"/>' +
      '<circle cx="92" cy="112" r="4" fill="var(--o)" opacity="0.85"/>' +
      '<ellipse cx="95" cy="79" rx="11" ry="5.5" fill="var(--u)" opacity="0.85"/>' +
      "</g>" +
      `<path class="illust-border border-v" d="${SEOUL_PATH}"/>` +
      '<g>' +
      '<line x1="95" y1="77" x2="95" y2="57" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round"/>' +
      '<line x1="95" y1="57" x2="95" y2="51" stroke="var(--ink)" stroke-width="1.2" stroke-linecap="round"/>' +
      '<rect x="91.2" y="60.5" width="7.6" height="4.2" rx="1.6" fill="var(--ink)"/>' +
      '<circle cx="95" cy="50.5" r="2.2" fill="var(--v)"/>' +
      "</g>" +
      '<text class="illust-label" x="90" y="153" text-anchor="middle">SEOUL</text>' +
      "</svg>",
    chungbuk:
      '<svg viewBox="0 0 180 162">' +
      `<defs><clipPath id="illust-clip-cb"><path d="${CHUNGBUK_PATH}"/></clipPath></defs>` +
      `<path class="illust-land land-c" d="${CHUNGBUK_PATH}"/>` +
      '<g clip-path="url(#illust-clip-cb)">' +
      `<path class="illust-river river-thin" d="${CHUNGBUK_RIVER}"/>` +
      `<path class="illust-shimmer" d="${CHUNGBUK_RIVER}"/>` +
      '<ellipse cx="64" cy="96" rx="9" ry="5.5" transform="rotate(-18 64 96)" fill="var(--c)" opacity="0.85"/>' +
      '<path d="M98 49L109 34L120 49Z" fill="var(--u)" opacity="0.9"/>' +
      '<path d="M111 49L122 36L133 49Z" fill="var(--u)" opacity="0.75"/>' +
      '<path d="M72 117L82 103L92 117Z" fill="var(--u)" opacity="0.8"/>' +
      "</g>" +
      `<path class="illust-border border-c" d="${CHUNGBUK_PATH}"/>` +
      '<text class="illust-label" x="90" y="153" text-anchor="middle">CHUNGBUK</text>' +
      "</svg>",
    capital: CAPITAL_SVG
  };

  const illustBox = document.createElement("div");
  illustBox.className = "illust-box";
  illustBox.setAttribute("aria-hidden", "true");
  stage.appendChild(illustBox);

  // Full edge-to-edge panoramic Korean landscape & architecture walkways (1:1 aligned with #stage coords: center x=160)
  const WALKWAYS_SVG =
    '<svg viewBox="-560 0 1440 600" preserveAspectRatio="none">' +
    "<defs>" +
    '<linearGradient id="sg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8ec4f5"/><stop offset="62%" stop-color="#9ad8e3" stop-opacity="0.72"/><stop offset="100%" stop-color="#d8ecf8" stop-opacity="0.34"/></linearGradient>' +
    '<linearGradient id="sg-apr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde09c"/><stop offset="56%" stop-color="#f4a264"/><stop offset="100%" stop-color="#f2b298" stop-opacity="0.62"/></linearGradient>' +
    '<linearGradient id="sg-sak" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0%" stop-color="#f7a8c6"/><stop offset="54%" stop-color="#fad0dc"/><stop offset="100%" stop-color="#fce4d6" stop-opacity="0.78"/></linearGradient>' +
    '<linearGradient id="sg-aqa" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8be2eb"/><stop offset="52%" stop-color="#9be0cb"/><stop offset="100%" stop-color="#c6ebd8" stop-opacity="0.64"/></linearGradient>' +
    '<linearGradient id="sg-lav" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c5b8f2"/><stop offset="56%" stop-color="#d7ccf7"/><stop offset="100%" stop-color="#e8e3f9" stop-opacity="0.68"/></linearGradient>' +
    '<linearGradient id="sg-roof" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#857eb8" stop-opacity="0.88"/><stop offset="56%" stop-color="#a29fd6" stop-opacity="0.78"/><stop offset="100%" stop-color="#82b8df" stop-opacity="0.66"/></linearGradient>' +
    '<linearGradient id="sg-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a6c1eb" stop-opacity="0.82"/><stop offset="52%" stop-color="#a9dae0" stop-opacity="0.76"/><stop offset="100%" stop-color="#b8d5ec" stop-opacity="0.68"/></linearGradient>' +
    '<linearGradient id="sg-sun" x1="0.3" y1="1" x2="0.6" y2="0"><stop offset="0%" stop-color="#fffdf8"/><stop offset="54%" stop-color="#fde08c"/><stop offset="100%" stop-color="#f7b75e"/></linearGradient>' +
    '<linearGradient id="sg-rd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="76%" stop-color="#f7f3ec"/><stop offset="100%" stop-color="#eae4da"/></linearGradient>' +
    '<linearGradient id="sg-sw" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f2e9dc"/><stop offset="68%" stop-color="#e5dac9"/><stop offset="100%" stop-color="#d4c7b4"/></linearGradient>' +
    '<linearGradient id="sg-door" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#475175"/><stop offset="58%" stop-color="#69759e"/><stop offset="100%" stop-color="#f4d9b5"/></linearGradient>' +
    '<linearGradient id="sg-arch-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8da2d4" stop-opacity="0.46"/><stop offset="48%" stop-color="#d5dfef" stop-opacity="0.78"/><stop offset="100%" stop-color="#fdfbf8" stop-opacity="0.96"/></linearGradient>' +
    '<linearGradient id="sg-cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.92"/><stop offset="72%" stop-color="#fdfbf8" stop-opacity="0.62"/><stop offset="100%" stop-color="#f9f6f1" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="sg-lawn-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c8efd6"/><stop offset="52%" stop-color="#a2deb9"/><stop offset="100%" stop-color="#87cca4"/></linearGradient>' +
    '<linearGradient id="sg-lawn-near" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#aee4c2"/><stop offset="48%" stop-color="#8bd3a9"/><stop offset="100%" stop-color="#74bd96"/></linearGradient>' +
    '<linearGradient id="sg-can-m" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#d8f6e8"/><stop offset="52%" stop-color="#9be0c2"/><stop offset="100%" stop-color="#6fc1a2" stop-opacity="0.92"/></linearGradient>' +
    '<linearGradient id="sg-can-s" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#feeef4"/><stop offset="52%" stop-color="#fbc0d5"/><stop offset="100%" stop-color="#ea91b0" stop-opacity="0.92"/></linearGradient>' +
    '<linearGradient id="sg-can-g" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#fff4ce"/><stop offset="52%" stop-color="#fcd784"/><stop offset="100%" stop-color="#efa94d" stop-opacity="0.92"/></linearGradient>' +
    '<radialGradient id="sg-tg" cx="50%" cy="46%" r="54%"><stop offset="0%" stop-color="#fde49c" stop-opacity="0.65"/><stop offset="68%" stop-color="#f6be68" stop-opacity="0.26"/><stop offset="100%" stop-color="#fcecc4" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="sg-tp" cx="46%" cy="42%" r="56%"><stop offset="0%" stop-color="#fbc0d2"/><stop offset="70%" stop-color="#f097ab" stop-opacity="0.68"/><stop offset="100%" stop-color="#fad2dc" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="sg-tm" cx="48%" cy="44%" r="56%"><stop offset="0%" stop-color="#9fe0c2"/><stop offset="68%" stop-color="#76c69c" stop-opacity="0.68"/><stop offset="100%" stop-color="#c6ecd4" stop-opacity="0"/></radialGradient>' +
    // Reusable Korean stone pillar with rounded lotus-bud finial (dongjaju)
    '<g id="sc-post">' +
    '<rect x="-3.5" y="0" width="7" height="17" rx="1.4" fill="#8faee6"/>' +
    '<rect x="-5.2" y="-2.5" width="10.4" height="2.8" rx="1.2" fill="#adc6f0"/>' +
    '<path d="M-3.4 -2.5C-3.4 -6.8 3.4 -6.8 3.4 -2.5Z" fill="#cde0fa"/>' +
    "</g>" +
    // Reusable Gwangan-style twin portal suspension pylon
    '<g id="sc-pylon">' +
    '<path d="M-16 0L-8 0Q0 10 8 0L16 0L16 140L8 140L8 62C8 48 -8 48 -8 62L-8 140L-16 140Z" fill="#99b6ea"/>' +
    '<path d="M-13 3L-9.5 3L-9.5 138L-13 138ZM9.5 3L13 3L13 138L9.5 138Z" fill="#fdfbf8" opacity="0.56"/>' +
    '<path d="M-8 24Q0 31 8 24L8 30Q0 37 -8 30Z" fill="#dce8fb" opacity="0.86"/>' +
    "</g>" +
    // Reusable scalloped pastel cloud puff
    '<path id="sc-cl" d="M-76 26C-76 8 -54 -4 -30 2C-16 -14 18 -14 34 2C56 -4 80 8 84 26C92 36 74 44 46 44L-46 44C-72 44 -82 36 -76 26Z" fill="url(#sg-cloud)"/>' +
    // Dreamy organic pastel Korean trees (soft asymmetric airbrush foliage clouds & gently curved trunks)
    '<g id="sc-tree-m">' +
    '<circle cx="0" cy="-29" r="22" fill="url(#sg-tm)" opacity="0.55"/>' +
    '<ellipse cx="0" cy="0.3" rx="8.5" ry="1.9" fill="#6b8f82" opacity="0.18"/>' +
    '<path d="M-1.8 0Q-0.5 -10 -1.1 -20L0.9 -20Q1.1 -10 1.8 0Z" fill="#b49179" opacity="0.88"/>' +
    '<path d="M-0.4 -13Q-6 -17 -9.5 -22.5M0.5 -15Q5.8 -19 9 -23.5" fill="none" stroke="#b49179" stroke-width="1.3" stroke-linecap="round" opacity="0.82"/>' +
    '<path d="M-16.5 -21.5C-20.5 -27.5 -16 -36.5 -7 -37.5C-3 -45 8 -45 13 -37C21 -35 22.5 -24 15.5 -18C9 -13 -11.5 -14 -16.5 -21.5Z" fill="url(#sg-can-m)"/>' +
    '<path d="M-11 -28C-14 -34 -8 -41.5 0 -41.5C7.5 -41.5 11.5 -35 9 -29C5 -24 -7 -23 -11 -28Z" fill="#e5faf0" opacity="0.52"/>' +
    "</g>" +
    '<g id="sc-tree-s">' +
    '<circle cx="1" cy="-28" r="24" fill="url(#sg-tp)" opacity="0.56"/>' +
    '<ellipse cx="0" cy="0.3" rx="9" ry="1.9" fill="#8b7c8a" opacity="0.16"/>' +
    '<path d="M-1.5 0Q1.5 -9 -0.8 -19L1.1 -19Q2.8 -9 1.9 0Z" fill="#ae8a74" opacity="0.88"/>' +
    '<path d="M-0.2 -12.5Q-6.8 -16.5 -11 -21.5M0.8 -14.5Q7 -18 11.5 -22.5" fill="none" stroke="#ae8a74" stroke-width="1.3" stroke-linecap="round" opacity="0.82"/>' +
    '<path d="M-20 -20.5C-23 -27 -17 -35 -9 -35C-5 -43 9 -43 15 -35.5C23 -34.5 25 -24.5 18 -18.5C11 -13.5 -13 -14 -20 -20.5Z" fill="url(#sg-can-s)"/>' +
    '<path d="M-14 -26C-16 -32 -9 -39 -1 -38.5C7 -39 14 -33 12 -26C7 -21.5 -9 -21.5 -14 -26Z" fill="#fff2f7" opacity="0.54"/>' +
    '<ellipse cx="22" cy="-14" rx="2.1" ry="1.1" transform="rotate(-24 22 -14)" fill="#fbc8db" opacity="0.72"/>' +
    '<ellipse cx="-21" cy="-12" rx="1.8" ry="0.95" transform="rotate(18 -21 -12)" fill="#fbc8db" opacity="0.65"/>' +
    "</g>" +
    '<g id="sc-tree-g">' +
    '<circle cx="0" cy="-30" r="23" fill="url(#sg-tg)" opacity="0.64"/>' +
    '<ellipse cx="0" cy="0.3" rx="8.5" ry="1.9" fill="#8b846d" opacity="0.16"/>' +
    '<path d="M-1.6 0Q-1.2 -10 -0.4 -20.5L1.3 -20.5Q1.0 -10 1.7 0Z" fill="#b08b72" opacity="0.88"/>' +
    '<path d="M-0.2 -14Q-5.5 -18.5 -8.5 -24M0.6 -15.5Q5.5 -19.5 8.5 -25" fill="none" stroke="#b08b72" stroke-width="1.3" stroke-linecap="round" opacity="0.82"/>' +
    '<path d="M-14.5 -20C-19.5 -26 -16 -36.5 -8 -39.5C-4 -47.5 6.5 -47.5 10.5 -39.5C18.5 -36.5 20.5 -25.5 14.5 -18.5C8 -13.5 -8.5 -14 -14.5 -20Z" fill="url(#sg-can-g)"/>' +
    '<path d="M-9 -29.5C-11 -36.5 -5 -43.5 2 -43.5C8 -42.5 12 -35.5 9 -28.5C5 -23.5 -5 -24.5 -9 -29.5Z" fill="#fff8de" opacity="0.56"/>' +
    "</g>" +
    // Soft dreamy organic bush mound
    '<g id="sc-shrub">' +
    '<path d="M-24 0C-23 -9 -14 -15 -4 -13C3 -20 15 -18 20 -10C25 -8 26 -3 24 0Z" fill="url(#sg-can-m)" opacity="0.76"/>' +
    "</g>" +
    "</defs>" +
    // Distant rising golden sun with periwinkle crescent cap (asymmetric left-of-center)
    '<g>' +
    '<circle cx="-158" cy="84" r="44" fill="url(#sg-sun)" opacity="0.92"/>' +
    '<path d="M-196 64A44 44 0 0 1 -116 74Q-156 84 -196 64Z" fill="#9ca7ea" opacity="0.62"/>' +
    // Asymmetric rolling pastel Korean mountain ridges across the wide horizon
    '<path d="M-560 148C-452 78 -336 86 -208 124C-96 76 18 82 146 118C272 86 382 62 528 106C656 76 768 92 880 124L880 260L-560 260Z" fill="url(#sg-sak)" opacity="0.58"/>' +
    '<path d="M-560 162C-424 114 -290 100 -142 138C-4 106 132 114 282 132C424 94 590 108 732 138C794 128 842 138 880 154L880 270L-560 270Z" fill="url(#sg-aqa)" opacity="0.52"/>' +
    "</g>" +
    // Asymmetric modern Korean hillside neighborhoods, mini buildings & distant N Seoul Tower behind Deck 1
    '<g opacity="0.82">' +
    // Upper-left modern Korean hillside houses & mini buildings (Seongsu / Hannam style)
    '<g transform="translate(-468 62)">' +
    '<rect x="0" y="28" width="44" height="66" rx="4" fill="#dce7f8"/>' +
    '<rect x="8" y="38" width="10" height="10" rx="1.5" fill="#fffaf2"/><rect x="24" y="38" width="10" height="10" rx="1.5" fill="#fffaf2"/>' +
    '<rect x="8" y="54" width="10" height="10" rx="1.5" fill="#fffaf2"/><rect x="24" y="54" width="10" height="10" rx="1.5" fill="#fffaf2"/>' +
    '<rect x="6" y="22" width="18" height="6" rx="1.5" fill="#b7cbed"/>' +
    "</g>" +
    '<g transform="translate(-414 48)">' +
    '<rect x="0" y="18" width="52" height="88" rx="4" fill="#f7dce4"/>' +
    '<rect x="6" y="28" width="40" height="4.5" rx="2" fill="#fffaf2" opacity="0.9"/>' +
    '<rect x="6" y="42" width="40" height="4.5" rx="2" fill="#fffaf2" opacity="0.9"/>' +
    '<rect x="6" y="56" width="40" height="4.5" rx="2" fill="#fffaf2" opacity="0.9"/>' +
    '<rect x="6" y="70" width="40" height="4.5" rx="2" fill="#fffaf2" opacity="0.9"/>' +
    '<rect x="28" y="10" width="18" height="8" rx="2" fill="#e5b9c8"/>' +
    "</g>" +
    '<g transform="translate(-352 84)">' +
    '<polygon points="0,24 22,6 44,24" fill="#9fb6e6"/>' +
    '<rect x="3" y="24" width="38" height="54" rx="2" fill="#fdf6ec"/>' +
    '<rect x="9" y="29" width="9" height="9" rx="1.2" fill="#fce4bc"/><rect x="26" y="29" width="9" height="9" rx="1.2" fill="#fce4bc"/>' +
    '<path d="M15 62L15 44C15 40 29 40 29 44L29 62Z" fill="url(#sg-door)" stroke="#c7a98c" stroke-width="1"/>' +
    "</g>" +
    // Mid-left modern Korean café townhouse tucked between sun & left pylon (door at x=-88)
    '<g transform="translate(-108 76)">' +
    '<rect x="0" y="16" width="40" height="56" rx="3" fill="#d8efe5"/>' +
    '<rect x="6" y="22" width="11" height="9" rx="1.2" fill="#fffaf2"/><rect x="23" y="22" width="11" height="9" rx="1.2" fill="#fffaf2"/>' +
    '<path d="M13 56L13 38C13 34 27 34 27 38L27 56Z" fill="url(#sg-door)" stroke="#88bfa9" stroke-width="1"/>' +
    '<rect x="0" y="13" width="40" height="4" rx="1.5" fill="#99d2bc"/>' +
    "</g>" +
    // Upper-right asymmetric Korean apartment mini-towers, modern gable house & N Seoul Tower
    '<g transform="translate(430 68)">' +
    '<rect x="0" y="18" width="42" height="66" rx="4" fill="#e4ddf7"/>' +
    '<rect x="6" y="26" width="30" height="4" rx="1.5" fill="#fffaf2" opacity="0.88"/>' +
    '<rect x="6" y="36" width="30" height="4" rx="1.5" fill="#fffaf2" opacity="0.88"/>' +
    '<path d="M14 66L14 48C14 44 28 44 28 48L28 66Z" fill="url(#sg-door)" stroke="#b3a7de" stroke-width="1"/>' +
    "</g>" +
    // Subtle N Seoul Tower silhouette perched organically on the right mountain crest
    '<g transform="translate(514 22)" fill="#9aa8d8" opacity="0.72">' +
    '<rect x="-1.5" y="0" width="3" height="22" rx="1"/>' +
    '<rect x="-9" y="21" width="18" height="10" rx="3" fill="#b4bfeb"/>' +
    '<rect x="-5" y="31" width="10" height="4" rx="1.5"/>' +
    '<rect x="-3" y="35" width="6" height="52"/>' +
    "</g>" +
    '<g transform="translate(556 78)">' +
    '<polygon points="-2,20 20,2 42,20" fill="#e7a8be"/>' +
    '<rect x="2" y="20" width="36" height="60" rx="2" fill="#fff8f0"/>' +
    '<rect x="7" y="26" width="9" height="9" rx="1.2" fill="#fce4bc"/><rect x="24" y="26" width="9" height="9" rx="1.2" fill="#fce4bc"/>' +
    '<path d="M13 62L13 43C13 39 27 39 27 43L27 62Z" fill="url(#sg-door)" stroke="#d9a8b8" stroke-width="1"/>' +
    "</g>" +
    '<g transform="translate(614 42)">' +
    '<rect x="0" y="12" width="52" height="104" rx="4" fill="#f7e2c8"/>' +
    '<rect x="8" y="24" width="14" height="10" rx="1.5" fill="#fffaf2"/><rect x="30" y="24" width="14" height="10" rx="1.5" fill="#fffaf2"/>' +
    '<rect x="8" y="40" width="14" height="10" rx="1.5" fill="#fffaf2"/><rect x="30" y="40" width="14" height="10" rx="1.5" fill="#fffaf2"/>' +
    '<rect x="8" y="56" width="14" height="10" rx="1.5" fill="#fffaf2"/><rect x="30" y="56" width="14" height="10" rx="1.5" fill="#fffaf2"/>' +
    '<path d="M18 102L18 81C18 76 34 76 34 81L34 102Z" fill="url(#sg-door)" stroke="#d8b58b" stroke-width="1"/>' +
    '<rect x="12" y="4" width="22" height="8" rx="2" fill="#ecc498"/>' +
    "</g>" +
    '<g transform="translate(678 66)">' +
    '<rect x="0" y="12" width="44" height="82" rx="4" fill="#dce7f8"/>' +
    '<rect x="6" y="22" width="32" height="4.5" rx="2" fill="#fffaf2" opacity="0.9"/>' +
    '<rect x="6" y="36" width="32" height="4.5" rx="2" fill="#fffaf2" opacity="0.9"/>' +
    '<rect x="6" y="50" width="32" height="4.5" rx="2" fill="#fffaf2" opacity="0.9"/>' +
    '<rect x="6" y="64" width="32" height="4.5" rx="2" fill="#fffaf2" opacity="0.9"/>' +
    "</g>" +
    '<g transform="translate(734 86)">' +
    '<rect x="0" y="10" width="38" height="62" rx="3" fill="#d9efe6"/>' +
    '<rect x="7" y="19" width="10" height="10" rx="1.5" fill="#fffaf2"/><rect x="21" y="19" width="10" height="10" rx="1.5" fill="#fffaf2"/>' +
    '<rect x="7" y="35" width="10" height="10" rx="1.5" fill="#fffaf2"/><rect x="21" y="35" width="10" height="10" rx="1.5" fill="#fffaf2"/>' +
    "</g>" +
    "</g>" +
    // Organic asymmetric misty horizon sakura & sage-mint tree clusters
    '<g opacity="0.74">' +
    '<circle cx="-486" cy="118" r="48" fill="url(#sg-tp)"/>' +
    '<circle cx="-286" cy="108" r="44" fill="url(#sg-tm)"/>' +
    '<circle cx="-42" cy="104" r="42" fill="url(#sg-tp)"/>' +
    '<circle cx="484" cy="102" r="48" fill="url(#sg-tm)"/>' +
    '<circle cx="602" cy="112" r="40" fill="url(#sg-tp)"/>' +
    '<circle cx="788" cy="116" r="52" fill="url(#sg-tm)"/>' +
    "</g>" +
    // UPPER TIER: Asymmetric Modern Gwangan-style Suspension Bridge cables & twin pylons
    '<g>' +
    // Sweeping catenary suspension cables & delicate vertical suspender wires along Deck 1 (shifted organically left-of-center)
    '<path d="M-560 144Q-396 112 -240 34" fill="none" stroke="#99b6ea" stroke-width="2.2" opacity="0.82"/>' +
    '<path d="M-224 34Q76 178 376 34" fill="none" stroke="#99b6ea" stroke-width="2.4" opacity="0.82"/>' +
    '<path d="M392 34Q636 112 880 146" fill="none" stroke="#99b6ea" stroke-width="2.2" opacity="0.82"/>' +
    '<g stroke="#bfd4f6" stroke-width="1.05" opacity="0.62">' +
    '<line x1="-400" y1="104" x2="-400" y2="142"/><line x1="-340" y1="84" x2="-340" y2="138"/>' +
    '<line x1="-282" y1="60" x2="-282" y2="134"/><line x1="-174" y1="58" x2="-174" y2="128"/>' +
    '<line x1="-116" y1="80" x2="-116" y2="125"/><line x1="-58" y1="96" x2="-58" y2="122"/>' +
    '<line x1="0" y1="106" x2="0" y2="121"/><line x1="58" y1="110" x2="58" y2="120"/>' +
    '<line x1="116" y1="110" x2="116" y2="120"/><line x1="174" y1="106" x2="174" y2="120"/>' +
    '<line x1="232" y1="96" x2="232" y2="121"/><line x1="290" y1="80" x2="290" y2="123"/>' +
    '<line x1="342" y1="58" x2="342" y2="125"/><line x1="450" y1="62" x2="450" y2="130"/>' +
    '<line x1="520" y1="84" x2="520" y2="134"/><line x1="590" y1="102" x2="590" y2="138"/>' +
    "</g>" +
    // Twin Gwangan-style portal pylons framing the bridge asymmetrically
    '<use href="#sc-pylon" transform="translate(-232 26)"/>' +
    '<use href="#sc-pylon" transform="translate(384 26)"/>' +
    // MIDDLE LAYER (between Deck 1 & Deck 2): Mixed Korean old-and-new streetscape (Hanok, Palace Gate, Modern Korean Houses & Mini Buildings)
    // Soft pastel rolling hills & tucked gap clouds behind Deck 2 buildings (leaving every doorway unobstructed!)
    '<path d="M-560 174C-410 142 -260 152 -96 170C54 146 218 140 374 168C536 140 698 152 880 172L880 350L-560 350Z" fill="url(#sg-sak)" opacity="0.54"/>' +
    '<path d="M-560 198C-380 170 -200 184 -10 164C160 148 352 178 552 162C692 152 796 168 880 186L880 360L-560 360Z" fill="url(#sg-aqa)" opacity="0.56"/>' +
    '<use href="#sc-cl" transform="translate(-396 208) scale(0.95)"/>' +
    '<use href="#sc-cl" transform="translate(-68 206) scale(0.92)"/>' +
    '<use href="#sc-cl" transform="translate(166 204) scale(0.88)"/>' +
    '<use href="#sc-cl" transform="translate(384 202) scale(0.9)"/>' +
    '<use href="#sc-cl" transform="translate(584 204) scale(0.92)"/>' +
    // Far-left modern Korean terracotta/cream 2-story house with open doorway at x=-460
    '<g transform="translate(-498 172)">' +
    '<polygon points="-2,28 38,4 78,28" fill="#e59d8d"/>' +
    '<rect x="4" y="28" width="68" height="72" rx="2.5" fill="#fff7ee" opacity="0.96"/>' +
    '<rect x="13" y="36" width="15" height="13" rx="1.5" fill="#fce4bc" stroke="#d9a074" stroke-width="1"/>' +
    '<rect x="48" y="36" width="15" height="13" rx="1.5" fill="#fce4bc" stroke="#d9a074" stroke-width="1"/>' +
    '<rect x="29" y="54" width="18" height="26" rx="2" fill="url(#sg-door)" stroke="#c78b73" stroke-width="1.1"/>' +
    "</g>" +
    // Left Traditional Hanok House with open sliding wooden doorway at x=-291
    '<g transform="translate(-366 166)">' +
    '<rect x="18" y="34" width="114" height="68" rx="3" fill="#fdf8f1" opacity="0.96"/>' +
    '<rect x="30" y="34" width="6" height="68" fill="#d9a074" opacity="0.78"/>' +
    '<rect x="61" y="34" width="5" height="68" fill="#d9a074" opacity="0.78"/>' +
    '<rect x="84" y="34" width="5" height="68" fill="#d9a074" opacity="0.78"/>' +
    '<rect x="114" y="34" width="6" height="68" fill="#d9a074" opacity="0.78"/>' +
    '<rect x="39" y="47" width="19" height="24" rx="1.5" fill="#fce8c8" stroke="#d9a074" stroke-width="1.1"/>' +
    '<rect x="92" y="47" width="19" height="24" rx="1.5" fill="#fce8c8" stroke="#d9a074" stroke-width="1.1"/>' +
    '<rect x="66" y="57" width="18" height="29" rx="1.5" fill="url(#sg-door)" stroke="#b67d54" stroke-width="1.1"/>' +
    '<path d="M-4 36C28 32 54 14 75 -2C96 14 124 32 154 36C146 46 132 48 116 46L34 46C18 48 4 46 -4 36Z" fill="url(#sg-roof)"/>' +
    "</g>" +
    // Slender modern Korean studio/café mini-building tucked right next to the Hanok (Ikseon-dong style, open arched door at x=-153)
    '<g transform="translate(-182 156)">' +
    '<rect x="0" y="16" width="58" height="94" rx="4" fill="#d9efe6" opacity="0.96"/>' +
    '<rect x="0" y="12" width="58" height="6" rx="2" fill="#95d1ba"/>' +
    '<rect x="8" y="25" width="18" height="13" rx="1.5" fill="#fffaf2"/><rect x="32" y="25" width="18" height="13" rx="1.5" fill="#fffaf2"/>' +
    '<rect x="8" y="44" width="42" height="14" rx="2" fill="#fce8c8" opacity="0.92"/>' +
    '<path d="M20 94L20 71C20 65 38 65 38 71L38 94Z" fill="url(#sg-door)" stroke="#7cbba3" stroke-width="1.1"/>' +
    "</g>" +
    // Off-center Sunlit Korean Palace Gatehouse (Gwanghwamun-inspired triple arch, open main portal at x=62)
    '<g transform="translate(-18 148)">' +
    '<rect x="8" y="44" width="144" height="64" rx="4" fill="url(#sg-apr)" opacity="0.92"/>' +
    '<path d="M26 108L26 72C26 58 54 58 54 72L54 108Z" fill="url(#sg-door)" opacity="0.72"/>' +
    '<path d="M65 108L65 65C65 49 95 49 95 65L95 108Z" fill="url(#sg-door)" stroke="#d99a5e" stroke-width="1.2"/>' +
    '<path d="M106 108L106 72C106 58 134 58 134 72L134 108Z" fill="url(#sg-door)" opacity="0.72"/>' +
    '<rect x="30" y="24" width="100" height="22" fill="#fdf6ec" opacity="0.94"/>' +
    '<path d="M10 44C44 40 66 26 80 14C94 26 116 40 150 44C144 50 132 52 118 50L42 50C28 52 16 50 10 44Z" fill="url(#sg-roof)"/>' +
    '<path d="M22 24C48 20 66 10 80 0C94 10 112 20 138 24C132 30 122 31 110 30L50 30C38 31 28 30 22 24Z" fill="url(#sg-roof)"/>' +
    "</g>" +
    // Modern Korean Yeonnam/Seongsu cluster right of the gate (open doors at x=230 and x=308)
    '<g transform="translate(198 146)">' +
    '<rect x="0" y="18" width="64" height="94" rx="4" fill="#e6e0f8" opacity="0.96"/>' +
    '<rect x="8" y="10" width="28" height="8" rx="2" fill="#bfb5eb"/>' +
    '<rect x="8" y="27" width="48" height="5" rx="2" fill="#fffaf2"/>' +
    '<rect x="8" y="39" width="20" height="14" rx="1.5" fill="#fce8c8"/><rect x="36" y="39" width="20" height="14" rx="1.5" fill="#fffaf2"/>' +
    '<path d="M23 94L23 68C23 63 41 63 41 68L41 94Z" fill="url(#sg-door)" stroke="#a79cd8" stroke-width="1.1"/>' +
    "</g>" +
    '<g transform="translate(274 162)">' +
    '<polygon points="-2,24 34,2 70,24" fill="#9fb9ea"/>' +
    '<rect x="4" y="24" width="60" height="68" rx="2.5" fill="#fff8f0" opacity="0.96"/>' +
    '<rect x="11" y="32" width="16" height="13" rx="1.5" fill="#fce4bc" stroke="#d9a074" stroke-width="1"/>' +
    '<rect x="41" y="32" width="16" height="13" rx="1.5" fill="#d7eaf7"/>' +
    '<rect x="25" y="49" width="18" height="27" rx="2" fill="url(#sg-door)" stroke="#9fb9ea" stroke-width="1.1"/>' +
    "</g>" +
    // Traditional Jeongja / Hanok nestled farther right (open center doorway at x=500)
    '<g transform="translate(428 154)">' +
    '<rect x="20" y="34" width="104" height="66" rx="3" fill="#fdf8f1" opacity="0.96"/>' +
    '<rect x="31" y="34" width="5" height="66" fill="#d9a074" opacity="0.78"/>' +
    '<rect x="58" y="34" width="5" height="66" fill="#d9a074" opacity="0.78"/>' +
    '<rect x="81" y="34" width="5" height="66" fill="#d9a074" opacity="0.78"/>' +
    '<rect x="108" y="34" width="5" height="66" fill="#d9a074" opacity="0.78"/>' +
    '<rect x="39" y="45" width="16" height="22" rx="1.5" fill="#fce8c8" stroke="#d9a074" stroke-width="1.1"/>' +
    '<rect x="89" y="45" width="16" height="22" rx="1.5" fill="#fce8c8" stroke="#d9a074" stroke-width="1.1"/>' +
    '<rect x="63" y="51" width="18" height="29" rx="1.5" fill="url(#sg-door)" stroke="#b67d54" stroke-width="1.1"/>' +
    '<path d="M-2 36C26 32 52 14 72 -2C92 14 118 32 146 36C138 45 126 47 110 46L34 46C18 47 6 45 -2 36Z" fill="url(#sg-roof)"/>' +
    "</g>" +
    // Far-right modern pastel Korean villa & stepped mini-building (open door at x=639)
    '<g transform="translate(612 152)">' +
    '<rect x="0" y="20" width="54" height="84" rx="4" fill="#f7dce5" opacity="0.96"/>' +
    '<rect x="7" y="29" width="40" height="5" rx="2" fill="#fffaf2"/>' +
    '<rect x="7" y="41" width="17" height="12" rx="1.5" fill="#fffaf2"/><rect x="30" y="41" width="17" height="12" rx="1.5" fill="#fce8c8"/>' +
    '<path d="M18 84L18 61C18 56 36 56 36 61L36 84Z" fill="url(#sg-door)" stroke="#d9a5b7" stroke-width="1.1"/>' +
    "</g>" +
    '<g transform="translate(682 168)">' +
    '<polygon points="-2,22 28,4 58,22" fill="#95c8df"/>' +
    '<rect x="4" y="22" width="48" height="66" rx="2.5" fill="#fff8f0" opacity="0.96"/>' +
    '<rect x="11" y="30" width="14" height="12" rx="1.5" fill="#fce4bc"/><rect x="31" y="30" width="14" height="12" rx="1.5" fill="#fce4bc"/>' +
    '<rect x="20" y="46" width="16" height="26" rx="2" fill="url(#sg-door)" stroke="#88b8cf" stroke-width="1"/>' +
    "</g>" +
    // DECK 2 MASONRY: Panoramic Korean Hongyegyo Rainbow Stone Arch Bridge spanning full width
    '<path d="M-560 238C-80 268 400 204 880 236L880 356L-560 356Z" fill="url(#sg-stone)"/>' +
    // Organically varied Hongyegyo rainbow stone arch passageways along Deck 3 (walkable tunnels!)
    '<g>' +
    '<path d="M-488 356L-488 298A40 40 0 0 1 -408 298L-408 356Z" fill="#7795d8" opacity="0.3"/>' +
    '<path d="M-480 356L-480 298A32 32 0 0 1 -416 298L-416 356Z" fill="url(#sg-arch-in)"/>' +
    '<path d="M-312 356L-312 298A48 48 0 0 1 -216 298L-216 356Z" fill="#7795d8" opacity="0.3"/>' +
    '<path d="M-302 356L-302 298A38 38 0 0 1 -226 298L-226 356Z" fill="url(#sg-arch-in)"/>' +
    '<path d="M-96 356L-96 294A40 40 0 0 1 -16 294L-16 356Z" fill="#7795d8" opacity="0.3"/>' +
    '<path d="M-88 356L-88 294A32 32 0 0 1 -24 294L-24 356Z" fill="url(#sg-arch-in)"/>' +
    '<path d="M62 356L62 284A52 52 0 0 1 166 284L166 356Z" fill="#7795d8" opacity="0.3"/>' +
    '<path d="M72 356L72 284A42 42 0 0 1 156 284L156 356Z" fill="url(#sg-arch-in)"/>' +
    '<path d="M294 356L294 282A42 42 0 0 1 378 282L378 356Z" fill="#7795d8" opacity="0.3"/>' +
    '<path d="M302 356L302 282A34 34 0 0 1 370 282L370 356Z" fill="url(#sg-arch-in)"/>' +
    '<path d="M472 356L472 280A48 48 0 0 1 568 280L568 356Z" fill="#7795d8" opacity="0.3"/>' +
    '<path d="M482 356L482 280A38 38 0 0 1 558 280L558 356Z" fill="url(#sg-arch-in)"/>' +
    '<path d="M674 356L674 292A40 40 0 0 1 754 292L754 356Z" fill="#7795d8" opacity="0.3"/>' +
    '<path d="M682 356L682 292A32 32 0 0 1 746 292L746 356Z" fill="url(#sg-arch-in)"/>' +
    "</g>" +
    // Lotus-bud stone balustrade pillars placed cleanly in the open stretches between Deck 2 doorways
    '<g opacity="0.72">' +
    '<use href="#sc-post" transform="translate(-404 229)"/><use href="#sc-post" transform="translate(-206 234)"/>' +
    '<use href="#sc-post" transform="translate(-62 232)"/><use href="#sc-post" transform="translate(166 222)"/>' +
    '<use href="#sc-post" transform="translate(388 213)"/><use href="#sc-post" transform="translate(584 216)"/>' +
    '<use href="#sc-post" transform="translate(762 222)"/>' +
    "</g>" +
    // LOWER MINIMALIST PARK (meets Deck 3 sidewalk directly with zero gap): Calm rolling pastel meadows & dreamy organic trees
    '<path d="M-560 342C-80 310 400 360 880 326L880 600L-560 600Z" fill="url(#sg-lawn-far)"/>' +
    '<path d="M-560 398C-280 378 -40 404 220 388C480 374 680 398 880 388L880 600L-560 600Z" fill="url(#sg-lawn-near)"/>' +
    // Sparse, soft bush domes staggered naturally across upper and lower meadow slopes
    '<g opacity="0.88">' +
    '<use href="#sc-shrub" transform="translate(-310 388) scale(0.95)"/>' +
    '<use href="#sc-shrub" transform="translate(-142 420) scale(1.12)"/>' +
    '<use href="#sc-shrub" transform="translate(132 392) scale(0.92)"/>' +
    '<use href="#sc-shrub" transform="translate(318 422) scale(1.15)"/>' +
    '<use href="#sc-shrub" transform="translate(646 394) scale(0.96)"/>' +
    "</g>" +
    // Storybook pastel Korean street & park trees (mint, sakura & golden ginkgo)
    '<g opacity="0.94">' +
    // Deck 1 roadside trees (behind upper walkway)
    '<use href="#sc-tree-s" transform="translate(-449 146) scale(0.74)"/>' +
    '<use href="#sc-tree-m" transform="translate(-220 130) scale(0.8)"/>' +
    '<use href="#sc-tree-g" transform="translate(28 122) scale(0.74)"/>' +
    '<use href="#sc-tree-s" transform="translate(278 121) scale(0.78)"/>' +
    '<use href="#sc-tree-m" transform="translate(395 124) scale(0.74)"/>' +
    '<use href="#sc-tree-g" transform="translate(740 145) scale(0.78)"/>' +
    // Deck 2 roadside trees (between Hanok & modern storefronts)
    '<use href="#sc-tree-m" transform="translate(-387 244) scale(0.84)"/>' +
    '<use href="#sc-tree-s" transform="translate(-214 245) scale(0.82)"/>' +
    '<use href="#sc-tree-g" transform="translate(-42 242) scale(0.86)"/>' +
    '<use href="#sc-tree-s" transform="translate(146 236) scale(0.86)"/>' +
    '<use href="#sc-tree-m" transform="translate(390 228) scale(0.82)"/>' +
    '<use href="#sc-tree-g" transform="translate(563 226) scale(0.84)"/>' +
    '<use href="#sc-tree-s" transform="translate(779 230) scale(0.82)"/>' +
    // Lower park trees — naturally staggered in depth (upper meadow & lower foreground grass)
    '<use href="#sc-tree-s" transform="translate(-348 386) scale(0.84)"/>' +
    '<use href="#sc-tree-m" transform="translate(-194 420) scale(1.04)"/>' +
    '<use href="#sc-tree-g" transform="translate(-42 394) scale(0.9)"/>' +
    '<use href="#sc-tree-g" transform="translate(88 386) scale(0.82)"/>' +
    '<use href="#sc-tree-m" transform="translate(236 422) scale(1.06)"/>' +
    '<use href="#sc-tree-s" transform="translate(384 394) scale(0.9)"/>' +
    '<use href="#sc-tree-g" transform="translate(498 420) scale(1.02)"/>' +
    '<use href="#sc-tree-m" transform="translate(604 390) scale(0.84)"/>' +
    "</g>" +
    "</g>" +
    // 3 continuous elevated Korean promenade roads + raised warm-stone front sidewalks for sitting figures
    // Deck 1 street + raised sidewalk apron (+16 to +23)
    '<path d="M-560 156C-100 108 420 106 880 158L880 174C420 122 -100 124 -560 172Z" fill="url(#sg-rd)" stroke="#ded7cd" stroke-width="1"/>' +
    '<path d="M-560 164C-100 116 420 114 880 166" fill="none" stroke="#d8d1c7" stroke-width="0.9" stroke-dasharray="3 6" opacity="0.78"/>' +
    '<path d="M-560 172C-100 124 420 122 880 174L880 181C420 129 -100 131 -560 179Z" fill="url(#sg-sw)" stroke="#cfc5b6" stroke-width="0.9"/>' +
    '<path d="M-560 175.5C-100 127.5 420 125.5 880 177.5" fill="none" stroke="#c8beb0" stroke-width="0.9" stroke-dasharray="1 14" opacity="0.62"/>' +
    '<path d="M-560 179C-100 131 420 129 880 181" fill="none" stroke="#bfb4a4" stroke-width="1.6" opacity="0.86"/>' +
    // Deck 2 street + raised sidewalk apron (+18 to +26)
    '<path d="M-560 236C-80 266 400 202 880 234L880 252C400 220 -80 284 -560 254Z" fill="url(#sg-rd)" stroke="#ded7cd" stroke-width="1"/>' +
    '<path d="M-560 245C-80 275 400 211 880 243" fill="none" stroke="#d8d1c7" stroke-width="0.95" stroke-dasharray="3 6" opacity="0.78"/>' +
    '<path d="M-560 254C-80 284 400 220 880 252L880 260C400 228 -80 292 -560 262Z" fill="url(#sg-sw)" stroke="#cfc5b6" stroke-width="0.95"/>' +
    '<path d="M-560 258C-80 288 400 224 880 256" fill="none" stroke="#c8beb0" stroke-width="0.95" stroke-dasharray="1.2 15" opacity="0.62"/>' +
    '<path d="M-560 262C-80 292 400 228 880 260" fill="none" stroke="#bfb4a4" stroke-width="1.7" opacity="0.88"/>' +
    // Deck 3 street + raised sidewalk apron (+20 to +29)
    '<path d="M-560 326C-80 294 400 344 880 310L880 330C400 364 -80 314 -560 346Z" fill="url(#sg-rd)" stroke="#ded7cd" stroke-width="1"/>' +
    '<path d="M-560 336C-80 304 400 354 880 320" fill="none" stroke="#d8d1c7" stroke-width="1" stroke-dasharray="3 6" opacity="0.78"/>' +
    '<path d="M-560 346C-80 314 400 364 880 330L880 339C400 373 -80 323 -560 355Z" fill="url(#sg-sw)" stroke="#cfc5b6" stroke-width="1"/>' +
    '<path d="M-560 350.5C-80 318.5 400 368.5 880 334.5" fill="none" stroke="#c8beb0" stroke-width="1" stroke-dasharray="1.3 16" opacity="0.62"/>' +
    '<path d="M-560 355C-80 323 400 373 880 339" fill="none" stroke="#bfb4a4" stroke-width="1.8" opacity="0.88"/>' +
    "</svg>";

  function renderScene(kind) {
    if (!sceneBg) return;
    if (kind !== "walkways") {
      sceneBg.classList.remove("show");
      return;
    }
    if (!sceneBg.dataset.loaded) {
      sceneBg.innerHTML = WALKWAYS_SVG;
      sceneBg.dataset.loaded = "1";
    }
    sceneBg.classList.add("show");
  }

  function renderIllust(kind) {
    if (!kind || !ILLUSTS[kind]) {
      illustBox.classList.remove("show");
      return;
    }
    if (illustBox.dataset.kind !== kind) {
      illustBox.dataset.kind = kind;
      illustBox.innerHTML = ILLUSTS[kind];
    }
    illustBox.classList.add("show");
  }

  const WORLD_HERO_PLANE_HTML =
    '<div class="hero-plane-wrap" aria-hidden="true">' +
    '<svg class="hero-plane-svg" viewBox="0 0 360 96">' +
    "<defs>" +
    '<linearGradient id="hp-pl-g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#f9b5b0"/>' +
    '<stop offset="52%" stop-color="#f28c68"/>' +
    '<stop offset="100%" stop-color="#d95674"/>' +
    "</linearGradient>" +
    '<linearGradient id="hp-tr-g" x1="0%" y1="100%" x2="100%" y2="0%">' +
    '<stop offset="0%" stop-color="#f49c4e" stop-opacity="0"/>' +
    '<stop offset="48%" stop-color="#eb8c3f" stop-opacity="0.52"/>' +
    '<stop offset="100%" stop-color="#e56a82" stop-opacity="0.82"/>' +
    "</linearGradient>" +
    '<mask id="hp-trail-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="96">' +
    '<path id="heroPlaneMaskPath" d="M56 72Q204 68 352 12" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="68"/>' +
    "</mask>" +
    "</defs>" +
    '<path class="hp-trail" id="heroPlaneTrail" d="M56 72Q204 68 352 12" fill="none" stroke="url(#hp-tr-g)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 7" mask="url(#hp-trail-mask)"/>' +
    '<g class="hp-craft" id="heroPlaneCraft" transform="translate(162.6 63.3) rotate(-8.7)">' +
    '<g class="hp-idle" fill="url(#hp-pl-g)">' +
    '<path d="M-2 -2L-10 -15C-10.6 -16 -9.4 -17 -8.2 -16.6L6 -3.6Z" opacity="0.76"/>' +
    '<path d="M-19 -1.2C-19 -2.8 -14 -4.2 -4 -4.2L11 -3.6C16.5 -3.4 21 -1.5 21 0C21 1.5 16.5 3.4 11 3.6L-4 4.2C-14 4.2 -19 2.8 -19 1.2Z"/>' +
    '<path d="M-16.5 -2.2L-21.5 -10.5C-22 -11.4 -20.8 -12.2 -19.8 -11.6L-11 -3.4Z"/>' +
    '<path d="M-1 1.8L-9.5 16.2C-10.1 17.2 -8.7 18.2 -7.5 17.5L8.2 3.2Z"/>' +
    "</g>" +
    "</g>" +
    "</svg>" +
    "</div>";

  const satHeroIdx = S.findIndex((s) => s.satHero);

  S.forEach((s, i) => {
    const el = document.createElement("section");
    el.className =
      "step" +
      (s.wide ? " wide" : "") +
      (s.hero ? " hero-step" : "") +
      (s.satHero ? " sat-hero-step" : "") +
      (satHeroIdx >= 0 && i > satHeroIdx ? " post-sat-step" : "") +
      (s.scene === "walkways" ? " walkways-step" : "") +
      (s.side === "left" ? " side-l" : s.side === "right" ? " side-r" : "") +
      (s.univ ? " univ-step" : "") +
      (s.globe ? " globe-step" : "");
    el.dataset.i = i;
    const tagHtml = s.tag ? `<span class="scope-tag">${s.tag}</span>` : "";
    const headHtml = s.h ? `<h2>${s.h}</h2>` : "";
    const planeHtml = s.worldHero ? WORLD_HERO_PLANE_HTML : "";
    el.innerHTML = `<div class="box">${tagHtml}${headHtml}<p>${s.t}</p>${planeHtml}</div>`;
    steps.appendChild(el);
  });

  const heroPlaneCraft = document.getElementById("heroPlaneCraft");
  const heroPlaneTrail = document.getElementById("heroPlaneTrail");
  const heroPlaneMaskPath = document.getElementById("heroPlaneMaskPath");

  let sel = null;

  function dim() {
    dots.forEach((d) => d.classList.toggle("dim", Boolean(sel) && d.dataset.k !== sel));
    [...legend.querySelectorAll("button[data-k]")].forEach((btn) => {
      const active = btn.dataset.k === sel;
      btn.classList.toggle("sel", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  const PRESET = {
    2: [[30, 190], [290, 190]],
    3: [[30, 120], [290, 120], [160, 300]],
    4: [[30, 105], [290, 105], [30, 285], [290, 285]],
    5: [[22, 100], [298, 100], [22, 285], [298, 285], [160, 195]]
  };

  const SQ = Math.sqrt;

  const SMOOTH_DOT_CENTERS = {
    Seoul: [106, 66],
    Gyeonggi: [152, 92],
    Incheon: [78, 86]
  };

  function sunflower(cx, cy, n, c, kx = 1, ky = 1) {
    const out = [];
    for (let j = 0; j < n; j++) {
      const r = c * SQ(j + 0.5);
      const a = j * 2.39996;
      out.push([cx + r * kx * Math.cos(a), cy + r * ky * Math.sin(a), 0.54]);
    }
    return out;
  }

  const WALKWAY_DECKS = [
    {
      n: 32,
      scale: 0.72,
      lift: 3.5,
      laneMin: -2.0,
      laneMax: 4.2,
      sitDrop: 19.1,
      enterLift: 9.8,
      pts: [[-560, 156], [-100, 108], [420, 106], [880, 158]],
      doors: [0.1597, 0.3278, 0.7021, 0.7889, 0.8333]
    },
    {
      n: 34,
      scale: 0.8,
      lift: 3.0,
      laneMin: -2.2,
      laneMax: 4.8,
      sitDrop: 21.7,
      enterLift: 10.6,
      pts: [[-560, 236], [-80, 266], [400, 202], [880, 234]],
      doors: [0.0694, 0.1868, 0.2826, 0.4319, 0.5486, 0.6028, 0.7361, 0.8326, 0.8819]
    },
    {
      n: 34,
      scale: 0.88,
      lift: 2.5,
      laneMin: -2.5,
      laneMax: 5.2,
      sitDrop: 24.4,
      enterLift: 11.4,
      pts: [[-560, 326], [-80, 294], [400, 344], [880, 310]],
      doors: [0.0778, 0.2056, 0.35, 0.4681, 0.6222, 0.75, 0.8847]
    }
  ];

  function evalWalkwayCubic(pts, t) {
    const m = 1 - t;
    return [
      m * m * m * pts[0][0] + 3 * m * m * t * pts[1][0] + 3 * m * t * t * pts[2][0] + t * t * t * pts[3][0],
      m * m * m * pts[0][1] + 3 * m * m * t * pts[1][1] + 3 * m * t * t * pts[2][1] + t * t * t * pts[3][1]
    ];
  }

  let cachedWalkwayBounds = null;
  function getWalkwayBounds(force) {
    if (!force && cachedWalkwayBounds) return cachedWalkwayBounds;
    const sRect = stage.getBoundingClientRect();
    const pxPerUnit = Math.max(0.5, sRect.width / 440);
    const safeHalf = Math.min(680, Math.max(195, (window.innerWidth * 0.46) / pxPerUnit));
    const tMargin = Math.max(0.03, (720 - safeHalf) / 1440);
    cachedWalkwayBounds = { tMargin, tSpan: 1 - 2 * tMargin };
    return cachedWalkwayBounds;
  }

  let walkwayLifeActive = false;
  let walkwayVisible = true;
  let walkwayLifeRaf = 0;
  let walkwayLastTs = 0;

  function clearWalkwayActs(d) {
    d.classList.remove(
      "act-sit",
      "act-phone",
      "act-talk",
      "act-talk-l",
      "act-talk-r",
      "act-run",
      "prop-hat-cap",
      "prop-hat-brim",
      "prop-case",
      "prop-cane",
      "prop-dog",
      "face-l",
      "door-anim"
    );
    d.style.removeProperty("z-index");
    d.style.removeProperty("opacity");
    d.style.removeProperty("pointer-events");
    if (d._wl && typeof d._wl.deck === "number") {
      d.style.setProperty("--s", WALKWAY_DECKS[d._wl.deck].scale);
    }
    if (d._wl && d._wl.partner) {
      const other = d._wl.partner;
      d._wl.partner = null;
      if (other._wl && other._wl.partner === d) {
        other._wl.partner = null;
        if (other._wl.state === "talk") {
          other._wl.state = "walk";
          other._wl.until = performance.now() + 2500 + Math.random() * 4500;
          other.classList.remove("act-talk", "act-talk-l", "act-talk-r");
        }
      }
    }
  }

  function stopWalkwayLife() {
    walkwayLifeActive = false;
    if (walkwayLifeRaf) {
      cancelAnimationFrame(walkwayLifeRaf);
      walkwayLifeRaf = 0;
    }
    dots.forEach((d) => {
      clearWalkwayActs(d);
      d._wl = null;
    });
  }

  function pickWalkPace(onPhone, p) {
    if (p && p.runner) return 0.044 + Math.random() * 0.014; // steady morning jogger
    if (p && p.cane) return 0.0075 + Math.random() * 0.0055; // unhurried cane stroll
    if (p && p.dog) return 0.022 + Math.random() * 0.015; // brisk dog walk
    if (p && p.case) return 0.016 + Math.random() * 0.012; // traveler rolling suitcase
    if (onPhone) return 0.0085 + Math.random() * 0.008;
    const r = Math.random();
    if (r < 0.34) return 0.0095 + Math.random() * 0.0085; // slow leisurely stroller
    if (r < 0.76) return 0.02 + Math.random() * 0.014; // everyday pace
    return 0.039 + Math.random() * 0.019; // brisk walker
  }

  function pickVisibleDoor(deck, visMin, visMax, nearT) {
    const vis = deck.doors.filter((dt) => dt >= visMin && dt <= visMax);
    const list = vis.length ? vis : deck.doors;
    if (typeof nearT === "number") {
      const nearby = list.filter((dt) => Math.abs(dt - nearT) <= 0.14);
      if (nearby.length) return nearby[Math.floor(Math.random() * nearby.length)];
    }
    return list[Math.floor(Math.random() * list.length)];
  }

  function syncWalkwayPose(d, p) {
    const isWalking = p.state === "walk" || p.state === "toDoor" || p.state === "enter" || p.state === "exit";
    const isSitting = p.state === "sit";
    const isTalking = p.state === "talk";
    const inDoor = p.state === "enter" || p.state === "exit" || p.state === "inside";
    const isRunning = Boolean(p.runner) && p.state === "walk";
    const onPhone = Boolean(p.phone) && !inDoor && !p.dog && !p.cane && !p.runner;
    const hasDirProp = Boolean(p.dog || p.case || p.cane || p.hat === "cap");
    const faceLeft = !isTalking && (onPhone || hasDirProp || isRunning) && p.dir < 0;

    d.classList.toggle("walk", isWalking);
    d.classList.toggle("act-run", isRunning);
    d.classList.toggle("act-sit", isSitting);
    d.classList.toggle("act-phone", onPhone);
    d.classList.toggle("prop-hat-cap", p.hat === "cap");
    d.classList.toggle("prop-hat-brim", p.hat === "brim");
    d.classList.toggle("prop-case", Boolean(p.case) && !isSitting);
    d.classList.toggle("prop-cane", Boolean(p.cane) && !isSitting);
    d.classList.toggle("prop-dog", Boolean(p.dog) && !inDoor);
    d.classList.toggle("face-l", faceLeft);
    d.classList.toggle("act-talk", isTalking);
    d.classList.toggle("act-talk-r", isTalking && p.talkSide === "r");
    d.classList.toggle("act-talk-l", isTalking && p.talkSide === "l");
    d.classList.toggle("door-anim", inDoor);

    if (isWalking) {
      const effSpeed = p.state === "enter" || p.state === "exit" ? 0.016 : p.speed;
      const stride = isRunning
        ? Math.max(0.32, Math.min(0.38, 0.44 - effSpeed * 1.9)).toFixed(2)
        : Math.max(0.26, Math.min(0.84, 0.88 - effSpeed * 11.2)).toFixed(2);
      const lean =
        p.state === "enter" || p.state === "exit"
          ? "0"
          : isRunning
            ? (p.dir * 6.5).toFixed(1)
            : (p.dir * Math.min(7.5, 1.6 + effSpeed * 92)).toFixed(1);
      d.style.setProperty("--step", `${stride}s`);
      d.style.setProperty("--lean", `${lean}deg`);
    } else {
      d.style.setProperty("--lean", "0deg");
    }
  }

  function pairTalkers(a, b, now) {
    const pa = a._wl;
    const pb = b._wl;
    if (!pa || !pb) return;
    const mid = (pa.t + pb.t) * 0.5;
    const gap = 0.0085;
    const aIsLeft = pa.t <= pb.t;
    const leftDot = aIsLeft ? a : b;
    const rightDot = aIsLeft ? b : a;
    const pl = leftDot._wl;
    const pr = rightDot._wl;
    const dur = 4800 + Math.random() * 5200;

    pl.state = "talk";
    pr.state = "talk";
    pl.phone = false;
    pr.phone = false;
    pl.partner = rightDot;
    pr.partner = leftDot;
    pl.talkSide = "r";
    pr.talkSide = "l";
    pl.targetT = mid - gap;
    pr.targetT = mid + gap;
    pl.until = now + dur;
    pr.until = now + dur;
    syncWalkwayPose(leftDot, pl);
    syncWalkwayPose(rightDot, pr);
  }

  function releaseTalker(d, now) {
    const p = d._wl;
    if (!p) return;
    const other = p.partner;
    p.partner = null;
    p.state = "walk";
    p.dir = p.talkSide === "r" ? -1 : 1;
    if (Math.random() < 0.35) p.dir = -p.dir;
    p.phone = !p.dog && !p.cane && !p.runner && Math.random() < 0.14;
    p.speed = pickWalkPace(p.phone, p);
    p.until = now + 4000 + Math.random() * 6500;
    syncWalkwayPose(d, p);
    if (other && other._wl && other._wl.partner === d) {
      releaseTalker(other, now);
    }
  }

  function startWalkwayLife() {
    if (reducedMotion.matches) return;
    stopWalkwayLife();
    walkwayLifeActive = true;
    const now = performance.now();
    const { tMargin } = getWalkwayBounds(true);
    const visMin = tMargin + 0.04;
    const visMax = 1 - tMargin - 0.04;

    // Initialize every person on their assigned walkway deck & parametric position
    const byDeck = [[], [], []];
    dots.forEach((d) => {
      clearIdle(d);
      const deckIdx = typeof d._wDeck === "number" ? d._wDeck : 1;
      const deck = WALKWAY_DECKS[deckIdx];
      const t = typeof d._wT === "number" ? d._wT : 0.5;
      const dir = Math.random() < 0.5 ? -1 : 1;
      const phone = Math.random() < 0.14;
      const laneY = deck.laneMin + Math.random() * (deck.laneMax - deck.laneMin);
      const p = {
        deck: deckIdx,
        t,
        targetT: null,
        doorT: null,
        doorProg: 0,
        dir,
        speed: pickWalkPace(phone),
        laneY,
        offY: -deck.lift,
        state: "walk",
        phone,
        hat: null,
        case: false,
        cane: false,
        dog: false,
        runner: false,
        partner: null,
        talkSide: "r",
        until: now + 3200 + Math.random() * 6800,
        delayUntil: now + Math.random() * 900
      };
      d._wl = p;
      byDeck[deckIdx].push(d);
    });

    // Seed immediate natural life: talking pairs, sitters, phones, door-goers, plus runners, dog walkers, suitcases, canes & hats
    const used = new Set();
    byDeck.forEach((list, deckIdx) => {
      const deck = WALKWAY_DECKS[deckIdx];
      const visible = list
        .filter((d) => d._wl.t >= visMin && d._wl.t <= visMax)
        .sort((a, b) => a._wl.t - b._wl.t);

      // Assign distinct everyday character props & runners on each deck (guaranteed visible)
      const propPool = [...visible];
      for (let k = propPool.length - 1; k > 0; k--) {
        const r = Math.floor(Math.random() * (k + 1));
        const tmp = propPool[k];
        propPool[k] = propPool[r];
        propPool[r] = tmp;
      }
      let pCursor = 0;
      const takeProp = (count, fn) => {
        for (let n = 0; n < count && pCursor < propPool.length; n++, pCursor++) {
          const d = propPool[pCursor];
          fn(d, d._wl);
          if (d._wl.hat === "cap") ensureWalkwayProp(d, "hat-cap");
          if (d._wl.hat === "brim") ensureWalkwayProp(d, "hat-brim");
          if (d._wl.case) ensureWalkwayProp(d, "case-prop");
          if (d._wl.cane) ensureWalkwayProp(d, "cane-prop");
          if (d._wl.dog) ensureWalkwayProp(d, "dog-prop");
          d._wl.speed = pickWalkPace(d._wl.phone, d._wl);
          d._wl.delayUntil = now + Math.random() * 350;
          syncWalkwayPose(d, d._wl);
        }
      };
      // 3 runners per deck (some wearing sporty baseball caps)
      takeProp(3, (d, p) => {
        p.runner = true;
        p.phone = false;
        p.hat = Math.random() < 0.5 ? "cap" : null;
        p.until = now + 9000 + Math.random() * 9000;
        used.add(d);
      });
      // 2-3 dog walkers per deck
      takeProp(deckIdx === 1 ? 3 : 2, (d, p) => {
        p.dog = true;
        p.phone = false;
        p.hat = Math.random() < 0.35 ? "cap" : null;
        p.until = now + 8000 + Math.random() * 8000;
        used.add(d);
      });
      // 2-3 travelers pulling rolling suitcases per deck
      takeProp(deckIdx === 2 ? 3 : 2, (d, p) => {
        p.case = true;
        p.phone = false;
        p.hat = Math.random() < 0.35 ? "brim" : null;
        p.until = now + 5500 + Math.random() * 6500;
        used.add(d);
      });
      // 2-3 walkers with wooden walking canes per deck
      takeProp(deckIdx === 0 ? 2 : 3, (d, p) => {
        p.cane = true;
        p.phone = false;
        p.hat = Math.random() < 0.55 ? "brim" : null;
        p.until = now + 7000 + Math.random() * 7000;
        used.add(d);
      });
      // Extra casual hats (caps & brimmed sun hats) scattered on other people on this deck
      takeProp(4, (d, p) => {
        p.hat = Math.random() < 0.52 ? "cap" : "brim";
      });

      // 2-3 talking pairs per deck
      const pairCount = Math.min(3, Math.floor(visible.length / 8));
      const candidateIndices = [];
      for (let idx = 1; idx < visible.length - 2; idx += 3) candidateIndices.push(idx);
      for (let k = candidateIndices.length - 1; k > 0; k--) {
        const r = Math.floor(Math.random() * (k + 1));
        const tmp = candidateIndices[k];
        candidateIndices[k] = candidateIndices[r];
        candidateIndices[r] = tmp;
      }
      let madePairs = 0;
      for (const idx of candidateIndices) {
        if (madePairs >= pairCount) break;
        const a = visible[idx];
        const b = visible[idx + 1];
        if (!a || !b || used.has(a) || used.has(b)) continue;
        used.add(a);
        used.add(b);
        pairTalkers(a, b, now);
        a._wl.delayUntil = now;
        b._wl.delayUntil = now;
        madePairs++;
      }

      // Shuffle remaining visible people on this deck
      const freeVis = visible.filter((d) => !used.has(d));
      for (let k = freeVis.length - 1; k > 0; k--) {
        const r = Math.floor(Math.random() * (k + 1));
        const tmp = freeVis[k];
        freeVis[k] = freeVis[r];
        freeVis[r] = tmp;
      }

      // 3-4 people sitting on the front border of the white road per deck
      const sitCount = Math.min(4, Math.floor(freeVis.length * 0.19));
      for (let sIdx = 0; sIdx < sitCount; sIdx++) {
        const d = freeVis[sIdx];
        used.add(d);
        d._wl.state = "sit";
        d._wl.phone = Math.random() < 0.32;
        d._wl.until = now + 7000 + Math.random() * 9000;
        d._wl.delayUntil = now + Math.random() * 500;
        syncWalkwayPose(d, d._wl);
      }

      // 2-3 people paused looking at their phone per deck
      const phoneCount = Math.min(3, Math.max(2, Math.floor(freeVis.length * 0.14)));
      for (let pIdx = sitCount; pIdx < sitCount + phoneCount && pIdx < freeVis.length; pIdx++) {
        const d = freeVis[pIdx];
        used.add(d);
        d._wl.state = "phone";
        d._wl.phone = true;
        d._wl.until = now + 4200 + Math.random() * 5800;
        d._wl.delayUntil = now;
        syncWalkwayPose(d, d._wl);
      }

      // 2 people per deck immediately heading into a nearby building doorway / archway
      const doorStart = sitCount + phoneCount;
      for (let eIdx = doorStart; eIdx < doorStart + 2 && eIdx < freeVis.length; eIdx++) {
        const d = freeVis[eIdx];
        used.add(d);
        const doorT = pickVisibleDoor(deck, visMin, visMax, d._wl.t);
        d._wl.state = "toDoor";
        d._wl.doorT = doorT;
        d._wl.phone = false;
        d._wl.dir = doorT >= d._wl.t ? 1 : -1;
        d._wl.speed = 0.02 + Math.random() * 0.015;
        d._wl.delayUntil = now + 150 + Math.random() * 800;
        d._wl.until = now + 14000;
        syncWalkwayPose(d, d._wl);
      }
    });

    walkwayLastTs = now;
    walkwayLifeRaf = requestAnimationFrame(tickWalkwayLife);
  }

  function tickWalkwayLife(now) {
    if (!walkwayLifeActive || !walkwayVisible || document.hidden) {
      walkwayLifeRaf = 0;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - walkwayLastTs) / 1000));
    walkwayLastTs = now;

    const { tMargin } = getWalkwayBounds();
    const tMin = Math.max(0.01, tMargin - 0.032);
    const tMax = Math.min(0.99, 1 - tMargin + 0.032);
    const visMin = tMargin + 0.035;
    const visMax = 1 - tMargin - 0.035;

    let talkCount = 0;
    let sitCount = 0;
    let phoneStandCount = 0;
    let doorBusyCount = 0;
    for (let j = 0; j < dots.length; j++) {
      const p = dots[j]._wl;
      if (!p) continue;
      if (p.state === "talk") talkCount++;
      else if (p.state === "sit") sitCount++;
      else if (p.state === "phone") phoneStandCount++;
      else if (p.state === "toDoor" || p.state === "enter" || p.state === "inside" || p.state === "exit") {
        doorBusyCount++;
      }
    }

    for (let j = 0; j < dots.length; j++) {
      const d = dots[j];
      const p = d._wl;
      if (!p || d._dragging || d._moving) continue;

      const deck = WALKWAY_DECKS[p.deck];

      // Wait out tiny initial stagger before starting to walk
      if (now < p.delayUntil) {
        continue;
      }

      // Inside a building: remain hidden until ready to step back out onto the road
      if (p.state === "inside") {
        if (now >= p.until) {
          // 65% exit from the same doorway, 35% emerge from another visible doorway on the same deck
          if (Math.random() < 0.35 || p.doorT === null) {
            p.doorT = pickVisibleDoor(deck, visMin, visMax);
          }
          p.t = p.doorT;
          p.state = "exit";
          p.doorProg = 0;
          p.offY = -deck.enterLift;
          p.dir = Math.random() < 0.5 ? -1 : 1;
          d.style.pointerEvents = "";
          syncWalkwayPose(d, p);
        }
        continue;
      }

      // Stepping into a doorway and disappearing smoothly into the building
      if (p.state === "enter") {
        p.doorProg = Math.min(1, p.doorProg + dt / 0.68);
        const e = p.doorProg * p.doorProg * (3 - 2 * p.doorProg);
        p.offY = (-deck.lift + p.laneY) * (1 - e) + -deck.enterLift * e;
        const sc = deck.scale * (1 - 0.28 * e);
        d.style.setProperty("--s", sc.toFixed(3));
        d.style.opacity = String(Math.max(0, 1 - e).toFixed(3));
        const [wx, wy] = evalWalkwayCubic(deck.pts, p.t);
        const px = ((wx + 60) / 440) * 100;
        const py = ((wy + p.offY) / 379) * 100;
        d._x = px;
        d._y = py;
        d._tx = px;
        d._ty = py;
        placeDot(d);
        d.style.zIndex = String(1 + p.deck);
        if (p.doorProg >= 1) {
          p.state = "inside";
          p.until = now + 3800 + Math.random() * 6200;
          d.style.opacity = "0";
          d.style.pointerEvents = "none";
          syncWalkwayPose(d, p);
        }
        continue;
      }

      // Emerging back out of a building doorway onto the road
      if (p.state === "exit") {
        p.doorProg = Math.min(1, p.doorProg + dt / 0.68);
        const e = p.doorProg * p.doorProg * (3 - 2 * p.doorProg);
        p.offY = -deck.enterLift * (1 - e) + (-deck.lift + p.laneY) * e;
        const sc = deck.scale * (0.72 + 0.28 * e);
        d.style.setProperty("--s", sc.toFixed(3));
        d.style.opacity = String(e.toFixed(3));
        const [wx, wy] = evalWalkwayCubic(deck.pts, p.t);
        const px = ((wx + 60) / 440) * 100;
        const py = ((wy + p.offY) / 379) * 100;
        d._x = px;
        d._y = py;
        d._tx = px;
        d._ty = py;
        placeDot(d);
        d.style.zIndex = String(2 + p.deck);
        if (p.doorProg >= 1) {
          p.state = "walk";
          p.phone = !p.dog && !p.cane && !p.runner && Math.random() < 0.14;
          p.speed = pickWalkPace(p.phone, p);
          p.until = now + 4200 + Math.random() * 6200;
          d.style.removeProperty("opacity");
          d.style.setProperty("--s", deck.scale);
          syncWalkwayPose(d, p);
        }
        continue;
      }

      // Walking purposefully toward a building doorway to step inside
      if (p.state === "toDoor") {
        const diff = p.doorT - p.t;
        const step = p.speed * dt;
        if (Math.abs(diff) <= step + 0.002) {
          p.t = p.doorT;
          p.state = "enter";
          p.doorProg = 0;
          syncWalkwayPose(d, p);
        } else {
          p.dir = diff >= 0 ? 1 : -1;
          p.t += p.dir * step;
          if (!d.classList.contains("walk")) syncWalkwayPose(d, p);
        }
        const targetOffY = -deck.lift + deck.laneMin;
        p.offY += (targetOffY - p.offY) * Math.min(1, dt * 6);
        const [wx, wy] = evalWalkwayCubic(deck.pts, p.t);
        const px = ((wx + 60) / 440) * 100;
        const py = ((wy + p.offY) / 379) * 100;
        d._x = px;
        d._y = py;
        d._tx = px;
        d._ty = py;
        d._wT = p.t;
        placeDot(d);
        d.style.zIndex = String(2 + p.deck);
        continue;
      }

      // Handle state transitions when timer expires
      if (now >= p.until) {
        if (p.state === "talk") {
          releaseTalker(d, now);
          talkCount = Math.max(0, talkCount - 2);
        } else if (p.state === "sit") {
          p.state = "walk";
          p.dir = Math.random() < 0.5 ? -1 : 1;
          p.phone = !p.dog && !p.cane && !p.runner && Math.random() < 0.16;
          p.speed = pickWalkPace(p.phone, p);
          p.until = now + 4500 + Math.random() * 6500;
          sitCount = Math.max(0, sitCount - 1);
          syncWalkwayPose(d, p);
        } else if (p.state === "phone") {
          p.state = "walk";
          p.dir = Math.random() < 0.5 ? -1 : 1;
          p.phone = !p.dog && !p.cane && !p.runner && Math.random() < 0.35; // sometimes keep looking at phone while starting to stroll
          p.speed = pickWalkPace(p.phone, p);
          p.until = now + 3800 + Math.random() * 5800;
          phoneStandCount = Math.max(0, phoneStandCount - 1);
          syncWalkwayPose(d, p);
        } else {
          // Currently walking: choose a natural street action
          const inView = p.t >= visMin && p.t <= visMax;
          const roll = Math.random();
          let switched = false;

          if (inView && !p.runner && !p.dog && !p.case && roll < 0.22 && talkCount < 16) {
            // Find a nearby walker on the same deck to stop and chat with
            let best = null;
            let bestDist = 0.036;
            for (let k = 0; k < dots.length; k++) {
              const other = dots[k];
              const op = other._wl;
              if (
                other === d ||
                !op ||
                other._dragging ||
                other._moving ||
                op.deck !== p.deck ||
                op.state !== "walk" ||
                op.phone ||
                op.runner ||
                op.dog ||
                op.case
              ) {
                continue;
              }
              const dist = Math.abs(op.t - p.t);
              if (dist > 0.008 && dist < bestDist) {
                bestDist = dist;
                best = other;
              }
            }
            if (best) {
              pairTalkers(d, best, now);
              talkCount += 2;
              switched = true;
            }
          }

          if (!switched && inView && !p.dog && !p.runner && roll >= 0.22 && roll < 0.4 && doorBusyCount < 14) {
            // Walk up to a nearby building doorway / stone arch and step inside
            const doorT = pickVisibleDoor(deck, visMin, visMax, p.t);
            p.state = "toDoor";
            p.doorT = doorT;
            p.phone = false;
            p.dir = doorT >= p.t ? 1 : -1;
            p.speed = p.cane ? 0.011 : 0.019 + Math.random() * 0.016;
            p.until = now + 15000;
            doorBusyCount++;
            syncWalkwayPose(d, p);
            switched = true;
          } else if (!switched && inView && !p.dog && !p.case && !p.runner && roll >= 0.4 && roll < 0.56 && sitCount < 13) {
            p.state = "sit";
            p.phone = !p.cane && Math.random() < 0.32;
            p.until = now + 7500 + Math.random() * 8500;
            sitCount++;
            syncWalkwayPose(d, p);
            switched = true;
          } else if (!switched && inView && !p.dog && !p.cane && !p.runner && roll >= 0.56 && roll < 0.7 && phoneStandCount < 10) {
            p.state = "phone";
            p.phone = true;
            p.until = now + 3600 + Math.random() * 5200;
            phoneStandCount++;
            syncWalkwayPose(d, p);
            switched = true;
          }

          if (!switched) {
            // Vary walking speed, toggle phone while strolling, or casually reverse direction
            if (Math.random() < (p.runner ? 0.1 : 0.18)) p.dir = -p.dir;
            p.phone = !p.dog && !p.cane && !p.runner && Math.random() < 0.16;
            p.speed = pickWalkPace(p.phone, p);
            p.until = now + (p.runner ? 6500 : 3200) + Math.random() * 5600;
            syncWalkwayPose(d, p);
          }
        }
      }

      // Advance horizontal position along the curved walkway
      if (p.state === "walk") {
        if (!d.classList.contains("walk")) syncWalkwayPose(d, p);
        p.t += p.dir * p.speed * dt;
        if (p.t > tMax) {
          if (Math.random() < 0.72) {
            p.t = tMin;
          } else {
            p.t = tMax;
            p.dir = -1;
            syncWalkwayPose(d, p);
          }
        } else if (p.t < tMin) {
          if (Math.random() < 0.72) {
            p.t = tMax;
          } else {
            p.t = tMin;
            p.dir = 1;
            syncWalkwayPose(d, p);
          }
        }
      } else if (p.state === "talk" && p.targetT !== null) {
        const diff = p.targetT - p.t;
        if (Math.abs(diff) > 0.0004) {
          p.t += diff * Math.min(1, dt * 6);
        } else {
          p.t = p.targetT;
          p.targetT = null;
        }
      }

      // Smoothly ease vertical offset between walking lane on the white road and sitting on its front border
      const targetOffY = p.state === "sit" ? deck.sitDrop : -deck.lift + p.laneY;
      const dyOff = targetOffY - p.offY;
      if (Math.abs(dyOff) > 0.05) {
        p.offY += dyOff * Math.min(1, dt * 6.5);
      } else {
        p.offY = targetOffY;
      }

      const [wx, wy] = evalWalkwayCubic(deck.pts, p.t);
      const px = ((wx + 60) / 440) * 100;
      const py = ((wy + p.offY) / 379) * 100;
      if (Math.abs(px - d._x) > 0.008 || Math.abs(py - d._y) > 0.008) {
        d._x = px;
        d._y = py;
        d._tx = px;
        d._ty = py;
        d._wT = p.t;
        placeDot(d);
      }
      // Order front-to-back naturally: sitters on the curb in front of front-lane walkers in front of back-lane walkers
      const nextZ = p.state === "sit" ? String(8 + p.deck) : String(2 + p.deck + (p.laneY > 1 ? 2 : 0));
      if (d._lastZ !== nextZ) {
        d._lastZ = nextZ;
        d.style.zIndex = nextZ;
      }
    }

    walkwayLifeRaf = requestAnimationFrame(tickWalkwayLife);
  }

  function layout(s) {
    const P = [];
    const Lb = [];

    if (s.map === "dots" || s.map === "women") {
      const ns = Object.keys(PR);
      const tot = ns.reduce((a, n) => a + PR[n][1], 0);
      const raw = ns.map((n) => (PR[n][1] / tot) * 100);
      const cnt = raw.map(Math.floor);
      raw
        .map((v, i) => [v - Math.floor(v), i])
        .sort((a, b) => b[0] - a[0])
        .slice(0, 100 - cnt.reduce((a, b) => a + b, 0))
        .forEach(([, i]) => cnt[i]++);

      const isWomenMap = s.map === "women";
      ns.forEach((n, i) => {
        const c = cnt[i];
        if (!c) return;
        const center = SMOOTH_DOT_CENTERS[n] || [MC[n][0] + SMOOTH_OX, MC[n][1]];
        const pts = sunflower(center[0], center[1], c, 5.2, 0.9, 1.4);
        if (isWomenMap) {
          const nWomen = Math.round(c * (PR[n][2] / PR[n][1]));
          pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
          pts.forEach((q, k) => {
            P.push([q[0], q[1], 0.54, n, k < nWomen ? "v" : "c"]);
          });
        } else {
          pts.forEach((q) => {
            P.push([q[0], q[1], 0.54, n, dotsRegionKey(n)]);
          });
        }
      });
      return { P, Lb };
    }

    if (s.scene === "walkways") {
      // Spread all 100 live students horizontally left-to-right across the 3 sweeping wide walkways
      const { tMargin, tSpan } = getWalkwayBounds();
      WALKWAY_DECKS.forEach(({ n, scale, lift, pts }, di) => {
        for (let j = 0; j < n; j++) {
          const t = tMargin + ((j + 0.5) / n) * tSpan;
          const [x, y] = evalWalkwayCubic(pts, t);
          P.push([x, y - lift, scale, "", di, t]);
        }
      });
      return { P, Lb };
    }

    if (s.ppl || s.a.length === 1) {
      for (let i = 0; i < 100; i++) {
        P.push([160 + ((i % 20) - 9.5) * 21.2, 190 + (Math.floor(i / 20) - 2) * 44, 1]);
      }
      return { P, Lb };
    }

    const g = s.a;
    const st = [];
    let acc = 0;
    g.forEach((x, i) => {
      st[i] = acc;
      acc += x[1];
    });

    const sorted = g.map((x, i) => [x, i]).sort((a, b) => b[0][1] - a[0][1]);

    // Arrange non-flag/non-illustration multi-group steps in ONE horizontal left-to-right row (largest → smallest)
    if (!s.flag && !s.illust) {
      const isTwo = sorted.length === 2;
      const isFour = sorted.length === 4;
      const isTallSide = Boolean(s.sidePie);
      const isHurdles = Boolean(s.hurdleProps);
      const maxRows = isTallSide ? 9 : isHurdles ? 5 : isTwo ? 5 : isFour ? 6 : 8;
      const stepX = isHurdles ? 17.6 : 15.6;
      const stepY = isHurdles ? 32.0 : 27.5;
      const iconScale = isHurdles ? 1.18 : 1;
      const gap = isHurdles ? 34 : s.subDescs ? 54 : isTwo ? 28 : isFour ? 20 : sorted.length >= 4 ? 15 : 42;
      const minW = isTwo ? 66 : isFour ? 58 : sorted.length >= 4 ? 62 : 76;
      const baseY = isTallSide ? 304 : isHurdles ? 262 : s.subDescs ? 280 : isTwo ? 248 : isFour ? 256 : 266;

      const meta = sorted.map(([[key, n], gi]) => {
        const cols =
          n <= 3
            ? n
            : isTwo && n <= 6
              ? Math.ceil(n / 2)
              : Math.max(1, Math.ceil(n / maxRows));
        const rows = Math.ceil(n / cols);
        const w = Math.max(minW, (cols - 1) * stepX + 15 * iconScale);
        return { key, n, gi, cols, rows, w };
      });

      const totalW = meta.reduce((sum, m) => sum + m.w, 0) + gap * (meta.length - 1);
      let cursorX = 160 - totalW / 2;

      meta.forEach((m) => {
        const cx = cursorX + m.w / 2;
        for (let j = 0; j < m.n; j++) {
          // Fill bottom-up so every group stands on the same clean horizontal baseline
          const rFromBot = Math.floor(j / m.cols);
          const c = j % m.cols;
          const rowCount = rFromBot < m.rows - 1 ? m.cols : m.n - m.cols * (m.rows - 1);
          P[st[m.gi] + j] = [
            cx + (c - (rowCount - 1) / 2) * stepX,
            baseY - rFromBot * stepY,
            iconScale
          ];
        }
        const nm = (s.lg.find((l) => l[0] === m.key) || [])[1];
        if (nm) Lb.push([cx, baseY + (isHurdles ? 29 : 24), nm, m.n, m.key]);
        cursorX += m.w + gap;
      });

      return { P, Lb };
    }

    const pr = PRESET[Math.min(g.length, 5)];
    if (s.illust && sorted.length === 2) {
      // Place left and right groups at the exact same symmetric edge gap from the center map sticker
      const midX = s.illust === "seoul" ? 171 : 164.4;
      const edgeGap = s.illust === "seoul" ? 64 : 60;
      sorted.forEach(([[key, n], gi], k) => {
        const cols = n <= 7 ? n : Math.min(n, 10, Math.max(5, Math.ceil(SQ(n * 2.5))));
        const rows = Math.ceil(n / cols);
        const halfW = ((cols - 1) / 2) * 16 + 7.5;
        const cx = k === 0 ? midX - edgeGap - halfW : midX + edgeGap + halfW;
        const cy = 190;
        for (let j = 0; j < n; j++) {
          const r = Math.floor(j / cols);
          const c = j % cols;
          const w = r < rows - 1 ? cols : n - cols * (rows - 1);
          P[st[gi] + j] = [cx + (c - (w - 1) / 2) * 16, cy + (r - (rows - 1) / 2) * 28, 1];
        }
        const nm = (s.lg.find((l) => l[0] === key) || [])[1];
        if (nm) Lb.push([cx, cy + rows * 14 + 16, nm, n]);
      });
      return { P, Lb };
    }
    sorted.forEach(([[key, n], gi], k) => {
      const [cx, cy] = pr[k];
      const cols = n <= 7 ? n : Math.min(n, 10, Math.max(5, Math.ceil(SQ(n * 2.5))));
      const rows = Math.ceil(n / cols);
      for (let j = 0; j < n; j++) {
        const r = Math.floor(j / cols);
        const c = j % cols;
        const w = r < rows - 1 ? cols : n - cols * (rows - 1);
        P[st[gi] + j] = [cx + (c - (w - 1) / 2) * 16, cy + (r - (rows - 1) / 2) * 28, 1];
      }
      const nm = (s.lg.find((l) => l[0] === key) || [])[1];
      if (nm) Lb.push([cx, cy + rows * 14 + 16, nm, n]);
    });

    return { P, Lb };
  }

  /* ========================================================================
     Interactive Top-100 Universities Lollipop Graph
     ======================================================================== */
  // Gradient stops match the first bar chart (#bg-v, #bg-o, #bg-u, #bg-c, #bg-l: bottom -> mid -> top)
  const UNIV_ZONES = [
    { key: "v", name: "Seoul", short: "Seoul", pals: ["#d95674", "#f08398", "#f9b5b0"], dk: "#b5405c", regs: [0] },
    { key: "o", name: "Gyeonggi & Incheon", short: "Gyeonggi · Incheon", pals: ["#6e59c4", "#9b89e3", "#dcb0e6"], dk: "#5e4aa8", regs: [1, 2] },
    { key: "u", name: "Yeongnam", short: "Busan · Daegu · Gyeongsang", pals: ["#2b8e84", "#52bfaa", "#a6e0ba"], dk: "#1f786b", regs: [3, 4, 7, 14, 15] },
    { key: "c", name: "Chungcheong", short: "Daejeon · Chungcheong", pals: ["#3c7ad4", "#68aef0", "#9cd4f8"], dk: "#2c65b5", regs: [5, 8, 10, 11] },
    { key: "l", name: "Honam · Gangwon · Jeju", short: "Honam · Gangwon · Jeju", pals: ["#e36f38", "#f49c4e", "#fcd07e"], dk: "#b85d19", regs: [6, 9, 12, 13, 16] }
  ];
  if (UI.univZones) {
    UNIV_ZONES.forEach((z, zi) => {
      if (UI.univZones[zi]) {
        z.name = UI.univZones[zi].name;
        z.short = UI.univZones[zi].short;
      }
    });
  }

  const REG_TO_ZONE = [];
  UNIV_ZONES.forEach((z, zi) => z.regs.forEach((r) => (REG_TO_ZONE[r] = zi)));

  const UNIV_TOTAL = TOT[TOT.length - 1];
  const UNIV_MAX = Math.max(...UNIV.map((u) => u[4]));
  const UNIV_SHORT = {
    "Hanyang University": "Hanyang",
    "Sungkyunkwan University": "SKKU",
    "Gachon University": "Gachon",
    "Korea University": "Korea U.",
    "Yonsei University": "Yonsei",
    "Chung-Ang University": "Chung-Ang",
    "Kyung Hee University": "Kyung Hee",
    "Seojeong University": "Seojeong",
    "Dongguk University": "Dongguk",
    "Sejong University": "Sejong",
    "Cheongju University": "Cheongju",
    "Keimyung University": "Keimyung",
    "Hankuk Univ. of Foreign Studies": "HUFS",
    "Konkuk University": "Konkuk",
    "Jeonbuk National University": "Jeonbuk Nat'l",
    "Sun Moon University": "Sun Moon",
    "Ewha Womans University": "Ewha",
    "Sogang University": "Sogang",
    "Daeshin University": "Daeshin",
    "Ajou University": "Ajou",
    "Woosong University": "Woosong",
    "Kyungsung University": "Kyungsung",
    "Soongsil University": "Soongsil",
    "Myongji University": "Myongji",
    "Kangwon National University": "Kangwon",
    "Shinhan University": "Shinhan",
    "Catholic Univ. of Korea": "Catholic U.",
    "Inha University": "Inha",
    "Yeungnam University": "Yeungnam",
    "Seoul National University": "SNU",
    "Pusan National University": "Pusan Nat'l",
    "Kyungpook National University": "KNU"
  };

  const uNodes = UNIV.map((u, idx) => {
    const regName = UNIV_REGIONS[u[2]];
    return {
      rank: idx + 1,
      eng: u[0],
      kor: u[1],
      short: I18N.uShort(u[0], u[1], UNIV_SHORT[u[0]] || u[0].replace(/ (University|College|National University|Inst\. of Technology)$/i, "")),
      reg: u[2],
      regName,
      zone: REG_TO_ZONE[u[2]],
      type: u[3],
      typeName: UNIV_TYPES[u[3]],
      tot: u[4],
      ug: u[5],
      ma: u[6],
      phd: u[7],
      lang: u[8],
      oth: u[9],
      search: `${u[0]} ${u[1]} ${regName} ${UNIV_TYPES[u[3]]}`.toLowerCase(),
      bx: 0,
      by: 0,
      hx: 0,
      hy: 0,
      r: 5,
      tbx: 0,
      tby: 0,
      thx: 0,
      thy: 0,
      tr: 5,
      vbx: 0,
      vby: 0,
      vhx: 0,
      vhy: 0,
      vr: 0
    };
  });

  // Landmark ranks for clean non-overlapping callouts across all 389 campuses in Ranked view (incl. #64 SeoulTech)
  const RANKED_CALLOUTS = new Set([1, 3, 8, 12, 25, 50, 64, 100, 130, 160, 190, 230, 270, 310, 350, 389]);
  const U_PITCH = 15;
  const U_GROUP_GAP = 34;
  const U_ZOOM_MIN = 0.28;
  const U_ZOOM_MAX = 4.5;

  const univSlider = document.getElementById("univSlider");
  const univZoomOut = document.getElementById("univZoomOut");
  const univZoomIn = document.getElementById("univZoomIn");
  const univZoomReset = document.getElementById("univZoomReset");

  let uMode = "all";
  let uZoom = 1;
  let uZoneFilter = null;
  let uQuery = "";
  let uHover = null;
  let uPinned = null;
  let uRaf = 0;
  let uW = 0;
  let uH = 0;
  let uContentW = 0;
  let uScrollX = 0;
  let uScrollTargetX = 0;
  let uScrollVel = 0;
  let uMaxScroll = 0;
  let uAxisMeta = null;
  let uGroupBands = [];
  let uBandLeaders = [];
  let uInited = false;
  let uGrainPat = null;
  const uDrag = {
    active: false,
    pointerId: null,
    startX: 0,
    startScroll: 0,
    lastX: 0,
    lastT: 0,
    vx: 0,
    moved: false,
    suppressClick: false
  };

  function clampUnivScroll(x) {
    return Math.max(0, Math.min(uMaxScroll, x));
  }

  function syncUnivScrubber() {
    if (univSlider) {
      const ratio = uMaxScroll > 0 ? Math.round((uScrollX / uMaxScroll) * 1000) : 0;
      if (document.activeElement !== univSlider) {
        univSlider.value = String(ratio);
      }
    }
  }

  function syncUnivZoomUI() {
    if (univZoomReset) univZoomReset.textContent = `${Math.round(uZoom * 100)}%`;
    if (univZoomOut) univZoomOut.disabled = uZoom <= U_ZOOM_MIN + 0.01;
    if (univZoomIn) univZoomIn.disabled = uZoom >= U_ZOOM_MAX - 0.01;
  }

  function setUnivZoom(nextZoom, anchorX) {
    const clamped = Math.max(U_ZOOM_MIN, Math.min(U_ZOOM_MAX, nextZoom));
    if (Math.abs(clamped - uZoom) < 0.004) return;
    const padL = uAxisMeta ? uAxisMeta.padL : 44;
    const padR = uAxisMeta ? uAxisMeta.padR : 22;
    const ax = typeof anchorX === "number" ? anchorX : padL + (uW - padL - padR) * 0.5;
    const oldSpan = Math.max(1, uContentW - padL - padR);
    const frac = Math.max(0, Math.min(1, (uScrollTargetX + ax - padL) / oldSpan));

    uZoom = clamped;
    uScrollVel = 0;
    layoutUniv(false);

    const newSpan = Math.max(1, uContentW - padL - padR);
    uScrollTargetX = clampUnivScroll(padL + frac * newSpan - ax);
    uScrollX = uScrollTargetX;
    syncUnivZoomUI();
    syncUnivScrubber();
    redrawUniv();
  }

  function panUnivToNode(node) {
    if (!node || !uAxisMeta) return;
    const viewCenter = uAxisMeta.padL + (uW - uAxisMeta.padL - uAxisMeta.padR) * 0.44;
    uScrollTargetX = clampUnivScroll(node.tbx - viewCenter);
    uScrollVel = 0;
    redrawUniv();
  }

  function buildUnivGrainPattern(ctx) {
    if (uGrainPat) return uGrainPat;
    const size = 96;
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const g = off.getContext("2d");
    const img = g.createImageData(size, size);
    const d = img.data;
    let seed = 97;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    // Fine monochrome paper-grain noise matching the first bar chart's #bar-grain soft-light filter
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.round(rnd() * 255);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 105;
    }
    g.putImageData(img, 0, 0);
    uGrainPat = ctx.createPattern(off, "repeat");
    return uGrainPat;
  }

  function layoutUniv(bloom = false) {
    if (!univCanvas || !univWrap.classList.contains("show")) return;
    const box = univCanvas.parentElement;
    const bw = box ? box.clientWidth : 0;
    const bh = box ? box.clientHeight : 0;
    if (bw < 40 || bh < 40) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    uW = bw;
    uH = bh;
    univCanvas.width = Math.round(uW * dpr);
    univCanvas.height = Math.round(uH * dpr);

    uAxisMeta = null;
    uGroupBands = [];
    uBandLeaders = [];

    const padL = 44;
    const padR = 22;
    const topY = 34;
    const pitch = U_PITCH * uZoom;
    const groupGap = Math.max(16, U_GROUP_GAP * Math.min(1.6, Math.max(0.65, uZoom)));
    const rScale = uZoom < 0.7 ? Math.max(0.46, uZoom / 0.7) : 1;

    if (uMode === "all") {
      // Ranked 389-campus scrollable vertical lollipop graph (#1 Hanyang -> #389)
      const baseY = uH - 34;
      const maxStem = Math.max(60, baseY - topY);
      const spanW = Math.max(uW - padL - padR, uNodes.length * pitch);
      uContentW = padL + spanW + padR;
      uAxisMeta = { padL, padR, baseY, topY, maxStem };

      uNodes.forEach((n, idx) => {
        const bx = padL + (idx + 0.5) * (spanW / uNodes.length);
        const h = Math.max(5, (n.tot / UNIV_MAX) * maxStem);
        const r = (3.0 + Math.sqrt(n.tot / UNIV_MAX) * 6.4) * rScale;
        n.tbx = bx;
        n.tby = baseY;
        n.thx = bx;
        n.thy = baseY - h;
        n.tr = r;
      });
    } else if (uMode === "region") {
      // By Region: 5 grouped scrollable pastel lollipop gardens sorted tallest-to-shortest
      const baseY = uH - 42;
      const maxStem = Math.max(60, baseY - topY);
      const groups = UNIV_ZONES.map((z, zi) => {
        const nodes = uNodes.filter((n) => n.zone === zi).sort((a, b) => b.tot - a.tot);
        return { z, zi, nodes, val: nodes.reduce((a, b) => a + b.tot, 0) };
      }).sort((a, b) => b.val - a.val);

      let cursorX = padL;
      uAxisMeta = { padL, padR, baseY, topY, maxStem };

      groups.forEach((g) => {
        const gw = Math.max(64, g.nodes.length * pitch);
        uGroupBands.push({
          x: cursorX,
          w: gw,
          baseY,
          title: `${g.z.name} (${g.nodes.length})`,
          count: g.nodes.length,
          col: g.z.dk
        });
        if (g.nodes[0]) uBandLeaders.push(g.nodes[0]);
        if (g.nodes[15]) uBandLeaders.push(g.nodes[15]);
        if (g.nodes[40]) uBandLeaders.push(g.nodes[40]);
        g.nodes.forEach((n, idx) => {
          const bx = cursorX + ((idx + 0.5) / g.nodes.length) * gw;
          const h = Math.max(5, (n.tot / UNIV_MAX) * maxStem);
          const r = (3.0 + Math.sqrt(n.tot / UNIV_MAX) * 6.2) * rScale;
          n.tbx = bx;
          n.tby = baseY;
          n.thx = bx;
          n.thy = baseY - h;
          n.tr = r;
        });
        cursorX += gw + groupGap;
      });
      uContentW = Math.max(uW, cursorX - groupGap + padR);
    } else {
      // By Type: grouped scrollable lollipop chart by institution type
      const baseY = uH - 42;
      const maxStem = Math.max(60, baseY - topY);
      const typeColors = ["#4e90e0", "#e56a82", "#8c78d6", "#3aa896"];
      const groups = UNIV_TYPES.map((name, ti) => {
        const nodes = uNodes.filter((n) => n.type === ti).sort((a, b) => b.tot - a.tot);
        return { name, ti, nodes, col: typeColors[ti] || "#5d667e" };
      }).filter((g) => g.nodes.length > 0);

      let cursorX = padL;
      uAxisMeta = { padL, padR, baseY, topY, maxStem };

      groups.forEach((g) => {
        const gw = Math.max(64, g.nodes.length * pitch);
        uGroupBands.push({
          x: cursorX,
          w: gw,
          baseY,
          title: `${g.name} (${g.nodes.length})`,
          count: g.nodes.length,
          col: g.col
        });
        if (g.nodes[0]) uBandLeaders.push(g.nodes[0]);
        if (g.nodes[20]) uBandLeaders.push(g.nodes[20]);
        if (g.nodes[60]) uBandLeaders.push(g.nodes[60]);
        g.nodes.forEach((n, idx) => {
          const bx = cursorX + ((idx + 0.5) / g.nodes.length) * gw;
          const h = Math.max(5, (n.tot / UNIV_MAX) * maxStem);
          const r = (3.0 + Math.sqrt(n.tot / UNIV_MAX) * 6.2) * rScale;
          n.tbx = bx;
          n.tby = baseY;
          n.thx = bx;
          n.thy = baseY - h;
          n.tr = r;
        });
        cursorX += gw + groupGap;
      });
      uContentW = Math.max(uW, cursorX - groupGap + padR);
    }

    uMaxScroll = Math.max(0, uContentW - uW);
    uScrollX = clampUnivScroll(uScrollX);
    uScrollTargetX = clampUnivScroll(uScrollTargetX);

    if (bloom || !uInited) {
      uScrollX = 0;
      uScrollTargetX = 0;
      uScrollVel = 0;
      uNodes.forEach((n) => {
        n.bx = n.tbx;
        n.by = n.tby;
        if (reducedMotion.matches) {
          n.hx = n.thx;
          n.hy = n.thy;
          n.r = n.tr;
        } else {
          // Bloom smoothly upward from the chart baseline
          n.hx = n.tbx;
          n.hy = n.tby;
          n.r = 0.5;
        }
        n.vbx = 0;
        n.vby = 0;
        n.vhx = 0;
        n.vhy = 0;
        n.vr = 0;
      });
      uInited = true;
    }
    syncUnivScrubber();
  }

  function renderUnivInfo(node, pinned = false) {
    if (!univInfo) return;
    if (!node) {
      univInfo.classList.remove("show");
      return;
    }
    const z = UNIV_ZONES[node.zone];
    const share = ((node.tot / UNIV_TOTAL) * 100).toFixed(2);
    const pct = (v) => ((v / Math.max(1, node.tot)) * 100).toFixed(1);
    const segs = [
      [node.ug, "var(--c)", UI.univSegs.ug],
      [node.ma, "var(--o)", UI.univSegs.ma],
      [node.phd, "var(--u)", UI.univSegs.phd],
      [node.lang, "var(--l)", UI.univSegs.lang],
      [node.oth, "var(--n-dot)", UI.univSegs.oth]
    ];
    const primaryName = I18N.isKo ? node.kor : node.eng;
    const secondaryName = I18N.isKo ? node.eng : node.kor;
    univInfo.innerHTML =
      `<span class="ui-rank">${UI.univRank(node.rank)}</span>` +
      `<div class="mi-head">` +
      `<span class="mi-title"><i style="background:${z.pals[0]}"></i>${primaryName}</span>` +
      (pinned ? `<button type="button" class="mi-close" aria-label="${UI.resetCampus}">×</button>` : "") +
      `</div>` +
      `<span class="ui-kor">${secondaryName} · ${node.regName}</span>` +
      `<p class="mi-main">${UI.studentsCount(node.tot.toLocaleString(UI.locale), share)}</p>` +
      `<div class="ui-stack">${segs
        .filter(([v]) => v > 0)
        .map(([v, col]) => `<i style="width:${pct(v)}%;background:${col}"></i>`)
        .join("")}</div>` +
      `<div class="ui-break">${segs
        .filter(([v]) => v > 0)
        .map(([v, , lab]) => `<span>${lab} <b>${v.toLocaleString(UI.locale)}</b></span>`)
        .join("")}</div>`;
    univInfo.classList.add("show");
  }

  function isUnivMatch(n) {
    const zoneOk = uZoneFilter === null || n.zone === uZoneFilter;
    const qOk = !uQuery || n.search.includes(uQuery);
    return zoneOk && qOk;
  }

  function fitText(ctx, text, maxW) {
    if (ctx.measureText(text).width <= maxW) return text;
    let lo = 1;
    let hi = text.length;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (ctx.measureText(text.slice(0, mid) + "…").width <= maxW) lo = mid;
      else hi = mid - 1;
    }
    return lo >= 2 ? text.slice(0, lo) + "…" : "";
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawLollipopAxes(ctx, meta) {
    const { padL, padR, baseY, maxStem } = meta;
    ctx.save();
    // Subtle horizontal gridlines for 0 / 3k / 6k / 9k students (fixed on screen)
    [0, 3000, 6000, 9000].forEach((val) => {
      const y = baseY - (val / UNIV_MAX) * maxStem;
      ctx.beginPath();
      ctx.moveTo(padL - 4, y);
      ctx.lineTo(uW - padR, y);
      ctx.strokeStyle = val === 0 ? "rgba(37, 44, 66, 0.22)" : "rgba(37, 44, 66, 0.08)";
      ctx.lineWidth = val === 0 ? 1.2 : 1;
      ctx.stroke();
      ctx.font = `600 10px ${UI.fontSans}`;
      ctx.fillStyle = "#5d667e";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(I18N.fmtAxisK(val), padL - 9, y);
    });

    // Clip scrolling X-axis baseline labels & group underlines to the plot viewport
    ctx.beginPath();
    ctx.rect(padL - 4, baseY - 2, uW - padL - padR + 10, uH - baseY + 4);
    ctx.clip();

    const plotL = padL;
    const plotR = uW - padR;

    if (uGroupBands.length) {
      uGroupBands.forEach((b) => {
        const bx1 = b.x - uScrollX;
        const bx2 = b.x + b.w - uScrollX;
        if (bx2 < plotL - 8 || bx1 > plotR + 8) return;
        ctx.beginPath();
        ctx.moveTo(Math.max(plotL, bx1 + 2), b.baseY + 2);
        ctx.lineTo(Math.min(plotR, bx2 - 2), b.baseY + 2);
        ctx.strokeStyle = b.col;
        ctx.globalAlpha = 0.58;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Keep each group's title centered inside its visible viewport slice
        const visL = Math.max(plotL + 4, bx1);
        const visR = Math.min(plotR - 4, bx2);
        const visW = visR - visL;
        if (visW >= 32) {
          ctx.font = `700 10.5px ${UI.fontSans}`;
          ctx.fillStyle = b.col;
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          const lab = fitText(ctx, b.title, visW);
          if (lab) ctx.fillText(lab, (visL + visR) * 0.5, b.baseY + 9);
        }
      });
    } else {
      // Adaptive scrolling rank markers based on current zoom level
      const pitch = U_PITCH * uZoom;
      const step = pitch >= 42 ? 5 : pitch >= 24 ? 10 : pitch >= 10 ? 25 : 50;
      const ticks = [1];
      for (let rk = step; rk < uNodes.length; rk += step) ticks.push(rk);
      if (ticks[ticks.length - 1] !== uNodes.length) ticks.push(uNodes.length);
      ticks.forEach((rk) => {
        const n = uNodes[rk - 1];
        if (!n) return;
        const sx = n.tbx - uScrollX;
        if (sx < plotL - 12 || sx > plotR + 12) return;
        ctx.font = '600 9.5px "DM Sans", system-ui, sans-serif';
        ctx.fillStyle = "#5d667e";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(`#${rk}`, sx, baseY + 8);
      });
    }
    ctx.restore();
  }

  function drawCalloutPill(ctx, text, x, y, borderCol, emph = false) {
    ctx.save();
    ctx.font = `${emph ? 700 : 600} ${emph ? 11 : 9.8}px ${UI.fontSans}`;
    const tw = ctx.measureText(text).width;
    const pw = tw + 12;
    const ph = emph ? 20 : 17;
    const minX = uAxisMeta ? uAxisMeta.padL + 2 : 6;
    const maxX = uW - (uAxisMeta ? uAxisMeta.padR : 6) - pw;
    const px = Math.max(minX, Math.min(maxX, x - pw / 2));
    const py = Math.max(4, y - ph);
    roundRectPath(ctx, px, py, pw, ph, ph / 2);
    ctx.fillStyle = emph ? "rgba(255, 255, 255, 0.96)" : "rgba(253, 251, 248, 0.92)";
    ctx.fill();
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = emph ? 1.4 : 1;
    ctx.stroke();
    ctx.fillStyle = "#252c42";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, px + pw / 2, py + ph / 2 + 0.5);
    ctx.restore();
    return { x: px, y: py, w: pw, h: ph };
  }

  function drawUnivFrame() {
    uRaf = 0;
    if (!univWrap.classList.contains("show")) return;
    if (uW < 40 || uH < 40) {
      layoutUniv(true);
      if (uW < 40 || uH < 40) {
        uRaf = requestAnimationFrame(drawUnivFrame);
        return;
      }
    }

    // Smooth horizontal pan glide & inertia
    let moving = false;
    if (!uDrag.active) {
      if (Math.abs(uScrollVel) > 0.25) {
        uScrollTargetX = clampUnivScroll(uScrollTargetX + uScrollVel);
        uScrollVel *= 0.9;
        moving = true;
      } else {
        uScrollVel = 0;
      }
    }
    if (reducedMotion.matches) {
      uScrollX = clampUnivScroll(uScrollTargetX);
    } else {
      const sDiff = uScrollTargetX - uScrollX;
      if (Math.abs(sDiff) > 0.25) {
        uScrollX += sDiff * (uDrag.active ? 0.55 : 0.22);
        moving = true;
      } else {
        uScrollX = uScrollTargetX;
      }
    }
    syncUnivScrubber();

    const ctx = univCanvas.getContext("2d");
    const dpr = univCanvas.width / Math.max(1, uW);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, uW, uH);

    const pat = buildUnivGrainPattern(ctx);
    const hasFilter = uZoneFilter !== null || Boolean(uQuery);

    // Draw clean horizontal gridlines and scrolling axis baseline
    if (uAxisMeta) {
      drawLollipopAxes(ctx, uAxisMeta);
    }

    // Spring-morph every lollipop smoothly toward its target position & height
    for (let i = 0; i < uNodes.length; i++) {
      const n = uNodes[i];
      if (reducedMotion.matches) {
        n.bx = n.tbx;
        n.by = n.tby;
        n.hx = n.thx;
        n.hy = n.thy;
        n.r = n.tr;
      } else {
        n.vbx = (n.vbx + (n.tbx - n.bx) * 0.16) * 0.68;
        n.vby = (n.vby + (n.tby - n.by) * 0.16) * 0.68;
        n.vhx = (n.vhx + (n.thx - n.hx) * 0.16) * 0.68;
        n.vhy = (n.vhy + (n.thy - n.hy) * 0.16) * 0.68;
        n.vr = (n.vr + (n.tr - n.r) * 0.16) * 0.68;
        n.bx += n.vbx;
        n.by += n.vby;
        n.hx += n.vhx;
        n.hy += n.vhy;
        n.r = Math.max(0.5, n.r + n.vr);
        if (
          Math.abs(n.tbx - n.bx) +
          Math.abs(n.tby - n.by) +
          Math.abs(n.thx - n.hx) +
          Math.abs(n.thy - n.hy) +
          Math.abs(n.vhy) >
          0.18
        ) {
          moving = true;
        }
      }
    }

    const plotL = uAxisMeta ? uAxisMeta.padL : 44;
    const plotR = uW - (uAxisMeta ? uAxisMeta.padR : 22);

    const drawLollipop = (n, isTop) => {
      const sx = n.bx - uScrollX;
      const shx = n.hx - uScrollX;
      if (sx < plotL - 24 || sx > plotR + 24) return;

      const match = isUnivMatch(n);
      const isHov = n === uHover;
      const isPin = n === uPinned;
      const z = UNIV_ZONES[n.zone];
      const pal = z.pals;
      const rad = n.r * (isTop ? 1.24 : 1);

      ctx.save();
      ctx.globalAlpha = hasFilter && !match && !isHov && !isPin ? 0.14 : 1;

      // 1. Flat pastel gradient lollipop stem matching the bar chart palette
      const stemGrad = ctx.createLinearGradient(sx, n.by, shx, n.hy);
      stemGrad.addColorStop(0, pal[0]);
      stemGrad.addColorStop(0.56, pal[1]);
      stemGrad.addColorStop(1, isTop ? z.dk : pal[2]);
      ctx.beginPath();
      ctx.moveTo(sx, n.by);
      ctx.lineTo(shx, n.hy);
      ctx.strokeStyle = stemGrad;
      ctx.lineWidth = isTop ? 2.4 : n.tot >= 5000 ? 1.8 : 1.35;
      ctx.lineCap = "round";
      ctx.stroke();

      // 2. Tiny flat anchor tick on the baseline
      ctx.beginPath();
      ctx.arc(sx, n.by, isTop ? 2.2 : 1.4, 0, Math.PI * 2);
      ctx.fillStyle = isTop ? z.dk : pal[0];
      ctx.fill();

      // 3. Soft halo on hovered/pinned/matched lollipops
      if (isTop || (uQuery && match)) {
        ctx.beginPath();
        ctx.arc(shx, n.hy, rad + 4.5, 0, Math.PI * 2);
        ctx.fillStyle = pal[2];
        ctx.globalAlpha *= 0.42;
        ctx.fill();
        ctx.globalAlpha = hasFilter && !match && !isHov && !isPin ? 0.14 : 1;
      }

      // 4. Flat vertical-gradient + granulated circle (matching the first chart's bars)
      ctx.save();
      ctx.beginPath();
      ctx.arc(shx, n.hy, rad, 0, Math.PI * 2);
      ctx.clip();

      const headGrad = ctx.createLinearGradient(shx, n.hy + rad, shx, n.hy - rad);
      headGrad.addColorStop(0, pal[0]);
      headGrad.addColorStop(0.56, pal[1]);
      headGrad.addColorStop(1, pal[2]);
      ctx.fillStyle = headGrad;
      ctx.fillRect(shx - rad - 1, n.hy - rad - 1, rad * 2 + 2, rad * 2 + 2);

      // Soft-light paper grain texture inside the flat circle
      if (pat) {
        ctx.globalCompositeOperation = "soft-light";
        ctx.fillStyle = pat;
        ctx.fillRect(shx - rad - 1, n.hy - rad - 1, rad * 2 + 2, rad * 2 + 2);
      }
      ctx.restore();

      // Subtle flat separation hairline (or crisp accent ring when hovered/pinned/matched)
      ctx.beginPath();
      ctx.arc(shx, n.hy, rad, 0, Math.PI * 2);
      ctx.lineWidth = isPin ? 2 : isHov || (uQuery && match) ? 1.5 : 0.75;
      ctx.strokeStyle = isTop || (uQuery && match) ? z.dk : "rgba(249, 246, 241, 0.75)";
      ctx.stroke();
      ctx.restore();
    };

    // Clip lollipops neatly to the horizontal plot area so they glide behind the fixed Y-axis
    ctx.save();
    ctx.beginPath();
    ctx.rect(plotL - 4, 0, plotR - plotL + 10, uH);
    ctx.clip();

    const topList = [];
    for (let i = 0; i < uNodes.length; i++) {
      const n = uNodes[i];
      if (n === uHover || n === uPinned) {
        topList.push(n);
      } else {
        drawLollipop(n, false);
      }
    }
    topList.forEach((n) => drawLollipop(n, true));
    ctx.restore();

    // Draw non-overlapping callout pills for visible standout campuses (or hovered/pinned campus)
    const placedBoxes = [];
    const overlaps = (box) =>
      placedBoxes.some(
        (b) =>
          box.x < b.x + b.w + 4 &&
          box.x + box.w + 4 > b.x &&
          box.y < b.y + b.h + 3 &&
          box.y + box.h + 3 > b.y
      );

    const fmtCount = (v) => I18N.fmtCount(v);

    // Always prioritize hovered / pinned campus pill on top (when inside viewport)
    topList.forEach((n) => {
      const shx = n.hx - uScrollX;
      if (shx < plotL - 10 || shx > plotR + 10) return;
      const z = UNIV_ZONES[n.zone];
      const lbl = `${n.short} · ${fmtCount(n.tot)}`;
      placedBoxes.push(drawCalloutPill(ctx, lbl, shx, n.hy - n.r * 1.24 - 5, z.dk, true));
    });

    // Subtle non-colliding landmarks across the currently visible slice
    if (!uQuery) {
      const seoulTech = uNodes.find((n) => n.eng === "SeoulTech");
      const baseCandidates =
        uMode === "all"
          ? uNodes.filter((n) => RANKED_CALLOUTS.has(n.rank) && isUnivMatch(n))
          : uBandLeaders.filter((n) => isUnivMatch(n));
      const extraZoomed =
        uZoom >= 1.5
          ? uNodes.filter((n) => {
            const shx = n.hx - uScrollX;
            return shx >= plotL && shx <= plotR && isUnivMatch(n) && !baseCandidates.includes(n);
          })
          : [];
      const candidates =
        seoulTech && isUnivMatch(seoulTech) && !baseCandidates.includes(seoulTech)
          ? [seoulTech, ...baseCandidates, ...extraZoomed]
          : [...baseCandidates, ...extraZoomed];
      candidates.forEach((n) => {
        if (n === uHover || n === uPinned) return;
        const shx = n.hx - uScrollX;
        if (shx < plotL || shx > plotR) return;
        const z = UNIV_ZONES[n.zone];
        const isST = n.eng === "SeoulTech";
        const lbl = `${n.short} ${fmtCount(n.tot)}`;
        ctx.font = `${isST ? 700 : 600} ${isST ? 10.5 : 9.8}px ${UI.fontSans}`;
        const pw = ctx.measureText(lbl).width + 12;
        const ph = isST ? 19 : 17;
        const cand = {
          x: Math.max(plotL + 2, Math.min(plotR - pw, shx - pw / 2)),
          y: Math.max(4, n.hy - n.r - 4 - ph),
          w: pw,
          h: ph
        };
        if (!overlaps(cand)) {
          placedBoxes.push(drawCalloutPill(ctx, lbl, shx, n.hy - n.r - 4, isST ? z.dk : z.pals[0], isST));
        }
      });
    }

    if (moving && !reducedMotion.matches) {
      uRaf = requestAnimationFrame(drawUnivFrame);
    }
  }

  function redrawUniv() {
    if (!univWrap || !univWrap.classList.contains("show")) return;
    if (!uRaf) uRaf = requestAnimationFrame(drawUnivFrame);
  }

  function startUniv(bloom = false) {
    if (!univWrap) return;
    univWrap.classList.add("show");
    if (pageScenery) pageScenery.classList.add("scenery-hide");
    syncUnivZoomUI();
    layoutUniv(bloom);
    redrawUniv();
  }

  function stopUniv() {
    if (uRaf) {
      cancelAnimationFrame(uRaf);
      uRaf = 0;
    }
    if (univWrap) univWrap.classList.remove("show");
    if (pageScenery) pageScenery.classList.remove("scenery-hide");
    uZoom = 1;
    syncUnivZoomUI();
    uHover = null;
    uPinned = null;
    uQuery = "";
    uDrag.active = false;
    uScrollVel = 0;
    if (univCanvas) univCanvas.classList.remove("grabbing");
    if (univSearch) univSearch.value = "";
    renderUnivInfo(null);
  }

  function hitUniv(clientX, clientY) {
    const rect = univCanvas.getBoundingClientRect();
    const vx = clientX - rect.left;
    const my = clientY - rect.top;
    const plotL = uAxisMeta ? uAxisMeta.padL : 44;
    const plotR = uW - (uAxisMeta ? uAxisMeta.padR : 22);
    if (vx < plotL - 8 || vx > plotR + 8) return null;
    const mx = vx + uScrollX;

    // 1. Prefer closest lollipop head circle within generous hit radius
    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < uNodes.length; i++) {
      const n = uNodes[i];
      if (Math.abs(mx - n.hx) > 22) continue;
      const d = Math.hypot(mx - n.hx, my - n.hy);
      const hitR = Math.max(9, n.r + 5);
      if (d <= hitR && d < bestDist) {
        best = n;
        bestDist = d;
      }
    }
    if (best) return best;

    // 2. Fallback: clicking/hovering directly on a lollipop stem
    for (let i = 0; i < uNodes.length; i++) {
      const n = uNodes[i];
      const topY = Math.min(n.hy, n.by);
      const botY = Math.max(n.hy, n.by);
      if (Math.abs(mx - n.bx) <= 5 && my >= topY - 4 && my <= botY + 4) {
        return n;
      }
    }
    return null;
  }

  if (univCanvas) {
    univCanvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      uDrag.active = true;
      uDrag.pointerId = e.pointerId;
      uDrag.pointerType = e.pointerType;
      uDrag.startX = e.clientX;
      uDrag.startY = e.clientY;
      uDrag.startScroll = uScrollTargetX;
      uDrag.lastX = e.clientX;
      uDrag.lastT = performance.now();
      uDrag.vx = 0;
      uDrag.moved = false;
      uDrag.captured = false;
      uScrollVel = 0;
      if (e.pointerType !== "touch") {
        univCanvas.classList.add("grabbing");
        try {
          univCanvas.setPointerCapture(e.pointerId);
          uDrag.captured = true;
        } catch (_) {
          // Ignore capture failure
        }
      }
    });

    univCanvas.addEventListener("pointermove", (e) => {
      if (uDrag.active && e.pointerId === uDrag.pointerId) {
        const dx = e.clientX - uDrag.startX;
        const dy = e.clientY - uDrag.startY;
        if (!uDrag.moved) {
          // On touch, yield to native vertical page scrolling if the swipe is vertical
          if (uDrag.pointerType === "touch" && Math.abs(dy) > Math.abs(dx) + 5 && Math.abs(dy) > 8) {
            uDrag.active = false;
            return;
          }
          if (Math.abs(dx) > (uDrag.pointerType === "touch" ? 7 : 4)) {
            uDrag.moved = true;
            univCanvas.classList.add("grabbing");
            if (!uDrag.captured) {
              try {
                univCanvas.setPointerCapture(e.pointerId);
                uDrag.captured = true;
              } catch (_) {}
            }
          }
        }
        if (uDrag.moved) {
          const now = performance.now();
          const dt = Math.max(8, now - uDrag.lastT);
          const stepDx = e.clientX - uDrag.lastX;
          uDrag.vx = (-stepDx / dt) * 16;
          uDrag.lastX = e.clientX;
          uDrag.lastT = now;
          uScrollTargetX = clampUnivScroll(uDrag.startScroll - dx);
          redrawUniv();
        }
        return;
      }

      if (e.pointerType === "touch") return;
      const hit = hitUniv(e.clientX, e.clientY);
      if (hit !== uHover) {
        uHover = hit;
        redrawUniv();
      }
      univCanvas.style.cursor = hit ? "pointer" : "grab";
      if (hit) {
        renderUnivInfo(hit, hit === uPinned);
      } else {
        renderUnivInfo(uPinned, Boolean(uPinned));
      }
    });

    const endUnivDrag = (e) => {
      if (!uDrag.active || e.pointerId !== uDrag.pointerId) return;
      uDrag.active = false;
      univCanvas.classList.remove("grabbing");
      if (uDrag.moved) {
        uDrag.suppressClick = true;
        uScrollVel = Math.max(-42, Math.min(42, uDrag.vx));
        redrawUniv();
        setTimeout(() => {
          uDrag.suppressClick = false;
        }, 40);
      }
      try {
        univCanvas.releasePointerCapture(e.pointerId);
      } catch (_) {
        // Ignore release failure
      }
    };

    univCanvas.addEventListener("pointerup", endUnivDrag);
    univCanvas.addEventListener("pointercancel", endUnivDrag);

    univCanvas.addEventListener("pointerleave", () => {
      if (uDrag.active) return;
      uHover = null;
      redrawUniv();
      renderUnivInfo(uPinned, Boolean(uPinned));
    });

    univCanvas.addEventListener("click", (e) => {
      if (uDrag.suppressClick) return;
      const hit = hitUniv(e.clientX, e.clientY);
      if (hit) {
        uPinned = uPinned === hit ? null : hit;
      } else {
        uPinned = null;
      }
      redrawUniv();
      renderUnivInfo(uPinned, Boolean(uPinned));
    });

    // Trackpad pinch-zoom (Ctrl/Cmd+wheel) adjusts lollipop spacing; horizontal swipe or Shift+wheel pans
    univCanvas.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          const rect = univCanvas.getBoundingClientRect();
          const anchorX = e.clientX - rect.left;
          const factor = Math.exp(-e.deltaY * 0.01);
          setUnivZoom(uZoom * factor, anchorX);
          return;
        }
        const useX = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        if (!useX && !e.shiftKey) return;
        e.preventDefault();
        const delta = useX ? e.deltaX : e.deltaY;
        uScrollVel = 0;
        uScrollTargetX = clampUnivScroll(uScrollTargetX + delta * 1.15);
        redrawUniv();
      },
      { passive: false }
    );
  }

  if (univZoomIn) {
    univZoomIn.addEventListener("click", () => setUnivZoom(uZoom * 1.38));
  }
  if (univZoomOut) {
    univZoomOut.addEventListener("click", () => setUnivZoom(uZoom / 1.38));
  }
  if (univZoomReset) {
    univZoomReset.addEventListener("click", () => setUnivZoom(1));
  }

  if (univSlider) {
    univSlider.addEventListener("input", () => {
      const ratio = +univSlider.value / 1000;
      uScrollVel = 0;
      uScrollTargetX = clampUnivScroll(ratio * uMaxScroll);
      redrawUniv();
    });
  }

  if (univWrap) {
    univWrap.querySelectorAll(".umode").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = btn.dataset.m;
        if (m === uMode) return;
        uMode = m;
        uScrollTargetX = 0;
        uScrollVel = 0;
        univWrap.querySelectorAll(".umode").forEach((b) => {
          const on = b.dataset.m === m;
          b.classList.toggle("on", on);
          b.setAttribute("aria-selected", String(on));
        });
        layoutUniv(false);
        redrawUniv();
      });
    });
  }

  if (univSearch) {
    univSearch.addEventListener("input", () => {
      uQuery = univSearch.value.trim().toLowerCase();
      redrawUniv();
      if (uQuery) {
        const first = uNodes.find((n) => isUnivMatch(n));
        if (first) {
          panUnivToNode(first);
          renderUnivInfo(first, false);
        } else if (univInfo) {
          univInfo.innerHTML =
            `<span class="ui-rank">${UI.univNoMatchTitle}</span>` +
            `<p class="mi-meta" style="margin:4px 0 0">${UI.univNoMatchHint}</p>`;
          univInfo.classList.add("show");
        }
      } else {
        renderUnivInfo(uPinned, Boolean(uPinned));
      }
    });
  }

  if (univInfo) {
    univInfo.addEventListener("click", (e) => {
      if (e.target.closest(".mi-close")) {
        uPinned = null;
        redrawUniv();
        renderUnivInfo(null);
      }
    });
  }

  function renderUnivLegend() {
    legend.innerHTML =
      UNIV_ZONES.map(
        (z, zi) =>
          `<button type="button" data-z="${zi}" class="${uZoneFilter === zi ? "sel" : ""}" aria-pressed="${uZoneFilter === zi}">` +
          `<i style="background:var(--${z.key})"></i>${z.name}</button>`
      ).join("") +
      `<span class="cap2">${UI.univLegendCap(uNodes.length, UNIV_TOTAL.toLocaleString(UI.locale))}</span>`;

    legend.querySelectorAll("button[data-z]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const zi = +btn.dataset.z;
        uZoneFilter = uZoneFilter === zi ? null : zi;
        legend.querySelectorAll("button[data-z]").forEach((b) => {
          const on = +b.dataset.z === uZoneFilter;
          b.classList.toggle("sel", on);
          b.setAttribute("aria-pressed", String(on));
        });
        if (uZoneFilter !== null) {
          const first = uNodes.find((n) => n.zone === uZoneFilter);
          if (first) panUnivToNode(first);
        }
        redrawUniv();
      });
    });
  }

  /* ========================================================================
     Interactive 3D Earth Globe (191 Sending Countries -> Korea)
     ======================================================================== */
  const DEG = Math.PI / 180;
  const latLonToVec = (latDeg, lonDeg) => {
    const phi = latDeg * DEG;
    const lam = lonDeg * DEG;
    const cp = Math.cos(phi);
    return [cp * Math.sin(lam), Math.sin(phi), cp * Math.cos(lam)];
  };

  const KOREA_VEC = latLonToVec(37.57, 126.98);
  const GLOBE_CONTINENTS = GLOBE_DATA.CONTINENTS;
  const GLOBE_MAX = Math.max(1, ...GLOBE_DATA.COUNTRIES.map((c) => c[5]));
  const GLOBE_TOTAL = GLOBE_DATA.COUNTRIES.reduce((a, c) => a + c[5], 0) || UNIV_TOTAL;

  // Lazy-build 3D globe vectors & great-circle arcs so initial page load & hero render stay instant
  let GLOBE_LAND_VECS = [];
  let GLOBE_BORDER_VECS = [];
  let gCountries = [];
  let GLOBE_GRAT = [];
  let globeDataReady = false;

  function ensureGlobeData() {
    if (globeDataReady) return;
    globeDataReady = true;

    GLOBE_LAND_VECS = GLOBE_DATA.WORLD_LAND.map((ring) => {
      const pts = [];
      for (let i = 0; i < ring.length; i++) {
        const [lon1, lat1] = ring[i];
        const [lon2, lat2] = ring[(i + 1) % ring.length];
        const steps = Math.max(1, Math.ceil(Math.hypot(lon2 - lon1, lat2 - lat1) / 4));
        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          pts.push(latLonToVec(lat1 + (lat2 - lat1) * t, lon1 + (lon2 - lon1) * t));
        }
      }
      return pts;
    });

    GLOBE_BORDER_VECS = (GLOBE_DATA.WORLD_BORDERS || []).map((line) =>
      line.map(([lon, lat]) => latLonToVec(lat, lon))
    );

    gCountries = GLOBE_DATA.COUNTRIES.map((c, idx) => {
      const vec = latLonToVec(c[3], c[4]);
      const dot = Math.max(-1, Math.min(1, vec[0] * KOREA_VEC[0] + vec[1] * KOREA_VEC[1] + vec[2] * KOREA_VEC[2]));
      const omega = Math.acos(dot);
      let arc = null;
      if (omega > 0.015) {
        const sinO = Math.sin(omega);
        const arch = 0.07 + 0.24 * (omega / Math.PI);
        const N = 34;
        arc = new Float32Array((N + 1) * 3);
        for (let s = 0; s <= N; s++) {
          const t = s / N;
          const a = Math.sin((1 - t) * omega) / sinO;
          const b = Math.sin(t * omega) / sinO;
          const lift = 1 + arch * Math.sin(Math.PI * t);
          const o = s * 3;
          arc[o] = (a * vec[0] + b * KOREA_VEC[0]) * lift;
          arc[o + 1] = (a * vec[1] + b * KOREA_VEC[1]) * lift;
          arc[o + 2] = (a * vec[2] + b * KOREA_VEC[2]) * lift;
        }
      }
      const weight = Math.min(1, Math.log10(Math.max(1, c[5])) / 5);
      return {
        rank: idx + 1,
        eng: c[0],
        kor: c[1],
        cont: c[2],
        lat: c[3],
        lon: c[4],
        tot: c[5],
        ug: c[6],
        grad: c[7],
        lang: c[8],
        oth: c[9],
        vec,
        arc,
        weight,
        arcTier: weight >= 0.45 ? 1 : 0,
        r: 2.0 + Math.sqrt(Math.max(0, c[5]) / GLOBE_MAX) * 13.5,
        sx: 0,
        sy: 0,
        sz: -1,
        vis: false
      };
    });

    const lines = [];
    for (let lat = -60; lat <= 60; lat += 30) {
      const seg = [];
      for (let lon = -180; lon <= 180; lon += 6) seg.push(latLonToVec(lat, lon));
      lines.push(seg);
    }
    for (let lon = -180; lon < 180; lon += 30) {
      const seg = [];
      for (let lat = -84; lat <= 84; lat += 6) seg.push(latLonToVec(lat, lon));
      lines.push(seg);
    }
    GLOBE_GRAT = lines;
  }

  // Warm 3D globe geometry quietly during idle time after first paint
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(ensureGlobeData, { timeout: 2500 });
  } else {
    setTimeout(ensureGlobeData, 1600);
  }

  let gW = 0;
  let gH = 0;
  let gR = 160;
  let gCx = 0;
  let gCy = 0;
  let gRotLon = 104 * DEG; // Initial calm framing centered toward Korea, Asia, Europe & Oceania
  let gRotLat = 26 * DEG;
  let gVelLon = 0;
  let gVelLat = 0;
  let gHover = null;
  let gSelected = null;
  let gContFilter = null;
  let gRaf = 0;
  const gDrag = {
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
    suppressClick: false
  };

  function rotateGlobeVec(v, cosLon, sinLon, cosLat, sinLat) {
    const x1 = v[0] * cosLon - v[2] * sinLon;
    const z1 = v[0] * sinLon + v[2] * cosLon;
    const y2 = v[1] * cosLat - z1 * sinLat;
    const z2 = v[1] * sinLat + z1 * cosLat;
    return [x1, y2, z2];
  }

  let gHaloGrad = null;
  let gOceanGrad = null;
  let gShadeGrad = null;

  function layoutGlobe() {
    if (!globeCanvas || !globeWrap || !globeWrap.classList.contains("show")) return;
    const w = globeWrap.clientWidth;
    const h = globeWrap.clientHeight;
    if (w < 40 || h < 40) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    gW = w;
    gH = h;
    globeCanvas.width = Math.round(gW * dpr);
    globeCanvas.height = Math.round(gH * dpr);
    gCx = gW * 0.5;
    gCy = gH * 0.505;
    gR = Math.max(82, Math.min(gW, gH) * 0.355);

    // Pre-cache static radial gradients so drawGlobeFrame avoids recreating them every frame
    const ctx = globeCanvas.getContext("2d");
    if (ctx) {
      gHaloGrad = ctx.createRadialGradient(gCx, gCy, gR * 0.88, gCx, gCy, gR * 1.24);
      gHaloGrad.addColorStop(0, "rgba(156, 206, 248, 0.36)");
      gHaloGrad.addColorStop(0.5, "rgba(185, 169, 234, 0.16)");
      gHaloGrad.addColorStop(1, "rgba(78, 144, 224, 0)");

      gOceanGrad = ctx.createRadialGradient(
        gCx - gR * 0.32,
        gCy - gR * 0.32,
        gR * 0.08,
        gCx,
        gCy,
        gR * 1.04
      );
      gOceanGrad.addColorStop(0, "#eef6ff");
      gOceanGrad.addColorStop(0.42, "#bddbf9");
      gOceanGrad.addColorStop(0.82, "#7eb0ea");
      gOceanGrad.addColorStop(1, "#557ec4");

      gShadeGrad = ctx.createRadialGradient(
        gCx - gR * 0.34,
        gCy - gR * 0.34,
        gR * 0.25,
        gCx,
        gCy,
        gR
      );
      gShadeGrad.addColorStop(0, "rgba(255, 255, 255, 0.1)");
      gShadeGrad.addColorStop(0.65, "rgba(37, 44, 66, 0)");
      gShadeGrad.addColorStop(1, "rgba(29, 36, 56, 0.34)");
    }
  }

  function renderGlobeInfo(c) {
    if (!globeInfo) return;
    if (!c) {
      globeInfo.classList.remove("show");
      return;
    }
    const ct = GLOBE_CONTINENTS[c.cont] || { name: "", col: "var(--v)" };
    const share = ((c.tot / GLOBE_TOTAL) * 100).toFixed(c.tot / GLOBE_TOTAL >= 0.001 ? 1 : 2);
    const pct = (v) => ((v / Math.max(1, c.tot)) * 100).toFixed(1);
    const segs = [
      [c.ug, "var(--c)", UI.globeSegs.ug],
      [c.grad, "var(--o)", UI.globeSegs.grad],
      [c.lang, "var(--l)", UI.globeSegs.lang],
      [c.oth, "var(--n-dot)", UI.globeSegs.oth]
    ];
    const primaryCountry = I18N.isKo ? c.kor : c.eng;
    const secondaryCountry = I18N.isKo ? c.eng : c.kor;
    globeInfo.innerHTML =
      `<span class="ui-rank">${UI.globeRank(c.rank, gCountries.length, ct.name)}</span>` +
      `<div class="mi-head">` +
      `<span class="mi-title"><i style="background:${ct.col}"></i>${primaryCountry}</span>` +
      `<button type="button" class="mi-close" aria-label="${UI.closeCountry}">×</button>` +
      `</div>` +
      `<span class="ui-kor">${secondaryCountry}</span>` +
      `<p class="mi-main">${UI.studentsCount(c.tot.toLocaleString(UI.locale), share)}</p>` +
      `<div class="ui-stack">${segs
        .filter(([v]) => v > 0)
        .map(([v, col]) => `<i style="width:${pct(v)}%;background:${col}"></i>`)
        .join("")}</div>` +
      `<div class="ui-break">${segs
        .filter(([v]) => v > 0)
        .map(([v, , lab]) => `<span>${lab} <b>${v.toLocaleString(UI.locale)}</b></span>`)
        .join("")}</div>`;
    globeInfo.classList.add("show");
  }

  function drawGlobeFrame() {
    gRaf = 0;
    if (!globeWrap || !globeWrap.classList.contains("show")) return;
    ensureGlobeData();
    if (gW < 40 || gH < 40) {
      layoutGlobe();
      if (gW < 40 || gH < 40) {
        gRaf = requestAnimationFrame(drawGlobeFrame);
        return;
      }
    }

    // Apply gentle drag inertia only after user spins the globe; otherwise stay completely still
    let moving = false;
    if (!gDrag.active && (Math.abs(gVelLon) > 0.0003 || Math.abs(gVelLat) > 0.0003)) {
      gRotLon += gVelLon;
      gRotLat = Math.max(-62 * DEG, Math.min(62 * DEG, gRotLat + gVelLat));
      gVelLon *= 0.91;
      gVelLat *= 0.91;
      moving = true;
    } else if (!gDrag.active) {
      gVelLon = 0;
      gVelLat = 0;
    }

    const ctx = globeCanvas.getContext("2d");
    const dpr = globeCanvas.width / Math.max(1, gW);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, gW, gH);

    const cosLon = Math.cos(gRotLon);
    const sinLon = Math.sin(gRotLon);
    const cosLat = Math.cos(gRotLat);
    const sinLat = Math.sin(gRotLat);
    const pat = buildUnivGrainPattern(ctx);

    // 1. Soft luminous pastel atmospheric halo behind the 3D Earth (cached gradient)
    ctx.beginPath();
    ctx.arc(gCx, gCy, gR * 1.24, 0, Math.PI * 2);
    ctx.fillStyle = gHaloGrad || "rgba(156, 206, 248, 0.22)";
    ctx.fill();

    // 2. Clipped 3D ocean sphere + graticule + world landmasses + risograph granulation
    ctx.save();
    ctx.beginPath();
    ctx.arc(gCx, gCy, gR, 0, Math.PI * 2);
    ctx.clip();

    // Pastel sky-ocean 3D radial shading (cached gradient)
    ctx.fillStyle = gOceanGrad || "#bddbf9";
    ctx.fillRect(gCx - gR - 2, gCy - gR - 2, gR * 2 + 4, gR * 2 + 4);

    // Delicate spherical graticule lines (zero-allocation scalar rotation)
    ctx.beginPath();
    for (let i = 0; i < GLOBE_GRAT.length; i++) {
      const seg = GLOBE_GRAT[i];
      let pen = false;
      for (let j = 0; j < seg.length; j++) {
        const v = seg[j];
        const rx = v[0] * cosLon - v[2] * sinLon;
        const z1 = v[0] * sinLon + v[2] * cosLon;
        const ry = v[1] * cosLat - z1 * sinLat;
        const rz = v[1] * sinLat + z1 * cosLat;
        if (rz >= 0) {
          const px = gCx + rx * gR;
          const py = gCy - ry * gR;
          if (!pen) {
            ctx.moveTo(px, py);
            pen = true;
          } else {
            ctx.lineTo(px, py);
          }
        } else {
          pen = false;
        }
      }
    }
    ctx.strokeStyle = "rgba(253, 251, 248, 0.24)";
    ctx.lineWidth = 0.75;
    ctx.stroke();

    // Crisp geometric world continents & islands with exact 3D horizon-arc clipping
    ctx.fillStyle = "#f7f1e7";
    ctx.lineJoin = "miter";
    ctx.miterLimit = 2.4;
    ctx.lineCap = "square";
    const TAU = Math.PI * 2;
    const coastStrokes = [];
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < GLOBE_LAND_VECS.length; i++) {
      const ring = GLOBE_LAND_VECS[i];
      const n = ring.length;
      const rot = new Array(n);
      let frontCount = 0;
      let firstBack = -1;
      for (let j = 0; j < n; j++) {
        const p = rotateGlobeVec(ring[j], cosLon, sinLon, cosLat, sinLat);
        rot[j] = p;
        if (p[2] >= 0) frontCount++;
        else if (firstBack === -1) firstBack = j;
      }
      if (frontCount === 0) continue;

      if (frontCount === n) {
        const fullPts = [];
        for (let j = 0; j < n; j++) {
          const px = gCx + rot[j][0] * gR;
          const py = gCy - rot[j][1] * gR;
          fullPts.push([px, py]);
          if (j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        coastStrokes.push({ pts: fullPts, closed: true });
        continue;
      }

      // Collect all visible front-hemisphere coastline chains starting from a back vertex
      const chains = [];
      let curChain = null;
      for (let step = 0; step < n; step++) {
        const a = rot[(firstBack + step) % n];
        const b = rot[(firstBack + step + 1) % n];
        if (a[2] < 0 && b[2] >= 0) {
          const t = -a[2] / (b[2] - a[2]);
          let ex = a[0] + (b[0] - a[0]) * t;
          let ey = a[1] + (b[1] - a[1]) * t;
          const eh = Math.hypot(ex, ey) || 1;
          ex /= eh;
          ey /= eh;
          curChain = {
            aEnter: Math.atan2(-ey, ex),
            aExit: 0,
            pts: [[gCx + ex * gR, gCy - ey * gR]]
          };
          curChain.pts.push([gCx + b[0] * gR, gCy - b[1] * gR]);
        } else if (a[2] >= 0 && b[2] >= 0) {
          if (curChain) curChain.pts.push([gCx + b[0] * gR, gCy - b[1] * gR]);
        } else if (a[2] >= 0 && b[2] < 0 && curChain) {
          const t = a[2] / (a[2] - b[2]);
          let xx = a[0] + (b[0] - a[0]) * t;
          let xy = a[1] + (b[1] - a[1]) * t;
          const xh = Math.hypot(xx, xy) || 1;
          xx /= xh;
          xy /= xh;
          curChain.pts.push([gCx + xx * gR, gCy - xy * gR]);
          curChain.aExit = Math.atan2(-xy, xx);
          chains.push(curChain);
          curChain = null;
        }
      }
      if (!chains.length) continue;

      // Close clipped chains along the horizon circle in strict CCW (anticlockwise=true) order
      const used = new Array(chains.length).fill(false);
      for (let s = 0; s < chains.length; s++) {
        if (used[s]) continue;
        let idx = s;
        let started = false;
        while (!used[idx]) {
          used[idx] = true;
          const ch = chains[idx];
          for (let k = 0; k < ch.pts.length; k++) {
            const [px, py] = ch.pts[k];
            if (!started) {
              ctx.moveTo(px, py);
              started = true;
            } else {
              ctx.lineTo(px, py);
            }
          }
          // Next entry angle moving anticlockwise (decreasing canvas angle) from ch.aExit
          let nextIdx = s;
          let bestDelta = Infinity;
          for (let m = 0; m < chains.length; m++) {
            if (used[m] && m !== s) continue;
            const d = (((ch.aExit - chains[m].aEnter) % TAU) + TAU) % TAU;
            if (d < bestDelta) {
              bestDelta = d;
              nextIdx = m;
            }
          }
          ctx.arc(gCx, gCy, gR, ch.aExit, chains[nextIdx].aEnter, true);
          idx = nextIdx;
        }
        ctx.closePath();
      }

      for (let c = 0; c < chains.length; c++) {
        coastStrokes.push({ pts: chains[c].pts, closed: false });
      }
    }
    ctx.fill();

    // Clip internal country borders strictly inside the filled landmasses (zero-allocation scalar rotation)
    if (GLOBE_BORDER_VECS.length) {
      ctx.clip();
      ctx.beginPath();
      for (let b = 0; b < GLOBE_BORDER_VECS.length; b++) {
        const line = GLOBE_BORDER_VECS[b];
        let hasPrev = false;
        let px0 = 0;
        let py0 = 0;
        let pz0 = 0;
        for (let k = 0; k < line.length; k++) {
          const v = line[k];
          const cx1 = v[0] * cosLon - v[2] * sinLon;
          const cz1 = v[0] * sinLon + v[2] * cosLon;
          const cy2 = v[1] * cosLat - cz1 * sinLat;
          const cz2 = v[1] * sinLat + cz1 * cosLat;
          if (hasPrev) {
            if (pz0 >= 0 && cz2 >= 0) {
              ctx.moveTo(gCx + px0 * gR, gCy - py0 * gR);
              ctx.lineTo(gCx + cx1 * gR, gCy - cy2 * gR);
            } else if (pz0 < 0 && cz2 >= 0) {
              const t = -pz0 / (cz2 - pz0);
              const ex = px0 + (cx1 - px0) * t;
              const ey = py0 + (cy2 - py0) * t;
              ctx.moveTo(gCx + ex * gR, gCy - ey * gR);
              ctx.lineTo(gCx + cx1 * gR, gCy - cy2 * gR);
            } else if (pz0 >= 0 && cz2 < 0) {
              const t = pz0 / (pz0 - cz2);
              const ex = px0 + (cx1 - px0) * t;
              const ey = py0 + (cy2 - py0) * t;
              ctx.moveTo(gCx + px0 * gR, gCy - py0 * gR);
              ctx.lineTo(gCx + ex * gR, gCy - ey * gR);
            }
          }
          px0 = cx1;
          py0 = cy2;
          pz0 = cz2;
          hasPrev = true;
        }
      }
      ctx.strokeStyle = "rgba(44, 62, 102, 0.36)";
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }
    ctx.restore();

    // Stroke defined outer coastlines cleanly on top
    ctx.beginPath();
    for (let c = 0; c < coastStrokes.length; c++) {
      const { pts, closed } = coastStrokes[c];
      for (let k = 0; k < pts.length; k++) {
        if (k === 0) ctx.moveTo(pts[k][0], pts[k][1]);
        else ctx.lineTo(pts[k][0], pts[k][1]);
      }
      if (closed) ctx.closePath();
    }
    ctx.strokeStyle = "rgba(42, 72, 126, 0.62)";
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Soft-light risograph paper grain matching the website's tactile finish
    if (pat) {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = pat;
      ctx.fillRect(gCx - gR - 2, gCy - gR - 2, gR * 2 + 4, gR * 2 + 4);
      ctx.restore();
    }

    // Subtle 3D spherical terminator shading & inner luminous rim (cached gradient)
    ctx.fillStyle = gShadeGrad || "rgba(29, 36, 56, 0.2)";
    ctx.fillRect(gCx - gR - 2, gCy - gR - 2, gR * 2 + 4, gR * 2 + 4);
    ctx.restore();

    // Crisp outer glass-like pastel rim around the Earth
    ctx.beginPath();
    ctx.arc(gCx, gCy, gR, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(253, 251, 248, 0.42)";
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // 3. Draw thin 3D great-circle lines batched by continent & weight tier (zero-allocation scalar rotation)
    const traceArc = (arc) => {
      let pen = false;
      for (let j = 0; j < arc.length; j += 3) {
        const vx = arc[j];
        const vy = arc[j + 1];
        const vz = arc[j + 2];
        const rx = vx * cosLon - vz * sinLon;
        const z1 = vx * sinLon + vz * cosLon;
        const ry = vy * cosLat - z1 * sinLat;
        const rz = vy * sinLat + z1 * cosLat;
        if (rz >= -0.02 || rx * rx + ry * ry > 1.002) {
          const px = gCx + rx * gR;
          const py = gCy - ry * gR;
          if (!pen) {
            ctx.moveTo(px, py);
            pen = true;
          } else {
            ctx.lineTo(px, py);
          }
        } else {
          pen = false;
        }
      }
    };

    const drawArc = (c, emph) => {
      if (!c.arc) return;
      const ct = GLOBE_CONTINENTS[c.cont] || { col: "#f59eb0", soft: "#fdfbf8" };
      ctx.save();
      ctx.beginPath();
      traceArc(c.arc);
      if (emph) {
        ctx.strokeStyle = ct.soft;
        ctx.lineWidth = 4.2;
        ctx.globalAlpha = 0.45;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.strokeStyle = "#fdfbf8";
        ctx.lineWidth = 1.9;
        ctx.globalAlpha = 0.98;
        ctx.stroke();
      }
      ctx.restore();
    };

    ctx.save();
    for (let ci = 0; ci < GLOBE_CONTINENTS.length; ci++) {
      const ct = GLOBE_CONTINENTS[ci];
      const dim = gContFilter !== null && ci !== gContFilter;
      ctx.strokeStyle = ct.soft;
      for (let tier = 0; tier < 2; tier++) {
        ctx.beginPath();
        let hasAny = false;
        for (let i = 0; i < gCountries.length; i++) {
          const c = gCountries[i];
          if (c.cont !== ci || c.arcTier !== tier || !c.arc || c === gHover || c === gSelected) continue;
          traceArc(c.arc);
          hasAny = true;
        }
        if (hasAny) {
          ctx.lineWidth = tier === 1 ? 0.96 : 0.62;
          ctx.globalAlpha = dim ? 0.06 : tier === 1 ? 0.46 : 0.28;
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // 4. Project & draw all visible country dots on the front hemisphere (zero-allocation scalar rotation)
    const visibleDots = [];
    for (let i = 0; i < gCountries.length; i++) {
      const c = gCountries[i];
      const v = c.vec;
      const rx = v[0] * cosLon - v[2] * sinLon;
      const z1 = v[0] * sinLon + v[2] * cosLon;
      const ry = v[1] * cosLat - z1 * sinLat;
      const rz = v[1] * sinLat + z1 * cosLat;
      c.sx = gCx + rx * gR;
      c.sy = gCy - ry * gR;
      c.sz = rz;
      c.vis = rz > 0.03;
      if (c.vis) visibleDots.push(c);
    }
    // Draw larger bubbles first so smaller neighbors remain clearly visible & clickable on top
    visibleDots.sort((a, b) => b.r - a.r || a.sz - b.sz);

    const drawDot = (c, emph) => {
      const ct = GLOBE_CONTINENTS[c.cont] || { col: "#e56a82", dk: "#b5405c" };
      const dim = gContFilter !== null && c.cont !== gContFilter && !emph;
      const rad = c.r + (emph ? Math.min(3.2, c.r * 0.22 + 1.2) : 0);
      ctx.save();
      ctx.globalAlpha = dim ? 0.14 : 0.86;
      if (emph) {
        ctx.beginPath();
        ctx.arc(c.sx, c.sy, rad + 4.5, 0, Math.PI * 2);
        ctx.fillStyle = ct.soft;
        ctx.globalAlpha = 0.45;
        ctx.fill();
        ctx.globalAlpha = 0.98;
      }
      ctx.beginPath();
      ctx.arc(c.sx, c.sy, rad, 0, Math.PI * 2);
      ctx.fillStyle = ct.col;
      ctx.fill();
      if (rad >= 4 || emph) {
        ctx.lineWidth = emph ? 1.4 : 0.9;
        ctx.strokeStyle = "rgba(253, 251, 248, 0.78)";
        ctx.stroke();
      }
      ctx.restore();
    };

    for (let i = 0; i < visibleDots.length; i++) {
      const c = visibleDots[i];
      if (c === gHover || c === gSelected) continue;
      drawDot(c, false);
    }

    // Draw South Korea destination beacon on top of normal dots
    const [kx, ky, kz] = rotateGlobeVec(KOREA_VEC, cosLon, sinLon, cosLat, sinLat);
    if (kz > 0) {
      const ksX = gCx + kx * gR;
      const ksY = gCy - ky * gR;
      ctx.save();
      ctx.beginPath();
      ctx.arc(ksX, ksY, 10, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(229, 106, 130, 0.34)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ksX, ksY, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = "#fdfbf8";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#e56a82";
      ctx.stroke();
      ctx.restore();
    }

    // Highlighted arcs & dots (hovered / selected) on top of everything
    const focusList = [];
    if (gSelected) focusList.push(gSelected);
    if (gHover && gHover !== gSelected) focusList.push(gHover);
    focusList.forEach((c) => {
      drawArc(c, true);
      if (c.vis) drawDot(c, true);
    });

    // Crisp pill label on hovered or selected country (when visible on front hemisphere)
    const tipNode = gHover && gHover.vis ? gHover : gSelected && gSelected.vis ? gSelected : null;
    if (tipNode) {
      const ct = GLOBE_CONTINENTS[tipNode.cont] || { dk: "#252c42" };
      const lbl = I18N.isKo ? tipNode.kor : tipNode.eng;
      ctx.save();
      ctx.font = `700 14.5px ${UI.fontSans}`;
      const tw = ctx.measureText(lbl).width;
      const pw = tw + 22;
      const ph = 29;
      const px = Math.max(8, Math.min(gW - pw - 8, tipNode.sx - pw / 2));
      const py = Math.max(8, tipNode.sy - tipNode.r - ph - 9);
      ctx.shadowColor = "rgba(10, 14, 28, 0.28)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      roundRectPath(ctx, px, py, pw, ph, ph / 2);
      ctx.fillStyle = "rgba(253, 251, 248, 0.97)";
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = ct.col;
      ctx.lineWidth = 1.65;
      ctx.stroke();
      ctx.fillStyle = "#252c42";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, px + pw / 2, py + ph / 2 + 0.5);
      ctx.restore();
    }

    if (moving && !reducedMotion.matches) {
      gRaf = requestAnimationFrame(drawGlobeFrame);
    }
  }

  function redrawGlobe() {
    if (!globeWrap || !globeWrap.classList.contains("show")) return;
    if (!gRaf) gRaf = requestAnimationFrame(drawGlobeFrame);
  }

  function renderGlobeLegend() {
    legend.innerHTML =
      GLOBE_CONTINENTS.map(
        (ct, ci) =>
          `<button type="button" data-gc="${ci}" class="${gContFilter === ci ? "sel" : ""}" aria-pressed="${gContFilter === ci}">` +
          `<i style="background:${ct.col}"></i>${ct.name}</button>`
      ).join("") +
      `<span class="cap2">${UI.globeLegendCap(GLOBE_TOTAL.toLocaleString(UI.locale))}</span>`;

    legend.querySelectorAll("button[data-gc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ci = +btn.dataset.gc;
        gContFilter = gContFilter === ci ? null : ci;
        legend.querySelectorAll("button[data-gc]").forEach((b) => {
          const on = +b.dataset.gc === gContFilter;
          b.classList.toggle("sel", on);
          b.setAttribute("aria-pressed", String(on));
        });
        redrawGlobe();
      });
    });
  }

  const GLOBE_PERSON_MODES = [
    { cls: "idle-wave", dur: 2100, weight: 28 },
    { cls: "idle-wave-l", dur: 2100, weight: 22 },
    { cls: "idle-jump", dur: 850, weight: 16 },
    { cls: "idle-sway", dur: 2800, weight: 14 },
    { cls: "idle-foot", dur: 2600, weight: 10 },
    { cls: "idle-scratch", dur: 2400, weight: 10 }
  ];

  let globePersonLoop = 0;
  let globePersonLast = "";

  if (globePerson) {
    globePerson.innerHTML =
      '<svg viewBox="0 0 24 40" aria-hidden="true">' +
      '<defs><linearGradient id="gp-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="40">' +
      '<stop offset="0%" stop-color="#fcd486"/>' +
      '<stop offset="52%" stop-color="#f09248"/>' +
      '<stop offset="100%" stop-color="#d46638"/>' +
      "</linearGradient></defs>" +
      '<g class="bob">' +
      '<circle class="hd" cx="12" cy="6" r="5.5"/>' +
      '<rect x="4" y="13" width="16" height="15" rx="6"/>' +
      '<rect class="am a1" x="5.2" y="16" width="3.6" height="12.5" rx="1.8"/>' +
      '<rect class="am a2" x="15.2" y="16" width="3.6" height="12.5" rx="1.8"/>' +
      '<rect class="lg l" x="6.5" y="24" width="4.5" height="15" rx="2"/>' +
      '<rect class="lg r" x="13" y="24" width="4.5" height="15" rx="2"/>' +
      "</g></svg>";
    globePerson._idle = null;
    globePerson._it = 0;
    globePerson._moving = false;
    globePerson._dragging = false;
    globePerson.addEventListener("pointerenter", () => waveHi(globePerson));
    globePerson.addEventListener("click", () => waveHi(globePerson));
  }

  function scheduleGlobePerson(delayMs, forceMode) {
    if (!globePerson || reducedMotion.matches) return;
    if (globePersonLoop) clearTimeout(globePersonLoop);
    globePersonLoop = setTimeout(() => {
      globePersonLoop = 0;
      if (!globeWrap || !globeWrap.classList.contains("show")) return;
      if (!globePerson._idle) {
        const pool = GLOBE_PERSON_MODES.filter((m) => m.cls !== globePersonLast);
        const mode = forceMode || pickWeighted(pool.length ? pool : GLOBE_PERSON_MODES);
        globePersonLast = mode.cls;
        globePerson._idle = mode.cls;
        globePerson.classList.add(mode.cls);
        globePerson._it = setTimeout(() => clearIdle(globePerson), mode.dur);
        scheduleGlobePerson(mode.dur + 800 + Math.round(Math.random() * 1100));
        return;
      }
      scheduleGlobePerson(1200);
    }, delayMs);
  }

  function startGlobe() {
    if (!globeWrap) return;
    ensureGlobeData();
    globeWrap.classList.add("show");
    if (viz1) viz1.classList.add("on-globe");
    if (document.body) document.body.classList.add("nav-dark");
    if (pageScenery) pageScenery.classList.add("scenery-hide");
    gContFilter = null;
    renderGlobeLegend();
    layoutGlobe();
    redrawGlobe();
    scheduleGlobePerson(550, GLOBE_PERSON_MODES[0]);
  }

  function stopGlobe() {
    if (gRaf) {
      cancelAnimationFrame(gRaf);
      gRaf = 0;
    }
    if (globePersonLoop) {
      clearTimeout(globePersonLoop);
      globePersonLoop = 0;
    }
    if (globePerson) clearIdle(globePerson);
    if (globeWrap) globeWrap.classList.remove("show");
    if (viz1) viz1.classList.remove("on-globe");
    if (document.body) document.body.classList.remove("nav-dark");
    if (pageScenery) pageScenery.classList.remove("scenery-hide");
    gHover = null;
    gSelected = null;
    gDrag.active = false;
    gVelLon = 0;
    gVelLat = 0;
    if (globeCanvas) globeCanvas.classList.remove("grabbing");
    renderGlobeInfo(null);
  }

  function hitGlobe(clientX, clientY) {
    if (!globeCanvas) return null;
    const rect = globeCanvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < gCountries.length; i++) {
      const c = gCountries[i];
      if (!c.vis) continue;
      if (gContFilter !== null && c.cont !== gContFilter) continue;
      const d = Math.hypot(mx - c.sx, my - c.sy);
      const hitR = Math.max(9.5, c.r + 5);
      if (d <= hitR && d < bestDist) {
        best = c;
        bestDist = d;
      }
    }
    return best;
  }

  if (globeCanvas) {
    globeCanvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      gDrag.active = true;
      gDrag.pointerId = e.pointerId;
      gDrag.pointerType = e.pointerType;
      gDrag.startX = e.clientX;
      gDrag.startY = e.clientY;
      gDrag.lastX = e.clientX;
      gDrag.lastY = e.clientY;
      gDrag.moved = false;
      gDrag.captured = false;
      gVelLon = 0;
      gVelLat = 0;
      if (e.pointerType !== "touch") {
        globeCanvas.classList.add("grabbing");
        try {
          globeCanvas.setPointerCapture(e.pointerId);
          gDrag.captured = true;
        } catch (_) {
          // Ignore capture failure
        }
      }
    });

    globeCanvas.addEventListener("pointermove", (e) => {
      if (gDrag.active && e.pointerId === gDrag.pointerId) {
        const totalDx = e.clientX - gDrag.startX;
        const totalDy = e.clientY - gDrag.startY;
        if (!gDrag.moved) {
          // On mobile touch, let vertical swipes scroll past the 3D globe instead of trapping the user
          if (gDrag.pointerType === "touch") {
            if (Math.abs(totalDy) > Math.abs(totalDx) + 5 && Math.abs(totalDy) > 8) {
              gDrag.active = false;
              return;
            }
            if (Math.abs(totalDx) <= 7) return;
          } else if (Math.hypot(totalDx, totalDy) <= 4) {
            return;
          }
          gDrag.moved = true;
          globeCanvas.classList.add("grabbing");
          if (!gDrag.captured) {
            try {
              globeCanvas.setPointerCapture(e.pointerId);
              gDrag.captured = true;
            } catch (_) {}
          }
        }
        const dx = e.clientX - gDrag.lastX;
        const dy = gDrag.pointerType === "touch" ? 0 : e.clientY - gDrag.lastY;
        const sens = 1.45 / Math.max(120, gR);
        gRotLon -= dx * sens;
        gRotLat = Math.max(-62 * DEG, Math.min(62 * DEG, gRotLat + dy * sens));
        gVelLon = -dx * sens * 0.72;
        gVelLat = dy * sens * 0.72;
        gDrag.lastX = e.clientX;
        gDrag.lastY = e.clientY;
        redrawGlobe();
        return;
      }

      if (e.pointerType === "touch") return;
      const hit = hitGlobe(e.clientX, e.clientY);
      if (hit !== gHover) {
        gHover = hit;
        redrawGlobe();
      }
      globeCanvas.style.cursor = hit ? "pointer" : "grab";
    });

    const endGlobeDrag = (e) => {
      if (!gDrag.active || e.pointerId !== gDrag.pointerId) return;
      gDrag.active = false;
      globeCanvas.classList.remove("grabbing");
      if (gDrag.moved) {
        gDrag.suppressClick = true;
        redrawGlobe();
        setTimeout(() => {
          gDrag.suppressClick = false;
        }, 40);
      } else {
        gVelLon = 0;
        gVelLat = 0;
      }
      try {
        globeCanvas.releasePointerCapture(e.pointerId);
      } catch (_) {
        // Ignore release failure
      }
    };

    globeCanvas.addEventListener("pointerup", endGlobeDrag);
    globeCanvas.addEventListener("pointercancel", endGlobeDrag);

    globeCanvas.addEventListener("pointerleave", () => {
      if (gDrag.active) return;
      if (gHover) {
        gHover = null;
        redrawGlobe();
      }
    });

    globeCanvas.addEventListener("click", (e) => {
      if (gDrag.suppressClick) return;
      const hit = hitGlobe(e.clientX, e.clientY);
      if (hit) {
        gSelected = gSelected === hit ? null : hit;
      } else {
        gSelected = null;
      }
      redrawGlobe();
      renderGlobeInfo(gSelected);
    });
  }

  if (globeInfo) {
    globeInfo.addEventListener("click", (e) => {
      if (e.target.closest(".mi-close")) {
        gSelected = null;
        redrawGlobe();
        renderGlobeInfo(null);
      }
    });
  }

  const WALKWAY_PALETTE = ["v", "c", "u", "l", "o"];
  const walkwayColorCache = new WeakMap();

  function getWalkwayColors(s) {
    if (walkwayColorCache.has(s)) return walkwayColorCache.get(s);
    const pool = [];
    if (s.a && s.a.length > 1) {
      s.a.forEach(([key, n]) => {
        for (let c = 0; c < n; c++) pool.push(key);
      });
    } else {
      for (let j = 0; j < dots.length; j++) {
        pool.push(WALKWAY_PALETTE[j % WALKWAY_PALETTE.length]);
      }
    }
    // Fisher-Yates shuffle for a natural random distribution across all 3 walkways
    for (let j = pool.length - 1; j > 0; j--) {
      const r = Math.floor(Math.random() * (j + 1));
      const tmp = pool[j];
      pool[j] = pool[r];
      pool[r] = tmp;
    }
    // Gently break any 3-in-a-row runs so neighboring icons stay varied
    for (let j = 2; j < pool.length; j++) {
      if (pool[j] === pool[j - 1] && pool[j] === pool[j - 2]) {
        for (let tries = 0; tries < 12; tries++) {
          const r = Math.floor(Math.random() * pool.length);
          if (pool[r] !== pool[j]) {
            const tmp = pool[j];
            pool[j] = pool[r];
            pool[r] = tmp;
            break;
          }
        }
      }
    }
    walkwayColorCache.set(s, pool);
    return pool;
  }

  let pieRaf = 0;

  function stopPieAnim() {
    if (pieRaf) {
      cancelAnimationFrame(pieRaf);
      pieRaf = 0;
    }
  }

  function pieWedgePath(cx, cy, r, a0, a1) {
    const sweep = a1 - a0;
    if (sweep <= 0.0001) return "";
    if (sweep >= Math.PI * 2 - 0.0001) {
      return `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx} ${cy + r}A${r} ${r} 0 1 1 ${cx} ${cy - r}Z`;
    }
    const x1 = cx + r * Math.cos(a0);
    const y1 = cy + r * Math.sin(a0);
    const x2 = cx + r * Math.cos(a1);
    const y2 = cy + r * Math.sin(a1);
    const largeArc = sweep > Math.PI ? 1 : 0;
    return `M${cx} ${cy}L${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z`;
  }

  function pieArrowHead(qx, qy, tx, ty) {
    const ang = Math.atan2(ty - qy, tx - qx);
    const len = 7.4;
    const spread = 0.44;
    const x1 = tx - len * Math.cos(ang - spread);
    const y1 = ty - len * Math.sin(ang - spread);
    const x2 = tx - len * Math.cos(ang + spread);
    const y2 = ty - len * Math.sin(ang + spread);
    const mx = tx - len * 0.62 * Math.cos(ang);
    const my = ty - len * 0.62 * Math.sin(ang);
    return `${tx.toFixed(1)},${ty.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
  }

  // Exact original website luminous airbrush 3-stop gradients (matching timeline #bg-* & horizontal bars)
  const PIE_GRADS = {
    v: ["#f9b5b0", "#f08398", "#d95674"],
    c: ["#9cd4f8", "#68aef0", "#3c7ad4"],
    u: ["#a6e0ba", "#52bfaa", "#2b8e84"],
    l: ["#fcd07e", "#f49c4e", "#e36f38"],
    o: ["#dcb0e6", "#9b89e3", "#6e59c4"],
    m: ["#f5a8de", "#dc6cb8", "#b33a8e"],
    n: ["#d4dae8", "#a8b2c8", "#7884a1"]
  };

  let sidePieRaf = 0;
  let sidePieClearTimer = 0;
  let sideWalkers = [];

  function tickSideWalkers(now) {
    let anyActive = false;
    for (let j = 0; j < sideWalkers.length; j++) {
      const w = sideWalkers[j];
      if (!w.moving) continue;
      if (now < w.startAt) {
        anyActive = true;
        continue;
      }
      const t = (now - w.startAt) / w.dur;
      if (t >= 1) {
        w.el.setAttribute("transform", `translate(${w.tx.toFixed(2)} ${w.ty.toFixed(2)}) scale(${w.scaleStr})`);
        w.el.classList.add("in");
        w.el.classList.remove("walk");
        w.moving = false;
        continue;
      }
      const p = easeWalk(t);
      const x = w.sx + (w.tx - w.sx) * p;
      const y = w.sy + (w.ty - w.sy) * p;
      w.el.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${w.scaleStr})`);
      if (!w.started) {
        w.started = true;
        w.el.classList.add("in", "walk");
      }
      anyActive = true;
    }
    sidePieRaf = anyActive ? requestAnimationFrame(tickSideWalkers) : 0;
  }

  function renderSidePie(cfg, immediate = false) {
    if (sidePieRaf) {
      cancelAnimationFrame(sidePieRaf);
      sidePieRaf = 0;
    }
    if (sidePieClearTimer) {
      clearTimeout(sidePieClearTimer);
      sidePieClearTimer = 0;
    }
    sideWalkers = [];
    if (!stageSidePie) return;
    if (!cfg || !cfg.item) {
      stageSidePie.classList.remove("show");
      if (immediate || !stageSidePie.innerHTML) {
        stageSidePie.innerHTML = "";
        stage.classList.remove("has-side-pie");
      } else {
        sidePieClearTimer = window.setTimeout(() => {
          sidePieClearTimer = 0;
          if (!stageSidePie.classList.contains("show")) {
            stageSidePie.innerHTML = "";
            stage.classList.remove("has-side-pie");
          }
        }, 480);
      }
      return;
    }
    const [label, value, colorKey, countText, pctText] = cfg.item;
    const maxVal = cfg.max || 100;
    const frac = Math.max(0, Math.min(1, value / maxVal));
    const activeCount = Math.round(frac * 100);
    const activeFill = `url(#pg-${PERSON_GRADS[colorKey] ? colorKey : "c"})`;
    const activeHair = `var(--${PERSON_GRADS[colorKey] ? colorKey : "c"}-dk)`;
    const instant = reducedMotion.matches;
    const ariaVal = countText ? `${countText} (${pctText})` : pctText;

    // Mirror the exact 9-row vertical bottom-up geometry & 14.96x24.93 icon scale of Plan to stay / Uncertain or leaving
    const maxRows = 9;
    const stepX = 15.6;
    const stepY = 27.5;
    const cols = Math.max(1, Math.ceil(activeCount / maxRows));
    const rows = Math.ceil(activeCount / cols);
    const vbW = (cols - 1) * stepX + 15;
    const iconScale = 14.96 / 24;
    const scaleStr = iconScale.toFixed(4);
    const baseY = 304;
    const topPad = baseY - (maxRows - 1) * stepY - 12.5;
    const vbH = baseY + 12.5 - topPad;

    const specs = [];
    let iconsHtml = "";
    for (let j = 0; j < activeCount; j++) {
      const rFromBot = Math.floor(j / cols);
      const cIdx = j % cols;
      const rowCount = rFromBot < rows - 1 ? cols : activeCount - cols * (rows - 1);
      const cx = vbW / 2 + (cIdx - (rowCount - 1) / 2) * stepX;
      const cy = baseY - rFromBot * stepY - topPad;
      const tx = cx - 12 * iconScale;
      const ty = cy - 20 * iconScale;

      // Walk in organically from the right/lower-right edge into exact formation
      const sx = instant ? tx : tx + 62 + Math.random() * 88;
      const sy = instant ? ty : ty + (Math.random() - 0.35) * 46;
      const dx = tx - sx;
      const dy = ty - sy;
      const dist = Math.hypot(dx, dy);
      const speed = 74 + Math.random() * 44;
      const dur = Math.round(Math.max(580, Math.min(1850, (dist / speed) * 1000)));
      const delay = Math.round(Math.random() * 240);
      const strideSec = Math.max(0.32, Math.min(0.56, 0.58 - speed * 0.0022)).toFixed(2);
      const leanDeg = Math.max(-7, Math.min(7, dx * 0.08)).toFixed(1);
      const phase = (-Math.random() * 0.5).toFixed(2);

      specs.push({ sx, sy, tx, ty, dur, delay, scaleStr });
      iconsHtml +=
        `<g class="sp-ic${instant ? " in" : ""}" transform="translate(${sx.toFixed(2)} ${sy.toFixed(2)}) scale(${scaleStr})" style="--step:${strideSec}s;--lean:${leanDeg}deg;--ph:${phase}s">` +
        `<g class="sp-lean">` +
        `<ellipse class="p-shad" cx="12" cy="39.2" rx="5.5" ry="1.35" fill="#252c42" opacity="0.16"/>` +
        buildPersonInner(j + 17) +
        `</g>` +
        `</g>`;
    }

    const valLine = countText ? `${countText}${pctText ? ` (${pctText})` : ""}` : pctText;
    const valCol = PERSON_GRADS[colorKey] ? `var(--${colorKey}-tx)` : "var(--c-tx)";

    stageSidePie.innerHTML =
      `<div class="side-grp" role="group" aria-label="${label}: ${ariaVal}" style="--sp-fill:${activeFill};--sp-hair:${activeHair}">` +
      `<svg class="side-ppl-svg" viewBox="0 0 ${vbW.toFixed(1)} ${vbH.toFixed(1)}" aria-hidden="true">${iconsHtml}</svg>` +
      `<div class="gl side-gl">${label}<b style="color:${valCol}">${valLine}</b></div>` +
      `</div>`;

    stage.classList.add("has-side-pie");
    stageSidePie.classList.add("show");
    syncStageSize();

    if (!instant) {
      const els = stageSidePie.querySelectorAll(".sp-ic");
      const now = performance.now() + 30;
      sideWalkers = specs.map((sp, idx) => ({
        el: els[idx],
        sx: sp.sx,
        sy: sp.sy,
        tx: sp.tx,
        ty: sp.ty,
        scaleStr: sp.scaleStr,
        startAt: now + sp.delay,
        dur: sp.dur,
        started: false,
        moving: Boolean(els[idx])
      }));
      sidePieRaf = requestAnimationFrame(tickSideWalkers);
    }
  }

  function show(i) {
    sel = null;
    stopPieAnim();
    const s = S[i];
    const nextShowsStage = !s.globe && !s.univ && !s.hero && !s.pie && !s.bars;
    if (!s.sidePie) renderSidePie(null, nextShowsStage);
    if (!s.hurdleProps) clearHurdleProps();
    if (s.map !== "dots") renderMapRank(false);
    legend.classList.remove("has-title", "fade-out");
    stage.classList.remove("has-map-title");

    if (s.globe) {
      stopAllWalkers();
      stopUniv();
      renderFlag(null);
      renderIllust(null);
      renderScene(null);
      renderMapInfo(null);
      stage.classList.remove("hide");
      stage.classList.add("fade-out");
      bars.classList.remove("show", "cmp", "scale-track", "pie-single", "shift-l", "shift-r");
      startGlobe();
      return;
    }

    stopGlobe();
    const wasStageHidden = stage.classList.contains("hide") || stage.classList.contains("fade-out");
    stage.classList.remove("fade-out");

    if (s.univ) {
      stopAllWalkers();
      renderFlag(null);
      renderIllust(null);
      renderScene(null);
      renderMapInfo(null);
      stage.classList.remove("hide");
      stage.classList.add("fade-out");
      bars.classList.remove("show", "cmp", "scale-track", "pie-single", "shift-l", "shift-r");
      uZoneFilter = null;
      renderUnivLegend();
      startUniv(true);
      return;
    }

    stopUniv();

    if (s.hero) {
      stopAllWalkers();
      renderMapInfo(null);
      stage.classList.remove("hide");
      stage.classList.add("fade-out");
      bars.classList.remove("show", "cmp", "scale-track", "pie-single", "shift-l", "shift-r");
      legend.classList.add("fade-out");
      return;
    }

    if (s.pie) {
      stopAllWalkers();
      renderFlag(null);
      renderIllust(null);
      renderScene(null);
      renderMapInfo(null);
      stage.classList.remove("hide");
      stage.classList.add("fade-out");
      bars.classList.remove("cmp", "scale-track", "shift-l", "shift-r");
      bars.classList.add("show", "pie-single");
      const p = s.pie;
      const total = p.slices.reduce((sum, sl) => sum + sl[1], 0) || 100;
      const cx = 230;
      const cy = 148;
      const R = 80;

      // Balanced orbiting pill badges & graceful curved dashed arrows around the centered pie
      const CALLOUTS = [
        // 0: Home friends (upper-right)
        { px: 342, py: 42, pw: 106, sx: 338, sy: 54, qx: 317, qy: 66, tx: 306, ty: 97 },
        // 1: Hobby clubs (lower-right)
        { px: 340, py: 230, pw: 100, sx: 336, sy: 240, qx: 304, qy: 236, tx: 274, ty: 226 },
        // 2: Volunteering (lower-left)
        { px: 20, py: 230, pw: 102, sx: 104, sy: 226, qx: 124, qy: 208, tx: 162, ty: 208 },
        // 3: Religious groups (mid-left)
        { px: 8, py: 74, pw: 118, sx: 128, sy: 86, qx: 141, qy: 92, tx: 151, ty: 104 },
        // 4: Other (top-right arching left-down into top slice)
        { px: 244, py: 8, pw: 74, sx: 240, sy: 20, qx: 206, qy: 22, tx: 209, ty: 60 }
      ];

      let cum = 0;
      const sliceMeta = p.slices.map(([label, val, colorKey, shortCap, fullDesc], idx) => {
        const f0 = cum / total;
        cum += val;
        const f1 = cum / total;
        const a0 = -Math.PI / 2 + f0 * Math.PI * 2;
        const a1 = -Math.PI / 2 + f1 * Math.PI * 2;
        const mid = (a0 + a1) / 2;
        const lr = val < 12 ? 57 : 47;
        return {
          idx,
          label,
          val,
          colorKey,
          shortCap: shortCap || "",
          desc: fullDesc || shortCap || "",
          f0,
          f1,
          a0,
          a1,
          gx1: +(cx + R * 0.92 * Math.cos(a0)).toFixed(1),
          gy1: +(cy + R * 0.92 * Math.sin(a0)).toFixed(1),
          gx2: +(cx + R * 0.92 * Math.cos(a1)).toFixed(1),
          gy2: +(cy + R * 0.92 * Math.sin(a1)).toFixed(1),
          lx: +(cx + lr * Math.cos(mid)).toFixed(1),
          ly: +(cy + lr * Math.sin(mid)).toFixed(1),
          co: CALLOUTS[idx] || CALLOUTS[0]
        };
      });

      const pieDefs =
        "<defs>" +
        `<clipPath id="ps-disc-clip"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>` +
        sliceMeta
          .map((m) => {
            const [c0, c1, c2] = PIE_GRADS[m.colorKey] || PIE_GRADS.n;
            return (
              `<linearGradient id="ps-g-${m.idx}" gradientUnits="userSpaceOnUse" x1="${m.gx1}" y1="${m.gy1}" x2="${m.gx2}" y2="${m.gy2}">` +
              `<stop offset="0%" stop-color="${c0}"/>` +
              `<stop offset="48%" stop-color="${c1}"/>` +
              `<stop offset="100%" stop-color="${c2}"/>` +
              `</linearGradient>`
            );
          })
          .join("") +
        "</defs>";

      const instant = reducedMotion.matches;
      const wedgesHtml = sliceMeta
        .map((m) => {
          const d = instant ? pieWedgePath(cx, cy, R, m.a0, m.a1) : "";
          return (
            `<g class="ps-wedge" data-idx="${m.idx}" aria-label="${m.label}: ${m.val.toFixed(1)}%">` +
            `<path class="ps-path" d="${d}" fill="url(#ps-g-${m.idx})"/>` +
            `</g>`
          );
        })
        .join("");

      const pctLabelsHtml = sliceMeta
        .map((m) => {
          const fontCls = m.val < 12 ? "ps-pct ps-pct-sm" : "ps-pct";
          return `<text class="${fontCls}${instant ? " in" : ""}" data-idx="${m.idx}" x="${m.lx}" y="${m.ly}">${m.val.toFixed(1)}%</text>`;
        })
        .join("");

      const calloutsHtml = sliceMeta
        .map((m) => {
          const { px, py, pw, sx, sy, qx, qy, tx, ty } = m.co;
          const ph = 24;
          const pcx = px + pw / 2;
          const col = C[m.colorKey] || "var(--o)";
          const txCol = C[m.colorKey] ? `var(--${m.colorKey}-tx)` : "var(--mute)";
          const headPts = pieArrowHead(qx, qy, tx, ty);
          const capHtml =
            m.shortCap && m.idx < 4
              ? `<text class="ps-sub" x="${pcx}" y="${py + ph + 12}" fill="${txCol}">${m.shortCap}</text>`
              : "";
          return (
            `<g class="ps-callout${instant ? " in" : ""}" data-idx="${m.idx}" aria-label="${m.label}: ${m.val.toFixed(1)}%">` +
            `<path class="ps-arrow" d="M${sx} ${sy}Q${qx} ${qy} ${tx} ${ty}" stroke="${col}"/>` +
            `<polygon class="ps-head" points="${headPts}" fill="${col}"/>` +
            `<rect class="ps-pill-sh" x="${px}" y="${py + 2.5}" width="${pw}" height="${ph}" rx="12" fill="#252c42" opacity="0.14"/>` +
            `<rect class="ps-pill" x="${px}" y="${py}" width="${pw}" height="${ph}" rx="12" fill="${col}"/>` +
            `<text class="ps-pill-tx" x="${pcx}" y="${py + ph / 2 + 0.5}">${m.label}</text>` +
            capHtml +
            `</g>`
          );
        })
        .join("");

      bars.innerHTML =
        `<div class="ps-wrap">` +
        `<svg class="ps-svg" viewBox="0 0 460 286" role="img" aria-label="${p.title || "Pie chart"}">` +
        pieDefs +
        `<g class="ps-disc">` +
        `<circle cx="${cx}" cy="${cy + 7}" r="${R + 14}" fill="url(#ps-disc-shad)" pointer-events="none"/>` +
        `<g clip-path="url(#ps-disc-clip)">` +
        `<circle class="pie-bg" cx="${cx}" cy="${cy}" r="${R}"/>` +
        wedgesHtml +
        `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#pie-stipple)" pointer-events="none"/>` +
        `</g>` +
        pctLabelsHtml +
        `</g>` +
        calloutsHtml +
        `</svg>` +
        `<p class="ps-detail" id="psDetail"></p>` +
        `</div>`;

      const detailEl = bars.querySelector("#psDetail");
      const wedgeEls = [...bars.querySelectorAll(".ps-wedge")];
      const pathEls = wedgeEls.map((g) => g.querySelector(".ps-path"));
      const pctEls = [...bars.querySelectorAll(".ps-pct")];
      const calloutEls = [...bars.querySelectorAll(".ps-callout")];

      const setSliceFocus = (idx) => {
        wedgeEls.forEach((g) => {
          const isOn = idx !== null && Number(g.dataset.idx) === idx;
          g.classList.toggle("on", isOn);
          g.classList.toggle("dim", idx !== null && !isOn);
        });
        pctEls.forEach((el) => {
          const isOn = idx !== null && Number(el.dataset.idx) === idx;
          el.classList.toggle("dim", idx !== null && !isOn);
        });
        calloutEls.forEach((g) => {
          const isOn = idx !== null && Number(g.dataset.idx) === idx;
          g.classList.toggle("on", isOn);
          g.classList.toggle("dim", idx !== null && !isOn);
        });
        if (detailEl) {
          const m = idx !== null ? sliceMeta[idx] : null;
          if (m) {
            const txColor = C[m.colorKey] ? `var(--${m.colorKey}-tx)` : "var(--mute)";
            detailEl.textContent = m.desc;
            detailEl.style.color = txColor;
          } else {
            detailEl.textContent = "";
          }
        }
      };

      [...wedgeEls, ...calloutEls].forEach((el) => {
        const idx = Number(el.dataset.idx);
        el.addEventListener("pointerenter", () => setSliceFocus(idx));
        el.addEventListener("pointerleave", () => setSliceFocus(null));
      });
      const psWrap = bars.querySelector(".ps-wrap");
      if (psWrap) {
        psWrap.addEventListener("pointerleave", () => setSliceFocus(null));
      }

      const hasPieTitle = Boolean(p.title);
      legend.classList.toggle("has-title", hasPieTitle);
      legend.innerHTML = hasPieTitle
        ? `<span class="lg-title">${p.title}</span><span class="cap2">${p.cap}</span>`
        : `<span class="cap">${p.cap}</span>`;

      if (!instant) {
        let startAt = 0;
        const dur = 780;
        const tickSinglePie = (now) => {
          if (!startAt) startAt = now;
          const t = Math.max(0, Math.min(1, (now - startAt) / dur));
          const ease = 1 - Math.pow(1 - t, 3);
          sliceMeta.forEach((m, idx) => {
            const a0 = -Math.PI / 2 + m.f0 * ease * Math.PI * 2;
            const a1 = -Math.PI / 2 + m.f1 * ease * Math.PI * 2;
            if (pathEls[idx]) pathEls[idx].setAttribute("d", pieWedgePath(cx, cy, R, a0, a1));
          });
          if (t >= 0.65) {
            pctEls.forEach((el) => el.classList.add("in"));
            calloutEls.forEach((el) => el.classList.add("in"));
          }
          if (t < 1) {
            pieRaf = requestAnimationFrame(tickSinglePie);
          } else {
            pieRaf = 0;
          }
        };
        pieRaf = requestAnimationFrame(tickSinglePie);
      }
      return;
    }

    if (s.bars) {
      stopAllWalkers();
      renderFlag(null);
      renderIllust(null);
      renderScene(null);
      renderMapInfo(null);
      stage.classList.remove("hide");
      stage.classList.add("fade-out");
      bars.classList.remove("pie-single");
      bars.classList.add("show");
      const boxOnRight = !s.wide && (s.side ? s.side === "right" : i % 2 === 1);
      bars.classList.toggle("shift-l", boxOnRight);
      bars.classList.toggle("shift-r", !s.wide && !boxOnRight);
      const b = s.bars;
      const isCmp = Boolean(b.base);
      const isScaleTrack = Boolean(b.scaleTrack);
      const scalePct = isCmp ? 80 : 70;
      const basePct = isCmp ? (b.base / b.max) * scalePct : 0;

      bars.classList.toggle("cmp", isCmp);
      bars.classList.toggle("scale-track", isScaleTrack);
      bars.innerHTML =
        b.rows
          .map(([label, value, colorKey, text, desc], idx) => {
            const widthPct = (Math.abs(value) / b.max) * scalePct;
            const fill = C[colorKey] ? `var(--${colorKey}-g)` : colorKey;
            const prevFill = C[colorKey] ? `var(--${colorKey}-dk-g)` : "var(--g)";
            const txColor = C[colorKey] ? `var(--${colorKey}-tx)` : "var(--mute)";
            const SCALE_ICONS = [
              // Overall: clean 4-point sparkle
              '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.4L9.7 6.3L14.6 8L9.7 9.7L8 14.6L6.3 9.7L1.4 8L6.3 6.3Z" fill="currentColor"/></svg>',
              // Education: minimal open book
              '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3.8C4 3.2 6.2 3.5 7.5 4.4V12.6C6.2 11.8 4 11.5 2 12.1ZM14 3.8C12 3.2 9.8 3.5 8.5 4.4V12.6C9.8 11.8 12 11.5 14 12.1Z" fill="currentColor"/></svg>',
              // Welfare: minimal heart
              '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.7L6.9 12.7C3.4 9.6 1.5 7.9 1.5 5.6C1.5 3.8 2.9 2.5 4.7 2.5C5.8 2.5 6.9 3 7.6 3.8L8 4.3L8.4 3.8C9.1 3 10.2 2.5 11.3 2.5C13.1 2.5 14.5 3.8 14.5 5.6C14.5 7.9 12.6 9.6 9.1 12.7Z" fill="currentColor"/></svg>',
              // Safety: minimal shield
              '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5L13.4 3.7V7.6C13.4 10.9 11.1 13.5 8 14.6C4.9 13.5 2.6 10.9 2.6 7.6V3.7Z" fill="currentColor"/></svg>'
            ];
            let trackHtml;
            let labHtml = `<span class="lab">${label}</span>`;
            if (isCmp) {
              const slotPct = Math.max(widthPct, basePct);
              const curInSlot = (widthPct / slotPct) * 100;
              const prevInSlot = (basePct / slotPct) * 100;
              const isShrink = value < b.base;
              const yrLabels =
                idx === 0
                  ? `<span class="cmp-yr" style="left:${(prevInSlot / 2).toFixed(2)}%">2025</span>` +
                  `<span class="cmp-yr" style="left:${((prevInSlot + curInSlot) / 2).toFixed(2)}%">2026</span>`
                  : "";
              const cmpSitKey = PERSON_GRADS[colorKey] ? colorKey : "o";
              const cmpSitterHtml =
                idx === 0
                  ? `<span class="bar-sitter" style="left:${(prevInSlot * 0.78).toFixed(1)}%;--sit-fill:url(#pf-${cmpSitKey});--sit-hair:var(--${cmpSitKey}-dk)" aria-hidden="true">` +
                  `<svg viewBox="0 0 24 40">` +
                  `<ellipse cx="12" cy="28.6" rx="7.2" ry="1.6" fill="#252c42" opacity="0.16"/>` +
                  buildPersonInner(23) +
                  `</svg></span>`
                  : "";
              trackHtml =
                `<div class="track track-cmp">` +
                `<div class="bar-slot${isShrink ? " shrink" : ""}" style="width:${slotPct}%">` +
                yrLabels +
                cmpSitterHtml +
                `<div class="bar" data-w="${curInSlot}" style="background:${fill}"></div>` +
                `<div class="bar bar-prev" data-w="${prevInSlot}" style="background:${prevFill}"></div>` +
                `</div>` +
                `<b class="val">${text || value.toLocaleString(UI.locale)}</b>` +
                `</div>`;
            } else if (isScaleTrack) {
              const pct100 = Math.max(0, Math.min(100, (Math.abs(value) / b.max) * 100));
              const sitKey = PERSON_GRADS[colorKey] ? colorKey : "u";
              const sitFill = `url(#pf-${sitKey})`;
              const sitHair = `var(--${sitKey}-dk)`;
              const pillCol = C[colorKey] || "var(--u)";
              const iconSvg = SCALE_ICONS[idx % SCALE_ICONS.length];
              labHtml = `<span class="lab lab-badge-col"><span class="bar-pill" style="--bp-col:${pillCol}">${iconSvg}<span>${label}</span></span></span>`;
              const sitterHtml =
                idx === 0
                  ? `<span class="bar-sitter" style="left:${Math.max(14, pct100 - 11).toFixed(1)}%;--sit-fill:${sitFill};--sit-hair:${sitHair}" aria-hidden="true">` +
                  `<svg viewBox="0 0 24 40">` +
                  `<ellipse cx="12" cy="28.6" rx="7.2" ry="1.6" fill="#252c42" opacity="0.16"/>` +
                  buildPersonInner(11) +
                  `</svg></span>`
                  : "";
              const railBg = `color-mix(in srgb, ${pillCol} 13%, rgba(255, 255, 255, 0.7))`;
              trackHtml =
                `<div class="track track-rail">` +
                `<div class="bar-rail-wrap">${sitterHtml}<div class="bar-rail" style="background:${railBg}"><div class="bar" data-w="${pct100.toFixed(2)}" style="background:${prevFill}"></div></div></div>` +
                `<b class="val" style="color:${txColor}">${text || value.toLocaleString(UI.locale)}</b>` +
                `</div>`;
            } else {
              trackHtml =
                `<div class="track">` +
                `<div class="bar" data-w="${widthPct}" style="background:${fill}"></div>` +
                `<b class="val">${text || value.toLocaleString(UI.locale)}</b>` +
                `</div>`;
            }
            if (desc) {
              return (
                `<div class="row has-desc">` +
                labHtml +
                `<div class="track-col">${trackHtml}<span class="bd-out" style="color:${txColor}">${desc}</span></div>` +
                `</div>`
              );
            }
            return `<div class="row">${labHtml}${trackHtml}</div>`;
          })
          .join("");
      const hasBarTitle = Boolean(b.title);
      legend.classList.toggle("has-title", hasBarTitle);
      legend.innerHTML = hasBarTitle
        ? `<span class="lg-title">${b.title}</span>` +
        (b.lg ? b.lg.map(([k, n]) => `<span><i style="background:${C[k]}"></i>${n}</span>`).join("") : "") +
        `<span class="cap2">${b.cap}</span>`
        : b.lg
          ? b.lg.map(([k, n]) => `<span><i style="background:${C[k]}"></i>${n}</span>`).join("") +
          `<span class="cap2">${b.cap}</span>`
          : `<span class="cap">${b.cap}</span>`;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          bars.querySelectorAll(".bar").forEach((x) => {
            x.style.width = `${x.dataset.w}%`;
          });
        })
      );
      return;
    }

    if (stage.classList.contains("hide")) {
      stage.classList.remove("hide");
    }
    bars.classList.remove("show", "cmp", "scale-track", "pie-single", "shift-l", "shift-r");
    const stageCanShift = !s.wide && !s.map && s.scene !== "walkways";
    const stageBoxRight = stageCanShift && (s.side ? s.side === "right" : i % 2 === 1);
    stage.classList.toggle("shift-l", stageBoxRight && !s.sidePie);
    stage.classList.toggle("shift-r", stageCanShift && !stageBoxRight && !s.sidePie);
    stage.classList.toggle("on-map", Boolean(s.map));
    renderFlag(s.flag);
    renderIllust(s.illust);
    renderScene(s.scene);
    renderSidePie(s.sidePie);
    renderMapRank(s.map === "dots");
    if (stageW <= 10 || stageH <= 10) syncStageSize();

    const wasAliveWalkways = walkwayLifeActive && s.scene === "walkways" && Boolean(s.alive) && !reducedMotion.matches;
    const wasOnWalkways = dots.every((d) => typeof d._wDeck === "number") && !stage.classList.contains("on-map");
    if (!wasAliveWalkways) {
      stopWalkwayLife();
    }
    if (s.scene !== "walkways") {
      dots.forEach((d) => {
        d._wDeck = undefined;
        d._wT = undefined;
      });
    }

    const fade = Boolean(s.map) && s.map !== "dots" && s.map !== "women";
    const L = fade ? { P: [], Lb: [] } : layout(s);
    const pct = (x, y) => [((x + 60) / 440) * 100, (y / 379) * 100];

    const slots = [];
    if (!fade) {
      if (s.map) {
        for (let j = 0; j < dots.length; j++) {
          const q = L.P[j] || [160, 190, 1];
          const [x, y] = pct(q[0], q[1]);
          const prov = q[3] || "";
          slots.push({ x, y, s: q[2], key: q[4] || dotsRegionKey(prov), prov });
        }
      } else if (s.scene === "walkways") {
        const keys = getWalkwayColors(s);
        for (let j = 0; j < dots.length; j++) {
          const q = L.P[j] || [160, 190, 1];
          const [x, y] = pct(q[0], q[1]);
          slots.push({ x, y, s: q[2], key: keys[j] || "o", prov: "", deck: q[4], t: q[5] });
        }
      } else {
        let j = 0;
        s.a.forEach(([key, n]) => {
          for (let c = 0; c < n && j < dots.length; c++, j++) {
            const q = L.P[j] || [160, 190, 1];
            const [x, y] = pct(q[0], q[1]);
            slots.push({ x, y, s: q[2], key, prov: "" });
          }
        });
      }
    }

    // If transitioning directly between walkway steps (already alive or standing -> alive),
    // keep every person right where they are so the living promenade continues uninterrupted!
    const keepInPlaceAlive = Boolean(s.alive && (wasAliveWalkways || wasOnWalkways) && !reducedMotion.matches);
    const snapForAliveWalkways = Boolean(s.alive && s.scene === "walkways" && !keepInPlaceAlive && !reducedMotion.matches);

    // Preserve each person's color/country identity so icons physically walk to their new group position
    // On gender steps (Men/Women split & gender map), ensure all blue Men slots strictly receive short-haired icons
    const isGenderStep =
      s.map === "women" || (Array.isArray(s.a) && s.a.length === 2 && s.a[0][0] === "v" && s.a[1][0] === "c");
    const assigned = new Map();
    if (!fade && !keepInPlaceAlive && slots.length === dots.length) {
      if (isGenderStep) {
        const menSlots = slots.filter((sl) => sl.key === "c").sort((a, b) => a.y - b.y || a.x - b.x);
        const womenSlots = slots.filter((sl) => sl.key !== "c").sort((a, b) => a.y - b.y || a.x - b.x);
        const shortDots = dots.filter((d) => d._shortHair);
        const longDots = dots.filter((d) => !d._shortHair);
        // Prefer short-haired dots already nearest to the Men group so walking paths stay crisp
        const mCx = menSlots.length ? menSlots.reduce((a, p) => a + p.x, 0) / menSlots.length : 50;
        const mCy = menSlots.length ? menSlots.reduce((a, p) => a + p.y, 0) / menSlots.length : 50;
        shortDots.sort(
          (a, b) =>
            (a.dataset.k === "c" ? 0 : 1) - (b.dataset.k === "c" ? 0 : 1) ||
            Math.hypot(a._x - mCx, a._y - mCy) - Math.hypot(b._x - mCx, b._y - mCy)
        );
        const pickedMen = shortDots.slice(0, menSlots.length).sort((a, b) => a._y - b._y || a._x - b._x);
        for (let t = 0; t < pickedMen.length; t++) {
          assigned.set(pickedMen[t], menSlots[t]);
        }
        const remWomen = [...longDots, ...shortDots.slice(menSlots.length)].sort((a, b) => a._y - b._y || a._x - b._x);
        for (let t = 0; t < womenSlots.length && t < remWomen.length; t++) {
          assigned.set(remWomen[t], womenSlots[t]);
        }
      } else {
        const dotBuckets = {};
        const slotBuckets = {};
        dots.forEach((d) => {
          const k = d.dataset.k || "n";
          (dotBuckets[k] || (dotBuckets[k] = [])).push(d);
        });
        slots.forEach((sl) => {
          (slotBuckets[sl.key] || (slotBuckets[sl.key] = [])).push(sl);
        });

        const freeDots = [];
        const freeSlots = [];
        const allKeys = new Set([...Object.keys(dotBuckets), ...Object.keys(slotBuckets)]);

        allKeys.forEach((k) => {
          const ds = dotBuckets[k] || [];
          const ss = slotBuckets[k] || [];
          const m = Math.min(ds.length, ss.length);
          if (m > 0) {
            if (ds.length > m) {
              const cx = ss.reduce((a, p) => a + p.x, 0) / ss.length;
              const cy = ss.reduce((a, p) => a + p.y, 0) / ss.length;
              ds.sort((a, b) => Math.hypot(a._x - cx, a._y - cy) - Math.hypot(b._x - cx, b._y - cy));
            }
            const keepDots = ds.slice(0, m).sort((a, b) => a._y - b._y || a._x - b._x);
            const keepSlots = ss.slice(0, m).sort((a, b) => a.y - b.y || a.x - b.x);
            for (let t = 0; t < m; t++) {
              assigned.set(keepDots[t], keepSlots[t]);
            }
          }
          for (let t = m; t < ds.length; t++) freeDots.push(ds[t]);
          for (let t = m; t < ss.length; t++) freeSlots.push(ss[t]);
        });

        freeSlots.forEach((sl) => {
          let bestIdx = 0;
          let bestDist = Infinity;
          for (let idx = 0; idx < freeDots.length; idx++) {
            const d = freeDots[idx];
            const dist = Math.hypot(d._x - sl.x, d._y - sl.y);
            if (dist < bestDist) {
              bestDist = dist;
              bestIdx = idx;
            }
          }
          const picked = freeDots.splice(bestIdx, 1)[0];
          if (picked) assigned.set(picked, sl);
        });
      }
    }

    const now = performance.now();
    const instant = reducedMotion.matches;
    let anyMoving = false;

    dots.forEach((d, j) => {
      if (!fade) {
        if (keepInPlaceAlive) {
          d._moving = false;
          d.classList.remove("off", "dim");
          return;
        }
        const sl = assigned.get(d) || (j < slots.length ? slots[j] : null);
        if (!sl) {
          d._moving = false;
          d.classList.remove("walk");
          clearIdle(d);
          d.classList.add("off");
          return;
        }
        const { x, y } = sl;
        d.style.setProperty("--s", sl.s);
        d.style.color = C[sl.key];
        d.dataset.k = sl.key;
        d.dataset.prov = sl.prov;
        if (s.scene === "walkways" && typeof sl.deck === "number") {
          d._wDeck = sl.deck;
          d._wT = sl.t;
        }
        if (s.map) d.classList.remove("dim");

        if (d._dragging) {
          d._tx = x;
          d._ty = y;
          return;
        }

        // When entering a Seoul Survey person-icon step from a hidden stage, walk icons smoothly into formation
        if ((s.sidePie || s.walkIn) && wasStageHidden && !instant) {
          d._x = s.sidePie ? x - (18 + Math.random() * 26) : x + (Math.random() - 0.5) * 30;
          d._y = s.sidePie ? y + (Math.random() - 0.35) * 24 : y + 18 + Math.random() * 24;
          placeDot(d);
        }

        const dx = x - d._x;
        const dy = y - d._y;
        const dist = Math.hypot(dx, dy);

        if (instant || snapForAliveWalkways || dist < 0.3) {
          d._x = x;
          d._y = y;
          d._tx = x;
          d._ty = y;
          d._moving = false;
          placeDot(d);
          d.classList.remove("walk");
        } else {
          // Slight per-move speed variation around each person's natural pace
          const speed = d._speed * (0.88 + Math.random() * 0.24);
          const dur = Math.round(Math.max(240, Math.min(2800, (dist / speed) * 1000)));
          const delay = Math.round(Math.random() * 160 * Math.min(1, dist / 15));

          // Match leg stride cadence to actual walking speed
          const strideSec = Math.max(0.3, Math.min(0.6, 0.62 - speed * 0.007)).toFixed(2);
          const leanDeg = Math.abs(dx) < 1.5 ? 0 : Math.max(-7, Math.min(7, dx * 0.28)).toFixed(1);

          d.style.setProperty("--step", `${strideSec}s`);
          d.style.setProperty("--lean", `${leanDeg}deg`);

          d._sx = d._x;
          d._sy = d._y;
          d._tx = x;
          d._ty = y;
          d._startAt = now + delay;
          d._dur = dur;
          d._moving = true;
          clearIdle(d);

          // Only turn on .walk immediately if there is no start delay
          d.classList.toggle("walk", delay === 0);
          anyMoving = true;
        }
      } else {
        d._moving = false;
        d.classList.remove("walk");
        clearIdle(d);
      }

      d.classList.toggle("off", fade);
    });

    if (anyMoving && !walkRaf) {
      walkRaf = requestAnimationFrame(tickWalkers);
    } else if (!anyMoving && walkRaf) {
      cancelAnimationFrame(walkRaf);
      walkRaf = 0;
    }

    if (s.alive && !fade && !wasAliveWalkways) {
      startWalkwayLife();
    }

    if (s.hurdleProps) {
      applyHurdleProps(true);
    }

    labs.forEach((el, j) => {
      const t = L.Lb[j];
      if (t) {
        const [x, y] = pct(t[0], t[1]);
        el.style.left = `${x}%`;
        el.style.top = `${y}%`;
        const valText =
          s.customVals && s.customVals[j]
            ? s.customVals[j]
            : s.flag
              ? UI.per100(t[3])
              : s.scale
                ? UI.surveyCount((t[3] * s.scale).toLocaleString(UI.locale), t[3])
                : t[3];
        const numStyle = (s.sidePie || s.colorVals) && t[4] ? ` style="color:var(--${t[4]}-tx)"` : "";
        const descHtml = s.subDescs && s.subDescs[j] ? `<small class="gl-sub">${s.subDescs[j]}</small>` : "";
        el.innerHTML = t.length > 3 ? `${t[2]}<b${numStyle}>${valText}</b>${descHtml}` : t[2];
        el.style.opacity = 1;
      } else {
        el.style.opacity = 0;
      }
    });

    mapEl.classList.toggle("show", Boolean(s.map));
    if (s.map) {
      drawMap(s.map);
      return;
    }
    renderMapInfo(null);

    const hasUnderLabels = L.Lb.length > 0;
    legend.classList.toggle("has-title", Boolean(s.title));
    legend.innerHTML =
      (s.title ? `<span class="lg-title">${s.title}</span>` : "") +
      (hasUnderLabels
        ? ""
        : s.lg
          .map(
            ([key, name]) =>
              `<button type="button" data-k="${key}" aria-pressed="false"><i style="background:${C[key]}"></i>${name}</button>`
          )
          .join("")) +
      (s.cap ? `<span class="cap2">${s.cap}</span>` : "");

    legend.querySelectorAll("button[data-k]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sel = sel === btn.dataset.k ? null : btn.dataset.k;
        dim();
      });
    });

    dim();
  }

  /* ========================================================================
     Section 1: Timeline Bar Chart & 2010-2026 Nationality Line Race
     ======================================================================== */
  TS.forEach((s, i) => {
    const el = document.createElement("section");
    el.className = "step";
    el.dataset.i = i;
    el.dataset.g = "2";
    el.innerHTML = `<div class="box"><h2>${s.h}</h2><p>${s.t}</p></div>`;
    st2.appendChild(el);
  });

  const CW = 600;
  const CH = 330;
  const CL = 8;
  const CB = 30;
  const CT = 26;
  const SP = (CW - 2 * CL) / TOT.length;
  const BW = 15;
  const MAXV = 320000;
  const SC = (CH - CB - CT) / MAXV;

  let barSvg =
    "<defs>" +
    '<linearGradient id="bg-c" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#3c7ad4"/><stop offset="56%" stop-color="#68aef0"/><stop offset="100%" stop-color="#9cd4f8"/></linearGradient>' +
    '<linearGradient id="bg-l" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#e36f38"/><stop offset="56%" stop-color="#f49c4e"/><stop offset="100%" stop-color="#fcd07e"/></linearGradient>' +
    '<linearGradient id="bg-u" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#2b8e84"/><stop offset="56%" stop-color="#52bfaa"/><stop offset="100%" stop-color="#a6e0ba"/></linearGradient>' +
    '<linearGradient id="bg-o" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#6e59c4"/><stop offset="56%" stop-color="#9b89e3"/><stop offset="100%" stop-color="#dcb0e6"/></linearGradient>' +
    '<linearGradient id="bg-v" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#d95674"/><stop offset="56%" stop-color="#f08398"/><stop offset="100%" stop-color="#f9b5b0"/></linearGradient>' +
    "</defs>";
  TOT.forEach((v, i) => {
    const y = 1999 + i;
    const x = CL + i * SP + (SP - BW) / 2;
    const h = v * SC;
    const top = CH - CB - h;
    barSvg += `<rect class="seg" data-y="${y}" x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${BW}" height="${h.toFixed(1)}" rx="3" fill="url(#bg-o)" opacity="0"/>`;
  });

  TOT.forEach((_, i) => {
    barSvg += `<rect class="hy" data-y="${1999 + i}" x="${(CL + i * SP).toFixed(1)}" y="${CT}" width="${SP.toFixed(1)}" height="${CH - CB - CT}" fill="transparent"/>`;
  });

  [1999, 2005, 2010, 2015, 2020, 2026].forEach((y) => {
    barSvg += `<text x="${(CL + (y - 1999) * SP + SP / 2).toFixed(1)}" y="${CH - 10}" text-anchor="middle">${y}</text>`;
  });

  barSvg += `<text class="tv" id="tv" text-anchor="middle" x="0" y="0"></text>`;
  sg.innerHTML = barSvg;

  const segEls = [...sg.querySelectorAll(".seg")];
  const tv = document.getElementById("tv");
  let cur2 = null;

  const YR = Object.keys(NY).map(Number).sort((a, b) => a - b);
  const MAX_I = YR.length - 1;
  const LC = { c: "#4e90e0", v: "#e56a82", u: "#3aa896", o: "#8c78d6" };
  const LS = UI.lineSeries;
  const KO = ["c", "v", "u", "o"];

  const SER = {
    c: YR.map((y) => NY[y][0]),
    v: YR.map((y) => NY[y][1]),
    u: YR.map((y) => NY[y][2]),
    o: YR.map((y) => NY[y][3] + NY[y][4])
  };

  const X0 = 46;
  const XW = 600 - 46 - 118;
  const Y1 = 298;
  const YH = 276;
  const X = (i) => X0 + (i * XW) / MAX_I;
  const Y = (v) => Y1 - (v / 120000) * YH;

  const LC_SOFT = { c: "#a6cdf7", v: "#f7b4c4", u: "#92dbc9", o: "#cbc0f2" };

  // Monotone-damped Catmull-Rom evaluator for graceful, kink-free shooting-star arcs
  function evalSmooth(series, t) {
    const maxI = series.length - 1;
    const tc = Math.max(0, Math.min(maxI, t));
    const i = Math.min(maxI - 1, Math.floor(tc));
    const u = tc - i;
    const y0 = series[Math.max(0, i - 1)];
    const y1 = series[i];
    const y2 = series[i + 1];
    const y3 = series[Math.min(maxI, i + 2)];
    let m1 = i === 0 ? y2 - y1 : (y2 - y0) * 0.5;
    let m2 = i + 1 === maxI ? y2 - y1 : (y3 - y1) * 0.5;
    // Gently damp tangents so curves never overshoot flat plateaus
    const d = y2 - y1;
    if (d === 0) {
      m1 = 0;
      m2 = 0;
    } else {
      if (m1 * d < 0) m1 = 0;
      if (m2 * d < 0) m2 = 0;
      const cap = Math.abs(d) * 1.4;
      m1 = Math.max(-cap, Math.min(cap, m1));
      m2 = Math.max(-cap, Math.min(cap, m2));
    }
    const u2 = u * u;
    const u3 = u2 * u;
    return (
      (2 * u3 - 3 * u2 + 1) * y1 +
      (u3 - 2 * u2 + u) * m1 +
      (-2 * u3 + 3 * u2) * y2 +
      (u3 - u2) * m2
    );
  }

  function buildCometPath(series, tStart, tEnd) {
    if (tEnd <= tStart + 0.002) {
      const px = X(tEnd).toFixed(1);
      const py = Y(evalSmooth(series, tEnd)).toFixed(1);
      return `M${px},${py}l0.1,0`;
    }
    const steps = Math.max(2, Math.ceil((tEnd - tStart) * 5));
    let d = "";
    for (let s = 0; s <= steps; s++) {
      const t = tStart + ((tEnd - tStart) * s) / steps;
      const px = X(t).toFixed(1);
      const py = Y(evalSmooth(series, t)).toFixed(1);
      d += (s === 0 ? "M" : "L") + `${px},${py}`;
    }
    return d;
  }

  (function buildLineChart() {
    let defs = "<defs>";

    KO.forEach((k) => {
      defs +=
        `<linearGradient id="sg-${k}" gradientUnits="userSpaceOnUse" x1="${X(0)}" y1="${Y(SER[k][0])}" x2="${X(MAX_I)}" y2="${Y(SER[k][MAX_I])}">` +
        `<stop offset="0%" stop-color="${LC_SOFT[k]}" stop-opacity="0.14"/>` +
        `<stop offset="48%" stop-color="${LC_SOFT[k]}" stop-opacity="0.58"/>` +
        `<stop offset="86%" stop-color="${LC[k]}" stop-opacity="0.94"/>` +
        `<stop offset="100%" stop-color="${LC[k]}" stop-opacity="1"/>` +
        `</linearGradient>`;
    });
    defs += "</defs>";

    let h = defs + `<text id="yr" x="${X0 + 12}" y="76">${YR[0]}</text>`;
    [0, 40000, 80000, 120000].forEach((v) => {
      h +=
        `<line class="gridl" x1="${X0}" x2="${X0 + XW}" y1="${Y(v)}" y2="${Y(v)}"/>` +
        `<text x="${X0 - 8}" y="${Y(v) + 4}" text-anchor="end">${v ? `${v / 1000}k` : "0"}</text>`;
    });

    const axisYears = [2010, 2012, 2014, 2016, 2018, 2020, 2022, 2024, 2026].filter((y) => NY[y]);
    axisYears.forEach((y) => {
      const i = YR.indexOf(y);
      h += `<text x="${X(i).toFixed(1)}" y="318" text-anchor="middle">${y}</text>`;
    });

    ["o", "u", "c", "v"].forEach((k, idx) => {
      const fullPath = buildCometPath(SER[k], 0, MAX_I);
      const last = SER[k][MAX_I];
      const d1 = `${(idx * 0.35).toFixed(2)}s`;
      const d2 = `${(idx * 0.35 + 0.55).toFixed(2)}s`;
      const d3 = `${(idx * 0.35 + 1.1).toFixed(2)}s`;
      const d4 = `${(idx * 0.35 + 1.6).toFixed(2)}s`;
      h +=
        `<g class="lg" data-k="${k}">` +
        `<path class="ln-glow" d="${fullPath}" stroke="url(#sg-${k})" fill="none" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.22"/>` +
        `<path class="ln" d="${fullPath}" stroke="url(#sg-${k})" fill="none" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<circle class="sp sp1" style="animation-delay:${d1}" cx="${X(MAX_I)}" cy="${Y(last)}" r="2" fill="${LC[k]}" opacity="0"/>` +
        `<circle class="sp sp2" style="animation-delay:${d2}" cx="${X(MAX_I)}" cy="${Y(last)}" r="1.5" fill="${LC_SOFT[k]}" opacity="0"/>` +
        `<circle class="sp sp3" style="animation-delay:${d3}" cx="${X(MAX_I)}" cy="${Y(last)}" r="1.3" fill="${LC[k]}" opacity="0"/>` +
        `<circle class="sp sp4" style="animation-delay:${d4}" cx="${X(MAX_I)}" cy="${Y(last)}" r="1" fill="${LC_SOFT[k]}" opacity="0"/>` +
        `<circle class="ed" cx="${X(MAX_I)}" cy="${Y(last)}" r="4.5" fill="${LC[k]}"/>` +
        `<text class="el" x="${X(MAX_I) + 11}" y="${Y(last) + 4}">${LS[k]} ${(last / 1000).toFixed(1)}k</text>` +
        `</g>`;
    });

    h +=
      `<line id="gd" y1="22" y2="${Y1}" stroke="var(--mute)" stroke-dasharray="3 3" opacity="0"/>` +
      `<rect id="hit" width="600" height="330" fill="transparent"/>`;
    c2.innerHTML = h;
  })();

  const gd = c2.querySelector("#gd");
  let curR = 0;
  let targetR = 0;
  let raceRaf = 0;

  function race(r) {
    curR = r;
    const labels = [];
    const sparks = [
      [".sp1", MAX_I * 0.028, -4.4, 0.78],
      [".sp2", MAX_I * 0.068, 4.8, 0.62],
      [".sp3", MAX_I * 0.115, -3.6, 0.44],
      [".sp4", MAX_I * 0.165, 3.2, 0.3]
    ];

    KO.forEach((k, ki) => {
      const series = SER[k];
      const hv = evalSmooth(series, r);
      const hx = X(r);
      const hy = Y(hv);

      const g = c2.querySelector(`.lg[data-k="${k}"]`);
      const dStr = buildCometPath(series, 0, r);

      g.querySelector(".ln-glow").setAttribute("d", dStr);
      g.querySelector(".ln").setAttribute("d", dStr);

      // Keep each shooting-star gradient anchored from the 2010 tail to the moving star head
      const grad = c2.querySelector(`#sg-${k}`);
      if (grad) {
        const x1 = X(0);
        const y1 = Y(series[0]);
        grad.setAttribute("x1", x1.toFixed(1));
        grad.setAttribute("y1", y1.toFixed(1));
        grad.setAttribute("x2", (hx + (r < 0.05 ? 1 : 0)).toFixed(1));
        grad.setAttribute("y2", hy.toFixed(1));
      }

      // Trailing stardust sparkles drifting softly behind each shooting star
      sparks.forEach(([selCls, lag, offY, op]) => {
        const sp = g.querySelector(selCls);
        if (!sp) return;
        const st = r - lag;
        if (st <= 0.02) {
          sp.setAttribute("opacity", "0");
          return;
        }
        const sx = X(st);
        const sy = Y(evalSmooth(series, st)) + offY * (ki % 2 === 0 ? 1 : -1);
        sp.setAttribute("cx", sx.toFixed(1));
        sp.setAttribute("cy", sy.toFixed(1));
        sp.setAttribute("opacity", String(op));
      });

      const dot = g.querySelector(".ed");
      if (dot) {
        dot.setAttribute("cx", hx.toFixed(1));
        dot.setAttribute("cy", hy.toFixed(1));
      }
      labels.push({ k, hx, ty: hy + 4, hv, t: g.querySelector(".el") });
    });

    labels.sort((a, b) => a.ty - b.ty);
    for (let i = 1; i < labels.length; i++) {
      if (labels[i].ty - labels[i - 1].ty < 16) {
        labels[i].ty = labels[i - 1].ty + 16;
      }
    }

    labels.forEach((o) => {
      o.t.setAttribute("x", (o.hx + 11).toFixed(1));
      o.t.setAttribute("y", o.ty.toFixed(1));
      o.t.textContent = `${LS[o.k]} ${(o.hv / 1000).toFixed(1)}k`;
    });

    const yi = Math.min(MAX_I, Math.round(r));
    c2.querySelector("#yr").textContent = String(YR[yi]);
  }

  function tickRace() {
    raceRaf = 0;
    const diff = targetR - curR;
    if (Math.abs(diff) < 0.004) {
      race(targetR);
      return;
    }
    race(curR + diff * 0.14);
    raceRaf = requestAnimationFrame(tickRace);
  }

  function raceAt(a, t) {
    const s = TS[a];
    if (!s || s.mode !== "l") return;
    const nx = TS[a + 1];
    targetR = nx && nx.mode === "l" ? s.yr + (nx.yr - s.yr) * t : s.yr;
    if (reducedMotion.matches) {
      race(targetR);
      return;
    }
    if (!raceRaf) raceRaf = requestAnimationFrame(tickRace);
  }

  const periodSteps = TS.filter((s) => s.mode === "t");
  const periodStepFor = (y) => periodSteps.find((s) => y >= s.from && y <= s.lim);
  const periodColor = (y) => {
    const p = periodStepFor(y);
    return p ? `url(#bg-${p.col})` : "url(#bg-o)";
  };

  function tip(y) {
    if (!cur2) return;
    const targetYear = y || cur2.lim;
    const li = targetYear - 1999;
    const x = Math.max(96, Math.min(CW - 96, CL + li * SP + SP / 2));
    const numStr = TOT[li].toLocaleString(UI.locale);
    const studentsStr = UI.barStudentsLabel ? UI.barStudentsLabel(numStr) : `${numStr} Students`;
    if (y) {
      const p = periodStepFor(y);
      const yrCol = p ? `var(--${p.col}-tx)` : "var(--o-tx)";
      const yrStr = UI.barYearLabel ? UI.barYearLabel(y) : String(y);
      tv.innerHTML =
        `<tspan class="tv-yr" style="fill:${yrCol}">${yrStr}</tspan>` +
        `<tspan class="tv-sep"> · </tspan>` +
        `<tspan class="tv-num">${studentsStr}</tspan>`;
    } else {
      tv.innerHTML = `<tspan class="tv-num">${studentsStr}</tspan>`;
    }
    tv.setAttribute("x", x.toFixed(1));
    tv.setAttribute("y", (CH - CB - TOT[li] * SC - 8).toFixed(1));
    segEls.forEach((r) => {
      const yr = +r.dataset.y;
      if (yr > cur2.lim) {
        r.style.opacity = "";
        return;
      }
      if (y) {
        r.style.opacity = yr === y ? 1 : 0.35;
      } else {
        r.style.opacity = yr >= cur2.from ? 1 : 0.45;
      }
    });
  }

  function show2(i) {
    const s = TS[i];
    cur2 = s;
    const isLine = s.mode === "l";
    closeDrill();
    sg.classList.toggle("gone", isLine);
    c2.classList.toggle("live", isLine);

    if (isLine) {
      c2.querySelectorAll(".lg").forEach((g) => {
        g.style.opacity = s.hl.length && !s.hl.includes(g.dataset.k) ? 0.15 : 1;
      });
      lg2.innerHTML = `<button type="button" id="oth" class="oth-btn${s.hl.includes("o") ? " pulse" : ""}"><i style="background:${LC.o}"></i>${UI.seeOthersBtn}</button>`;
      if (cap2) {
        const nextNote = s.note || "";
        if (cap2.textContent !== nextNote) cap2.textContent = nextNote;
        cap2.classList.toggle("show", Boolean(nextNote));
      }
      const othBtn = document.getElementById("oth");
      if (othBtn) othBtn.addEventListener("click", openDrill);
      return;
    }

    segEls.forEach((r) => {
      const yr = +r.dataset.y;
      r.style.opacity = "";
      r.setAttribute("fill", periodColor(yr));
      r.setAttribute("opacity", yr <= s.lim ? 1 : 0);
    });
    tip(0);
    lg2.innerHTML = "";
    if (cap2) {
      cap2.textContent = "";
      cap2.classList.remove("show");
    }
  }

  race(0);

  /* ========================================================================
     "Others" Country Drill-down Modal
     ======================================================================== */
  const DR_EXCLUDED = new Set(["China", "Vietnam", "Uzbekistan", ...DR.slice(0, -1).map((x) => x[2] || x[0])]);
  const DR_MORE = (GLOBE_DATA.COUNTRIES || [])
    .filter((c) => !DR_EXCLUDED.has(c[0]))
    .sort((a, b) => b[5] - a[5]);

  function openDrillMore() {
    const conts = GLOBE_DATA.CONTINENTS || [];
    const renderItems = (q) => {
      const term = (q || "").trim().toLowerCase();
      const filtered = term
        ? DR_MORE.filter(
          (c) =>
            c[0].toLowerCase().includes(term) ||
            (c[1] && c[1].toLowerCase().includes(term)) ||
            (conts[c[2]] && conts[c[2]].name.toLowerCase().includes(term))
        )
        : DR_MORE;
      if (!filtered.length) {
        return `<p class="dmore-empty">${UI.drillMoreEmpty(q)}</p>`;
      }
      return filtered
        .map((c) => {
          const col = (conts[c[2]] && conts[c[2]].col) || "var(--o)";
          const cName = I18N.isKo ? c[1] : c[0];
          return (
            `<div class="dmore-item">` +
            `<span class="dmore-name"><i style="background:${col}"></i>${cName}</span>` +
            `<b class="dmore-val">${c[5].toLocaleString(UI.locale)}</b>` +
            `</div>`
          );
        })
        .join("");
    };

    const totalMore = DR_MORE.reduce((a, c) => a + c[5], 0);
    drill.innerHTML =
      `<button type="button" class="dmore-back" aria-label="${UI.backAria}">${UI.backBtn}</button>` +
      `<button type="button" class="dx" aria-label="${UI.closeModal}">×</button>` +
      `<h3>${UI.drillMoreTitle(DR_MORE.length)}</h3>` +
      `<p>${UI.drillMoreSub(totalMore.toLocaleString(UI.locale), DR_MORE.length)}</p>` +
      `<input type="search" class="dmore-search" id="dmoreSearch" placeholder="${UI.drillMorePlaceholder(DR_MORE.length)}" autocomplete="off" aria-label="${UI.drillMoreAriaSearch(DR_MORE.length)}">` +
      `<div class="dmore-list" id="dmoreList">${renderItems("")}</div>` +
      `<small>${UI.drillMoreFoot}</small>`;

    const searchEl = document.getElementById("dmoreSearch");
    const listEl = document.getElementById("dmoreList");
    if (searchEl && listEl) {
      searchEl.addEventListener("input", () => {
        listEl.innerHTML = renderItems(searchEl.value);
      });
    }
  }

  function openDrill() {
    drill.innerHTML =
      `<button type="button" class="dx" aria-label="${UI.closeModal}">×</button>` +
      `<h3>${UI.drillTitle}</h3>` +
      `<p>${UI.drillSub}</p>` +
      `<div class="dbars">${DR.map(([name, count], idx) => {
        const isMore = idx === DR.length - 1;
        return (
          `<div class="row${isMore ? " row-more" : ""}"${isMore ? ` role="button" tabindex="0" aria-label="${UI.drillMoreAria(DR_MORE.length)}"` : ""}>` +
          `<span class="lab">${isMore ? `${name} ▸` : name}</span><div class="track">` +
          `<div class="bar" data-w="${(count / 30000) * 76}" style="background:${isMore ? "linear-gradient(90deg,#7884a1,#b4bacd)" : "var(--o-g)"}"></div>` +
          `<b class="val">${count.toLocaleString(UI.locale)}</b></div></div>`
        );
      }).join("")}</div>` +
      `<small>${UI.drillFoot}</small>`;
    drill.classList.add("show");
    if (drill.parentElement) drill.parentElement.classList.add("modal-open");
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        drill.querySelectorAll(".bar").forEach((b) => {
          b.style.width = `${b.dataset.w}%`;
        });
      })
    );
  }

  function closeDrill() {
    drill.classList.remove("show");
    if (drill.parentElement) drill.parentElement.classList.remove("modal-open");
  }

  drill.addEventListener("click", (e) => {
    if (e.target === drill || e.target.closest(".dx")) {
      closeDrill();
      return;
    }
    if (e.target.closest(".row-more")) {
      openDrillMore();
      return;
    }
    if (e.target.closest(".dmore-back")) {
      openDrill();
    }
  });

  drill.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.closest(".row-more")) {
      e.preventDefault();
      openDrillMore();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeDrill();
    if (selectedProv) {
      selectedProv = null;
      applyProvSelection();
    }
    if (uPinned) {
      uPinned = null;
      redrawUniv();
      renderUnivInfo(null);
    }
    if (gSelected) {
      gSelected = null;
      redrawGlobe();
      renderGlobeInfo(null);
    }
  });

  /* ========================================================================
     Chart Hover / Click Interactions
     ======================================================================== */
  function nearOthers(e) {
    if (!cur2 || cur2.mode !== "l") return false;
    const labelEl = c2.querySelector('.lg[data-k="o"] .el');
    if (!labelEl) return false;
    const rect = labelEl.getBoundingClientRect();
    const pad = 12;
    return (
      e.clientX >= rect.left - pad &&
      e.clientX <= rect.right + pad &&
      e.clientY >= rect.top - pad &&
      e.clientY <= rect.bottom + pad
    );
  }

  function clientToSvgX(svgEl, clientX, clientY) {
    const ctm = svgEl.getScreenCTM();
    if (ctm) {
      const pt = svgEl.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      return pt.matrixTransform(ctm.inverse()).x;
    }
    const r = svgEl.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * 600;
  }

  c2.addEventListener("click", (e) => {
    if (nearOthers(e)) openDrill();
  });

  c2.addEventListener("pointermove", (e) => {
    c2.style.cursor = nearOthers(e) ? "pointer" : "";
  });

  c2.addEventListener("pointerleave", () => {
    gd.setAttribute("opacity", 0);
  });

  const handleBarHover = (e) => {
    const target = e.target.closest(".seg, .hy");
    if (!target || !cur2 || cur2.mode === "l" || +target.dataset.y > cur2.lim) return;
    tip(+target.dataset.y);
  };

  sg.addEventListener("pointerover", handleBarHover);
  sg.addEventListener("pointerdown", handleBarHover);
  sg.addEventListener("pointerleave", () => {
    if (cur2 && cur2.mode !== "l") {
      tip(0);
    }
  });

  /* ========================================================================
     Scroll Synchronization & Progress Bar
     ======================================================================== */
  const groups = [
    { w: steps.closest(".wrap"), el: steps, fn: show, i: -1 },
    { w: st2.closest(".wrap"), el: st2, fn: show2, pf: raceAt, i: -1 }
  ];

  const worldIdx = S.findIndex((s) => s.worldHero);
  const globeIdx = S.findIndex((s) => s.globe);
  const degIdx = S.findIndex((s) => Boolean(s.title) && !s.scale);
  const seoulIllustIdx = S.findIndex((s) => s.illust === "seoul");
  const genIdx = seoulIllustIdx > 0 ? seoulIllustIdx - 1 : S.findIndex((s) => s.map === "women");
  const regIdx = S.findIndex((s) => s.map === "dots");
  const univIdx = S.findIndex((s) => s.univ);
  const futIdx = S.findIndex((s) => s.scene === "walkways");
  const satIdx = S.findIndex((s) => s.satHero);

  // Hover-reveal top chapter navigation
  const CHAPTERS = [
    { id: "intro", label: "Intro", col: "c", kind: "top" },
    { id: "history", label: "History", col: "c", group: 1, step: 0 },
    { id: "origins", label: "Origins", col: "v", group: 0, step: 0 },
    { id: "world", label: "World", col: "l", group: 0, step: Math.max(0, worldIdx >= 0 ? worldIdx : globeIdx) },
    { id: "degrees", label: "Degrees", col: "c", group: 0, step: Math.max(0, degIdx) },
    { id: "gender", label: "Gender", col: "v", group: 0, step: Math.max(0, genIdx) },
    { id: "regions", label: "Regions", col: "u", group: 0, step: Math.max(0, regIdx) },
    { id: "campuses", label: "Campuses", col: "o", group: 0, step: Math.max(0, univIdx) },
    { id: "satisfaction", label: "Satisfaction", col: "v", group: 0, step: Math.max(0, satIdx) },
    { id: "future", label: "Future", col: "u", group: 0, step: Math.max(0, futIdx) }
  ];
  if (UI.chapters) {
    CHAPTERS.forEach((ch) => {
      if (UI.chapters[ch.id]) ch.label = UI.chapters[ch.id];
    });
  }

  const satHeroEl = satIdx >= 0 ? steps.children[satIdx] : null;
  const satHeroBox = satHeroEl ? satHeroEl.firstElementChild : null;
  const footEl = document.querySelector("footer");

  const chapBtns = [];
  let activeChapId = "";

  function setChapOpen(open) {
    if (!chapNavZone || !chapHandle) return;
    chapNavZone.classList.toggle("is-open", open);
    chapHandle.setAttribute("aria-expanded", String(open));
  }

  function scrollToChapter(ch) {
    setChapOpen(false);
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
    const behavior = reducedMotion.matches ? "auto" : "smooth";
    if (ch.kind === "top") {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    const grp = groups[ch.group];
    const stepEl = grp && grp.el && grp.el.children[ch.step];
    if (!stepEl) return;
    const box = stepEl.firstElementChild || stepEl;
    const r = box.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const line = vh * (window.innerWidth <= 760 ? 0.85 : 0.55);
    const targetTop = Math.max(0, window.scrollY + r.top + r.height / 2 - line + 12);
    window.scrollTo({ top: targetTop, behavior });
  }

  function setActiveChapter(id) {
    if (id === activeChapId) return;
    activeChapId = id;
    const ch = CHAPTERS.find((c) => c.id === id) || CHAPTERS[0];
    chapBtns.forEach((btn) => {
      const isOn = btn.dataset.chap === ch.id;
      btn.classList.toggle("on", isOn);
      if (isOn) btn.setAttribute("aria-current", "location");
      else btn.removeAttribute("aria-current");
    });
    if (chapHandleLabel) chapHandleLabel.textContent = ch.label;
    if (chapHandleDot) chapHandleDot.style.background = C[ch.col] || "var(--c)";
  }

  if (chapNav) {
    CHAPTERS.forEach((ch) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chap-btn";
      btn.dataset.chap = ch.id;
      btn.style.setProperty("--chap-col", C[ch.col] || "var(--c)");
      btn.innerHTML = `<i class="chap-dot" style="background:${C[ch.col] || "var(--c)"}" aria-hidden="true"></i><span>${ch.label}</span>`;
      btn.addEventListener("click", () => scrollToChapter(ch));
      chapNav.appendChild(btn);
      chapBtns.push(btn);
    });
    setActiveChapter("intro");
  }

  if (chapHandle && chapNavZone) {
    chapHandle.addEventListener("click", () => {
      setChapOpen(!chapNavZone.classList.contains("is-open"));
    });
    document.addEventListener("click", (e) => {
      if (chapNavZone.classList.contains("is-open") && !chapNavZone.contains(e.target)) {
        setChapOpen(false);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && chapNavZone.classList.contains("is-open")) {
        setChapOpen(false);
      }
    });
  }

  let rafId = 0;
  let cachedMaxScroll = 0;
  let cachedPageSideTravels = [];
  let cachedSatTop = 0;
  let cachedSatBottom = 0;
  let cachedFootTop = Infinity;
  let metricsReady = false;
  let lastMeasureW = window.innerWidth || 0;
  let lastMeasureH = window.innerHeight || 0;

  // Pre-compute document-space positions so fast scrolling runs with ZERO getBoundingClientRect() reflows
  function measureScrollMetrics() {
    const sy = window.scrollY || 0;
    const vh = window.innerHeight || 1;
    lastMeasureW = window.innerWidth || 0;
    lastMeasureH = vh;
    cachedMaxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
    cachedPageSideTravels = pageSides.map((svg) => Math.max(0, svg.clientHeight - vh));
    cachedWalkwayBounds = null;

    for (let gi = 0; gi < groups.length; gi++) {
      const g = groups[gi];
      if (!g.w || !g.el) continue;
      const wr = g.w.getBoundingClientRect();
      g.top = wr.top + sy;
      g.bottom = wr.bottom + sy;
      g.stepEls = Array.from(g.el.children);
      const centers = new Float64Array(g.stepEls.length);
      for (let idx = 0; idx < g.stepEls.length; idx++) {
        const box = g.stepEls[idx].firstElementChild || g.stepEls[idx];
        const br = box.getBoundingClientRect();
        centers[idx] = br.top + br.height * 0.5 + sy;
      }
      g.centers = centers;
    }

    if (satHeroEl) {
      const sr = satHeroEl.getBoundingClientRect();
      cachedSatTop = sr.top + sy;
      cachedSatBottom = sr.bottom + sy;
    }
    if (footEl) {
      cachedFootTop = footEl.getBoundingClientRect().top + sy;
    }
    metricsReady = true;
  }
  measureScrollMetrics();

  function updateActiveChapter(sy, line) {
    if (!chapBtns.length || !metricsReady) return;
    const w2 = groups[1];
    if (w2 && w2.top - sy > line) {
      setActiveChapter("intro");
      return;
    }
    let current = "history";
    for (let i = 1; i < CHAPTERS.length; i++) {
      const ch = CHAPTERS[i];
      const grp = groups[ch.group];
      if (!grp || !grp.centers || ch.step >= grp.centers.length) continue;
      if (grp.centers[ch.step] - sy <= line) current = ch.id;
    }
    setActiveChapter(current);
  }

  let lastProgRatio = -1;
  let lastScOp = "";
  let lastScVis = "";
  function updateProgress(sy, vh, isNarrow) {
    const maxScroll = cachedMaxScroll || Math.max(0, document.documentElement.scrollHeight - vh);
    const ratio = maxScroll > 0 ? Math.max(0, Math.min(1, sy / maxScroll)) : 0;
    if (Math.abs(ratio - lastProgRatio) > 0.0002) {
      lastProgRatio = ratio;
      prog.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (pageScenery) {
      const scFactor = Math.max(0, Math.min(1, (sy - vh * 0.12) / (vh * 0.62)));
      const maxOp = isNarrow ? 0.28 : 0.58;
      const scHiddenCls = pageScenery.classList.contains("scenery-hide");
      const nextOp = (scFactor * maxOp).toFixed(3);
      const nextVis = scFactor <= 0.001 ? "hidden" : "";
      if (nextOp !== lastScOp) {
        lastScOp = nextOp;
        pageScenery.style.opacity = nextOp;
      }
      if (nextVis !== lastScVis) {
        lastScVis = nextVis;
        pageScenery.style.visibility = nextVis;
      }
      if (scFactor > 0.001 && !scHiddenCls) {
        // GPU-composited glide down the 400vh side-margin storybook illustration
        for (let idx = 0; idx < pageSides.length; idx++) {
          const travel = cachedPageSideTravels[idx] || 0;
          pageSides[idx].style.transform = `translate3d(0, ${(-ratio * travel).toFixed(1)}px, 0)`;
        }
      }
    }
  }

  let lastPlaneU = -1;
  function updateWorldHeroPlane(u) {
    if (!heroPlaneCraft) return;
    const t = Math.max(0, Math.min(1, u));
    if (Math.abs(t - lastPlaneU) < 0.001) return;
    lastPlaneU = t;
    const ease = Math.pow(t, 1.55);
    const s = 0.36 + ease * 0.72;
    const m = 1 - s;
    const x = m * m * 56 + 2 * m * s * 204 + s * s * 352;
    const y = m * m * 72 + 2 * m * s * 68 + s * s * 12;
    const dx = 296;
    const dy = -8 * m - 112 * s;
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const op = s > 0.9 ? Math.max(0, 1 - (s - 0.9) / 0.18) : 1;
    heroPlaneCraft.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)})`);
    heroPlaneCraft.style.opacity = op.toFixed(3);
    heroPlaneCraft.classList.toggle("launching", t > 0.04);
    if (heroPlaneTrail) {
      const shown = Math.max(0, Math.min(100, (s - 0.045) * 100));
      if (heroPlaneMaskPath) {
        heroPlaneMaskPath.style.strokeDashoffset = (100 - shown).toFixed(1);
      }
      heroPlaneTrail.style.opacity = (0.34 + Math.min(0.66, t * 1.15) * op).toFixed(3);
    }
  }
  updateWorldHeroPlane(0);

  // Fast-scroll coalescing: never stall rebuilding heavy intermediate canvases/maps when flinging rapidly
  let lastSyncY = window.scrollY || 0;
  let lastSyncTs = performance.now();
  let fastScrollTimer = 0;
  let pendingStep0 = -1;
  let lastNavDark = false;

  const isHeavyStep = (idx) => {
    const st = S[idx];
    return Boolean(st && (st.globe || st.univ || st.pie || st.map || st.sidePie));
  };

  function flushPendingStep() {
    fastScrollTimer = 0;
    isFastScrolling = false;
    if (pendingStep0 >= 0) {
      const target = pendingStep0;
      pendingStep0 = -1;
      groups[0].i = target;
      show(target);
    }
  }

  function sync() {
    rafId = 0;
    if (!metricsReady) measureScrollMetrics();

    const now = performance.now();
    const sy = window.scrollY || 0;
    const dt = Math.max(8, now - lastSyncTs);
    const speedPxMs = Math.abs(sy - lastSyncY) / dt;
    lastSyncY = sy;
    lastSyncTs = now;
    isFastScrolling = speedPxMs > 2.6;

    const vh = window.innerHeight || 1;
    const isNarrow = window.innerWidth <= 760;
    const line = vh * (isNarrow ? 0.85 : 0.55);
    const satLine = vh * (isNarrow ? 0.88 : 0.74);

    updateActiveChapter(sy, line);
    let satCoversNav = false;
    const footCoversNav = cachedFootTop - sy <= 48;

    for (let gi = 0; gi < groups.length; gi++) {
      const g = groups[gi];
      if (!g.centers || g.bottom - sy < 0 || g.top - sy > vh) continue;

      const stepEls = g.stepEls;
      const centers = g.centers;
      let active = 0;
      const isMain = g.el === steps;

      for (let idx = 0; idx < centers.length; idx++) {
        const thresh = isMain && satIdx >= 0 && idx > satIdx ? satLine : line;
        if (centers[idx] - sy <= thresh) active = idx;
      }

      if (isMain && worldIdx >= 0 && globeIdx > worldIdx) {
        const cWorld = centers[worldIdx] - sy;
        const cGlobe = centers[globeIdx] - sy;
        const launchStart = cWorld;
        const launchEnd = cGlobe - vh * 0.14;
        const span = Math.max(1, launchEnd - launchStart);
        const u = reducedMotion.matches ? 0 : Math.max(0, Math.min(1, (line - launchStart) / span));
        updateWorldHeroPlane(u);
      }

      if (isMain && satHeroEl) {
        const srTop = cachedSatTop - sy;
        const srBottom = cachedSatBottom - sy;
        satCoversNav = srTop <= 48 && srBottom >= 24;
        // Reveal the Seoul Survey person-icon scene smoothly underneath the lifting dark-blue curtain
        if (active === satIdx && srBottom < vh * 0.76 && satIdx + 1 < S.length) {
          active = satIdx + 1;
        }
        if (satHeroBox) {
          if (reducedMotion.matches) {
            satHeroBox.style.opacity = "";
            satHeroBox.style.transform = "";
          } else if (srTop < vh + 80 && srBottom > -80) {
            const p = Math.max(0, Math.min(1, (vh * 0.96 - srTop) / Math.max(1, vh * 0.86)));
            const e = 1 - Math.pow(1 - p, 2.4);
            satHeroBox.style.opacity = (0.2 + 0.8 * e).toFixed(3);
            satHeroBox.style.transform = `translate3d(0, ${((1 - e) * 44).toFixed(1)}px, 0)`;
          }
        }
      }

      const nextActiveEl = stepEls[active] || null;
      if (g.activeEl !== nextActiveEl) {
        if (g.activeEl) g.activeEl.classList.remove("on");
        if (nextActiveEl) nextActiveEl.classList.add("on");
        g.activeEl = nextActiveEl;
      }

      if (active !== g.i) {
        if (isMain && isFastScrolling && isHeavyStep(active)) {
          pendingStep0 = active;
          g.i = active;
          if (fastScrollTimer) clearTimeout(fastScrollTimer);
          fastScrollTimer = setTimeout(flushPendingStep, 68);
        } else {
          if (isMain) {
            pendingStep0 = -1;
            if (fastScrollTimer) {
              clearTimeout(fastScrollTimer);
              fastScrollTimer = 0;
            }
          }
          g.i = active;
          g.fn(active);
        }
      }

      if (g.pf) {
        const cAct = centers[active] - sy;
        const t =
          active < centers.length - 1
            ? Math.max(0, Math.min(1, (line - cAct) / Math.max(1, centers[active + 1] - centers[active])))
            : 0;
        g.pf(active, t);
      }
    }

    if (document.body) {
      const nextNavDark =
        Boolean(viz1 && viz1.classList.contains("on-globe")) || satCoversNav || footCoversNav;
      if (nextNavDark !== lastNavDark) {
        lastNavDark = nextNavDark;
        document.body.classList.toggle("nav-dark", nextNavDark);
      }
    }

    updateProgress(sy, vh, isNarrow);
  }

  if ("IntersectionObserver" in window && groups[0] && groups[0].w) {
    const walkwayIo = new IntersectionObserver(
      (entries) => {
        walkwayVisible = Boolean(entries[0] && entries[0].isIntersecting);
        if (walkwayVisible && walkwayLifeActive && !walkwayLifeRaf) {
          walkwayLastTs = performance.now();
          walkwayLifeRaf = requestAnimationFrame(tickWalkwayLife);
        }
      },
      { threshold: 0.01 }
    );
    walkwayIo.observe(groups[0].w);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && walkwayVisible && walkwayLifeActive && !walkwayLifeRaf) {
      walkwayLastTs = performance.now();
      walkwayLifeRaf = requestAnimationFrame(tickWalkwayLife);
    }
  });

  const requestSync = () => {
    if (!rafId) rafId = requestAnimationFrame(sync);
  };

  let resizeTimer = 0;
  let bodyResizeTimer = 0;
  if ("ResizeObserver" in window && document.body) {
    new ResizeObserver(() => {
      clearTimeout(bodyResizeTimer);
      bodyResizeTimer = setTimeout(() => {
        measureScrollMetrics();
        requestSync();
      }, 120);
    }).observe(document.body);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureScrollMetrics();
      requestSync();
    });
  }

  window.addEventListener("scroll", requestSync, { passive: true });
  window.addEventListener("load", () => {
    measureScrollMetrics();
    requestSync();
  });
  window.addEventListener("resize", () => {
    const nw = window.innerWidth || 0;
    const nh = window.innerHeight || 0;
    const widthChanged = nw !== lastMeasureW;
    const bigHeightChange = Math.abs(nh - lastMeasureH) > 120;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      measureScrollMetrics();
      requestSync();
      // Ignore small mobile browser URL-bar height jitter so canvases don't flash mid-scroll
      if (widthChanged || bigHeightChange) {
        if (univWrap && univWrap.classList.contains("show")) {
          layoutUniv(false);
          redrawUniv();
        }
        if (globeWrap && globeWrap.classList.contains("show")) {
          layoutGlobe();
          redrawGlobe();
        }
        const activeStep = S[groups[0].i];
        if (activeStep && activeStep.scene === "walkways" && !activeStep.alive) {
          show(groups[0].i);
        }
      }
    }, 90);
  });

  /* ========================================================================
     Animated Hero Promenade Student Icons (4 Korean Roads, Doorways & Curbs)
     ======================================================================== */
  (function initHeroPeople() {
    const layer = document.getElementById("heroPeople");
    const headerEl = document.querySelector("header");
    if (!layer || !headerEl) return;

    const SVG_NS = "http://www.w3.org/2000/svg";
    const HERO_COLORS = ["#e56a82", "#4e90e0", "#3aa896", "#eb8c3f", "#8c78d6"];
    const HERO_HAIR_COLORS = ["#b5405c", "#2c65b5", "#1f786b", "#b85d19", "#5e4aa8"];
    const HERO_ROADS = [
      {
        scale: 0.92,
        roadH: 24,
        swH: 11,
        tMin: 0.08,
        tMax: 0.9,
        pts: [[-20, 330], [110, 296], [248, 292], [388, 340]],
        doors: [0.1977, 0.4945, 0.7993]
      },
      {
        scale: 1.0,
        roadH: 26,
        swH: 12,
        tMin: 0.08,
        tMax: 0.9,
        pts: [[-20, 564], [118, 522], [260, 518], [424, 574]],
        doors: [0.2959, 0.612]
      },
      {
        scale: 0.92,
        roadH: 24,
        swH: 11,
        tMin: 0.1,
        tMax: 0.92,
        pts: [[1044, 334], [1176, 286], [1318, 286], [1460, 326]],
        doors: [0.2897, 0.5947, 0.7979]
      },
      {
        scale: 1.0,
        roadH: 26,
        swH: 12,
        tMin: 0.1,
        tMax: 0.92,
        pts: [[1016, 584], [1160, 526], [1310, 526], [1460, 572]],
        doors: [0.3112, 0.6617]
      }
    ];

    const buildHeroInner = (idx) =>
      `<g class="hp-lean"><g transform="translate(-12 -39)">${buildPersonInner(idx)}</g></g>`;

    function pickHeroSpeed(onPhone) {
      if (onPhone) return 0.032 + Math.random() * 0.022;
      const r = Math.random();
      if (r < 0.34) return 0.038 + Math.random() * 0.026;
      if (r < 0.75) return 0.072 + Math.random() * 0.042;
      return 0.125 + Math.random() * 0.055;
    }

    function syncHeroPose(p) {
      const el = p.el;
      const walking = p.state === "walk" || p.state === "toDoor" || p.state === "enter" || p.state === "exit";
      const onPhone = Boolean(p.phone) && p.state !== "enter" && p.state !== "exit" && p.state !== "inside";
      el.classList.toggle("walk", walking);
      el.classList.toggle("act-sit", p.state === "sit");
      el.classList.toggle("act-phone", onPhone);
      el.classList.toggle("face-l", onPhone && p.dir < 0);
      el.classList.toggle("act-talk", p.state === "talk");
      el.classList.toggle("act-talk-r", p.state === "talk" && p.talkSide === "r");
      el.classList.toggle("act-talk-l", p.state === "talk" && p.talkSide === "l");
      el.classList.toggle("act-wave", p.state === "wave");
      if (walking) {
        const eff = p.state === "enter" || p.state === "exit" ? 0.06 : p.speed;
        const stride = Math.max(0.26, Math.min(0.76, 0.84 - eff * 3.1)).toFixed(2);
        const lean = p.state === "enter" || p.state === "exit" ? "0" : (p.dir * Math.min(7, 1.5 + eff * 32)).toFixed(1);
        el.style.setProperty("--step", `${stride}s`);
        el.style.setProperty("--lean", `${lean}deg`);
      } else {
        el.style.setProperty("--lean", "0deg");
      }
    }

    // Seed 16 colorful characters across the 4 Korean hero roads with varied immediate behaviors
    const seeds = [
      // Road 0 (L1 upper-left)
      { road: 0, t: 0.28, state: "talk", side: "r", pair: 1, col: 1 },
      { road: 0, t: 0.36, state: "talk", side: "l", pair: 0, col: 0 },
      { road: 0, t: 0.64, state: "toDoor", doorIdx: 1, col: 3 },
      { road: 0, t: 0.84, state: "walk", dir: -1, col: 4 },
      // Road 1 (L2 lower-left)
      { road: 1, t: 0.18, state: "walk", dir: 1, col: 4 },
      { road: 1, t: 0.44, state: "sit", phone: true, col: 3 },
      { road: 1, t: 0.68, state: "walk", dir: -1, phone: true, col: 2 },
      { road: 1, t: 0.84, state: "wave", col: 0 },
      // Road 2 (R1 upper-right)
      { road: 2, t: 0.22, state: "toDoor", doorIdx: 0, col: 1 },
      { road: 2, t: 0.46, state: "walk", dir: 1, col: 3 },
      { road: 2, t: 0.66, state: "phone", phone: true, col: 0 },
      { road: 2, t: 0.85, state: "walk", dir: -1, col: 2 },
      // Road 3 (R2 lower-right)
      { road: 3, t: 0.2, state: "sit", phone: false, col: 0 },
      { road: 3, t: 0.48, state: "talk", side: "r", pair: 14, col: 2 },
      { road: 3, t: 0.56, state: "talk", side: "l", pair: 13, col: 4 },
      { road: 3, t: 0.78, state: "walk", dir: -1, col: 1 }
    ];

    const now0 = performance.now();
    const actors = seeds.map((sd, idx) => {
      const road = HERO_ROADS[sd.road];
      const g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", "hero-p");
      g.setAttribute("fill", HERO_COLORS[sd.col]);
      g.style.setProperty("--hair-col", HERO_HAIR_COLORS[sd.col]);
      g.style.setProperty("--ph", (-Math.random() * 0.6).toFixed(2) + "s");
      g.innerHTML = buildHeroInner(idx);
      layer.appendChild(g);

      const laneY = 7 + Math.random() * (road.roadH - 13);
      const sitY = road.roadH + road.swH + 9.5 * road.scale;
      const p = {
        el: g,
        roadIdx: sd.road,
        t: sd.t,
        dir: sd.dir || (Math.random() < 0.5 ? -1 : 1),
        speed: pickHeroSpeed(Boolean(sd.phone)),
        laneY,
        offY: sd.state === "sit" ? sitY : laneY,
        state: sd.state,
        phone: Boolean(sd.phone),
        talkSide: sd.side || "r",
        partner: null,
        doorT: typeof sd.doorIdx === "number" ? road.doors[sd.doorIdx] : null,
        doorProg: 0,
        until: now0 + 3600 + Math.random() * 5400
      };
      if (p.state === "toDoor" && p.doorT !== null) {
        p.dir = p.doorT >= p.t ? 1 : -1;
      }
      return p;
    });

    seeds.forEach((sd, idx) => {
      if (typeof sd.pair === "number") actors[idx].partner = actors[sd.pair];
    });

    function placeActor(p, scOverride) {
      const road = HERO_ROADS[p.roadIdx];
      const [wx, wy] = evalWalkwayCubic(road.pts, p.t);
      const sc = typeof scOverride === "number" ? scOverride : road.scale;
      const ny = wy + p.offY;
      if (
        p._lx !== undefined &&
        Math.abs(wx - p._lx) < 0.06 &&
        Math.abs(ny - p._ly) < 0.06 &&
        Math.abs(sc - p._lsc) < 0.002
      ) {
        return;
      }
      p._lx = wx;
      p._ly = ny;
      p._lsc = sc;
      p.el.setAttribute("transform", `translate(${wx.toFixed(1)} ${ny.toFixed(1)}) scale(${sc.toFixed(3)})`);
    }

    actors.forEach((p) => {
      syncHeroPose(p);
      placeActor(p);
    });

    if (reducedMotion.matches) return;

    let heroVisible = true;
    let heroRaf = 0;
    let heroLast = performance.now();
    const heroWingsVisible = () =>
      !reducedMotion.matches && window.innerWidth / Math.max(1, window.innerHeight) >= 0.92;

    function releaseHeroPair(p, now) {
      const other = p.partner;
      p.partner = null;
      p.state = "walk";
      p.dir = p.talkSide === "r" ? -1 : 1;
      p.phone = Math.random() < 0.16;
      p.speed = pickHeroSpeed(p.phone);
      p.until = now + 3800 + Math.random() * 5200;
      syncHeroPose(p);
      if (other && other.partner === p) releaseHeroPair(other, now);
    }

    function tickHero(now) {
      if (!heroVisible || document.hidden || !heroWingsVisible()) {
        heroRaf = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - heroLast) / 1000));
      heroLast = now;

      for (let i = 0; i < actors.length; i++) {
        const p = actors[i];
        const road = HERO_ROADS[p.roadIdx];
        const sitY = road.roadH + road.swH + 9.5 * road.scale;

        if (p.state === "inside") {
          if (now >= p.until) {
            p.doorT = road.doors[Math.floor(Math.random() * road.doors.length)];
            p.t = p.doorT;
            p.state = "exit";
            p.doorProg = 0;
            p.offY = 1.5;
            p.dir = Math.random() < 0.5 ? -1 : 1;
            syncHeroPose(p);
          }
          continue;
        }

        if (p.state === "enter") {
          p.doorProg = Math.min(1, p.doorProg + dt / 0.72);
          const e = p.doorProg * p.doorProg * (3 - 2 * p.doorProg);
          p.offY = p.laneY * (1 - e) + 1.5 * e;
          p.el.style.opacity = Math.max(0, 1 - e).toFixed(3);
          placeActor(p, road.scale * (1 - 0.26 * e));
          if (p.doorProg >= 1) {
            p.state = "inside";
            p.until = now + 3400 + Math.random() * 5200;
            p.el.style.opacity = "0";
            syncHeroPose(p);
          }
          continue;
        }

        if (p.state === "exit") {
          p.doorProg = Math.min(1, p.doorProg + dt / 0.72);
          const e = p.doorProg * p.doorProg * (3 - 2 * p.doorProg);
          p.offY = 1.5 * (1 - e) + p.laneY * e;
          p.el.style.opacity = e.toFixed(3);
          placeActor(p, road.scale * (0.74 + 0.26 * e));
          if (p.doorProg >= 1) {
            p.state = "walk";
            p.phone = Math.random() < 0.16;
            p.speed = pickHeroSpeed(p.phone);
            p.until = now + 3800 + Math.random() * 5200;
            p.el.style.opacity = "1";
            syncHeroPose(p);
          }
          continue;
        }

        if (p.state === "toDoor") {
          const diff = p.doorT - p.t;
          const step = p.speed * dt;
          if (Math.abs(diff) <= step + 0.006) {
            p.t = p.doorT;
            p.state = "enter";
            p.doorProg = 0;
            syncHeroPose(p);
          } else {
            p.dir = diff >= 0 ? 1 : -1;
            p.t += p.dir * step;
          }
          p.offY += (7 - p.offY) * Math.min(1, dt * 6);
          placeActor(p);
          continue;
        }

        if (now >= p.until) {
          if (p.state === "talk") {
            releaseHeroPair(p, now);
          } else if (p.state === "sit" || p.state === "phone" || p.state === "wave") {
            p.state = "walk";
            p.dir = Math.random() < 0.5 ? -1 : 1;
            p.phone = Math.random() < 0.18;
            p.speed = pickHeroSpeed(p.phone);
            p.until = now + 3600 + Math.random() * 5200;
            syncHeroPose(p);
          } else {
            const roll = Math.random();
            let switched = false;
            if (roll < 0.26) {
              // Pair up with another walker on this same hero road
              const peer = actors.find(
                (q) =>
                  q !== p &&
                  q.roadIdx === p.roadIdx &&
                  q.state === "walk" &&
                  !q.phone &&
                  Math.abs(q.t - p.t) < 0.16 &&
                  Math.abs(q.t - p.t) > 0.03
              );
              if (peer) {
                const left = p.t <= peer.t ? p : peer;
                const right = p.t <= peer.t ? peer : p;
                const mid = (left.t + right.t) * 0.5;
                const dur = 4400 + Math.random() * 4400;
                left.state = right.state = "talk";
                left.phone = right.phone = false;
                left.partner = right;
                right.partner = left;
                left.talkSide = "r";
                right.talkSide = "l";
                left.t = Math.max(road.tMin + 0.04, mid - 0.032);
                right.t = Math.min(road.tMax - 0.04, mid + 0.032);
                left.until = right.until = now + dur;
                syncHeroPose(left);
                syncHeroPose(right);
                switched = true;
              }
            }
            if (!switched && roll >= 0.26 && roll < 0.5) {
              p.state = "toDoor";
              p.doorT = road.doors[Math.floor(Math.random() * road.doors.length)];
              p.phone = false;
              p.dir = p.doorT >= p.t ? 1 : -1;
              p.speed = 0.075 + Math.random() * 0.04;
              p.until = now + 12000;
              syncHeroPose(p);
              switched = true;
            } else if (!switched && roll >= 0.5 && roll < 0.68) {
              p.state = "sit";
              p.phone = Math.random() < 0.35;
              p.until = now + 6200 + Math.random() * 6800;
              syncHeroPose(p);
              switched = true;
            } else if (!switched && roll >= 0.68 && roll < 0.84) {
              p.state = Math.random() < 0.6 ? "phone" : "wave";
              p.phone = p.state === "phone";
              p.until = now + 3200 + Math.random() * 4200;
              syncHeroPose(p);
              switched = true;
            }
            if (!switched) {
              if (Math.random() < 0.22) p.dir = -p.dir;
              p.phone = Math.random() < 0.18;
              p.speed = pickHeroSpeed(p.phone);
              p.until = now + 3000 + Math.random() * 4800;
              syncHeroPose(p);
            }
          }
        }

        if (p.state === "walk") {
          p.t += p.dir * p.speed * dt;
          if (p.t >= road.tMax) {
            p.t = road.tMax;
            p.dir = -1;
            syncHeroPose(p);
          } else if (p.t <= road.tMin) {
            p.t = road.tMin;
            p.dir = 1;
            syncHeroPose(p);
          }
        }

        const targetY = p.state === "sit" ? sitY : p.laneY;
        p.offY += (targetY - p.offY) * Math.min(1, dt * 6.5);
        placeActor(p);
      }

      heroRaf = requestAnimationFrame(tickHero);
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          heroVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (heroVisible && heroWingsVisible() && !heroRaf) {
            heroLast = performance.now();
            heroRaf = requestAnimationFrame(tickHero);
          }
        },
        { threshold: 0.01 }
      );
      io.observe(headerEl);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && heroVisible && heroWingsVisible() && !heroRaf) {
        heroLast = performance.now();
        heroRaf = requestAnimationFrame(tickHero);
      }
    });

    window.addEventListener("resize", () => {
      if (heroVisible && heroWingsVisible() && !heroRaf) {
        heroLast = performance.now();
        heroRaf = requestAnimationFrame(tickHero);
      }
    });

    if (heroWingsVisible()) {
      heroRaf = requestAnimationFrame(tickHero);
    }
  })();

  // Ensure initial state renders cleanly even on short viewports
  show2(0);
  groups[1].i = 0;
  sync();
})();
