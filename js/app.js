(() => {
  "use strict";

  const { C, MP, MC, PR, TOT, NY, DR, TS, S, UNIV_REGIONS, UNIV_TYPES, UNIV } =
    window.KoreaStudentsData;
  const GLOBE_DATA = window.KoreaGlobeData || { CONTINENTS: [], COUNTRIES: [], WORLD_LAND: [] };

  /* ========================================================================
     DOM References
     ======================================================================== */
  const prog = document.getElementById("prog");
  const pageScenery = document.getElementById("pageScenery");
  const pageSides = pageScenery ? [...pageScenery.querySelectorAll(".page-side")] : [];
  const scFar = pageScenery ? [...pageScenery.querySelectorAll(".sc-far")] : [];
  const scMid = pageScenery ? [...pageScenery.querySelectorAll(".sc-mid")] : [];
  const scNear = pageScenery ? [...pageScenery.querySelectorAll(".sc-near")] : [];
  const mapEl = document.getElementById("map");
  const sceneBg = document.getElementById("sceneBg");
  const mapInfo = document.getElementById("mapInfo");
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
      title: "Students by gender",
      cap: "April 2026"
    }
  };

  // Center offset for the interactive Korea map on the 100-person distribution step
  const SMOOTH_OX = 58;
  const MAP_ORDER = [
    "Gyeonggi", "Gangwon", "Chungbuk", "Chungnam", "Jeonbuk", "Jeonnam",
    "Gyeongbuk", "Gyeongnam", "Jeju",
    "Seoul", "Incheon", "Sejong", "Daejeon", "Gwangju", "Daegu", "Ulsan", "Busan"
  ];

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

  const DOTS_MAP_CAP = "Click or tap any region to highlight it · each icon is about 3,000 students";
  let defaultMapCap = "";
  let selectedProv = null;

  function getProvinceStats(n) {
    const P = PR[n];
    if (!P) return null;
    const total2026 = Object.values(PR).reduce((a, v) => a + v[1], 0);
    const womenPct = Math.round((P[2] / P[1]) * 100);
    return {
      name: n,
      students: P[1].toLocaleString("en-US"),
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
      ? `<p class="mi-meta">${st.sign}${st.growth}% vs 2016</p>` +
      `<div class="mi-gender">` +
      `<span><strong>${st.womenPct}%</strong> <b class="k" style="background:color-mix(in srgb,var(--v) 30%,#ffffff)">women</b></span>` +
      `<span><strong>${st.menPct}%</strong> <b class="k" style="background:color-mix(in srgb,var(--c) 30%,#ffffff)">men</b></span>` +
      `</div>`
      : `<p class="mi-meta">${st.sign}${st.growth}% vs 2016 · ${st.womenPct}% women · ${st.menPct}% men</p>`;
    mapInfo.innerHTML =
      `<div class="mi-head">` +
      `<span class="mi-title"><i style="background:${accent}"></i>${st.name}</span>` +
      (pinned ? `<button type="button" class="mi-close" aria-label="Reset selection">×</button>` : "") +
      `</div>` +
      `<p class="mi-main"><strong>${st.students}</strong> students (${st.share}%)</p>` +
      metaHtml;
    mapInfo.classList.add("show");
  }

  function setOutline(cls, n) {
    const el = mapEl.querySelector(`.${cls}`);
    if (!el) return;
    if (n && MP[n]) {
      el.setAttribute("d", MP[n]);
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

    setOutline("sprov-hl-sel", selectedProv);

    if (mapEl.dataset.k === "dots") {
      dots.forEach((d) => {
        const match = !selectedProv || d.dataset.prov === selectedProv;
        const rk = dotsRegionKey(d.dataset.prov);
        d.classList.toggle("dim", Boolean(selectedProv) && !match);
        d.style.color = selectedProv && match ? `var(--${rk}-dk)` : C[rk];
        d.style.setProperty("--s", selectedProv && match ? 0.68 : 0.54);
      });
    }

    renderMapInfo(selectedProv, Boolean(selectedProv));

    const capEl = document.getElementById("mcap");
    if (capEl) {
      capEl.textContent = defaultMapCap;
    }
  }

  function drawMap(key) {
    selectedProv = null;
    renderMapInfo(null);

    const mapGrainFilter =
      '<filter id="map-grain" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.88" numOctaves="3" seed="17" result="n"/>' +
      '<feColorMatrix type="matrix" in="n" result="g" values="0.62 0.62 0.62 0 -0.43 0.62 0.62 0.62 0 -0.43 0.62 0.62 0.62 0 -0.43 0 0 0 0 0.48"/>' +
      '<feComposite in="g" in2="SourceAlpha" operator="in" result="cg"/>' +
      '<feBlend in="cg" in2="SourceGraphic" mode="soft-light"/>' +
      "</filter>";

    const outlinesHtml =
      `<g class="map-outlines" transform="translate(${SMOOTH_OX} 0)" aria-hidden="true">` +
      `<path class="sprov-hl sprov-hl-sel" d=""/>` +
      `<path class="sprov-hl sprov-hl-hov" d=""/>` +
      `</g>`;

    if (key === "dots") {
      mapEl.setAttribute("viewBox", "-60 0 440 379");
      const total2026 = Object.values(PR).reduce((a, v) => a + v[1], 0);
      const dotsDefs =
        "<defs>" +
        mapGrainFilter +
        '<linearGradient id="md-v" x1="8%" y1="0%" x2="88%" y2="100%"><stop offset="0%" stop-color="#fde8ed"/><stop offset="54%" stop-color="#f7cfd8"/><stop offset="100%" stop-color="#eeb2c0"/></linearGradient>' +
        '<linearGradient id="md-o" x1="8%" y1="0%" x2="88%" y2="100%"><stop offset="0%" stop-color="#efebfc"/><stop offset="54%" stop-color="#ded8f6"/><stop offset="100%" stop-color="#cabff0"/></linearGradient>' +
        '<linearGradient id="md-c" x1="8%" y1="0%" x2="88%" y2="100%"><stop offset="0%" stop-color="#e4f1fd"/><stop offset="54%" stop-color="#cbe2fa"/><stop offset="100%" stop-color="#aecff6"/></linearGradient>' +
        '<linearGradient id="md-u" x1="8%" y1="0%" x2="88%" y2="100%"><stop offset="0%" stop-color="#e5f6f2"/><stop offset="54%" stop-color="#cfece6"/><stop offset="100%" stop-color="#b4dfd6"/></linearGradient>' +
        '<linearGradient id="md-v-hi" x1="8%" y1="0%" x2="88%" y2="100%"><stop offset="0%" stop-color="#fbd5df"/><stop offset="54%" stop-color="#f2b5c4"/><stop offset="100%" stop-color="#e790a6"/></linearGradient>' +
        '<linearGradient id="md-o-hi" x1="8%" y1="0%" x2="88%" y2="100%"><stop offset="0%" stop-color="#e3dbfb"/><stop offset="54%" stop-color="#cbc1f2"/><stop offset="100%" stop-color="#b1a2e8"/></linearGradient>' +
        '<linearGradient id="md-c-hi" x1="8%" y1="0%" x2="88%" y2="100%"><stop offset="0%" stop-color="#d2e7fc"/><stop offset="54%" stop-color="#b1d4f8"/><stop offset="100%" stop-color="#8bbdf2"/></linearGradient>' +
        '<linearGradient id="md-u-hi" x1="8%" y1="0%" x2="88%" y2="100%"><stop offset="0%" stop-color="#d3efe9"/><stop offset="54%" stop-color="#b4e2d8"/><stop offset="100%" stop-color="#90d1c3"/></linearGradient>' +
        "</defs>";

      const shapesHtml =
        `<g class="map-shapes-wrap" transform="translate(${SMOOTH_OX} 0)"><g filter="url(#map-grain)">` +
        MAP_ORDER.map(
          (n) =>
            `<path class="sprov prov" data-n="${n}" data-g="${dotsRegionKey(n)}" d="${MP[n]}" role="button" tabindex="0" aria-pressed="false" aria-label="${n}: ${PR[n][1].toLocaleString("en-US")} students"/>`
        ).join("") +
        `</g></g>`;

      const pillsHtml = Object.entries(SMOOTH_PILLS)
        .map(([n, [px, py, pw, side]]) => {
          const [cx, cy] = [MC[n][0] + SMOOTH_OX, MC[n][1]];
          const pct = Math.round((PR[n][1] / total2026) * 100);
          const pctText = pct > 0 ? ` ${pct}%` : "";
          const gAttr = ` data-g="${dotsRegionKey(n)}"`;
          const lx = side === "left" ? px + pw : px;
          const ly = py + 10.5;
          return (
            `<g class="spill prov" data-n="${n}"${gAttr} role="button" tabindex="0" aria-pressed="false" aria-label="${n}: ${PR[n][1].toLocaleString("en-US")} students">` +
            `<line class="spill-line" x1="${cx}" y1="${cy}" x2="${lx}" y2="${ly}"/>` +
            `<circle class="spill-dot" cx="${cx}" cy="${cy}" r="2.2"/>` +
            `<rect x="${px}" y="${py}" width="${pw}" height="21" rx="10.5"/>` +
            `<text class="spill-lab" x="${px + pw / 2}" y="${py + 14}">${n}${pctText}</text>` +
            `</g>`
          );
        })
        .join("");

      mapEl.innerHTML = dotsDefs + shapesHtml + outlinesHtml + pillsHtml;
      defaultMapCap = DOTS_MAP_CAP;
      legend.classList.remove("has-title");
      stage.classList.remove("has-map-title");
      legend.innerHTML = `<span class="cap2" id="mcap">${defaultMapCap}</span>`;
      mapEl.dataset.k = key;
      return;
    }

    const M = MET[key];
    const ns = Object.keys(MP);
    const vs = ns.map(M.v);
    const lo = Math.min(...vs);
    const hi = Math.max(...vs);

    const col = (v) => {
      if (M.div) {
        if (v < 50) {
          const t = Math.min(1, (50 - v) / 14);
          return lerpColor("#f4f6fb", "#4e90e0", 0.16 + 0.62 * t);
        }
        const t = Math.min(1, (v - 50) / 20);
        return lerpColor("#fcf4f6", "#e56a82", 0.16 + 0.64 * t);
      }
      const t = (v - lo) / (hi - lo);
      return lerpColor(M.rg[0], M.rg[1], t);
    };

    const choroDefs =
      "<defs>" +
      mapGrainFilter +
      MAP_ORDER.map((n, idx) => {
        const v = M.v(n);
        const base = col(v);
        const hiCol = lerpColor(base, "#fdfbf8", 0.26);
        const dkTarget = M.div ? (v >= 50 ? "#b5405c" : "#2c65b5") : "#252c42";
        const loCol = lerpColor(base, dkTarget, 0.18);
        return (
          `<linearGradient id="mg-${idx}" x1="10%" y1="0%" x2="88%" y2="100%">` +
          `<stop offset="0%" stop-color="${hiCol}"/>` +
          `<stop offset="54%" stop-color="${base}"/>` +
          `<stop offset="100%" stop-color="${loCol}"/>` +
          `</linearGradient>`
        );
      }).join("") +
      "</defs>";

    const shapesHtml =
      `<g class="map-shapes-wrap" transform="translate(${SMOOTH_OX} 0)"><g filter="url(#map-grain)">` +
      MAP_ORDER.map((n, idx) => {
        const v = M.v(n);
        const gAttr = M.div ? ` data-g="${v >= 50 ? "v" : "c"}"` : "";
        return `<path class="sprov choro prov" data-n="${n}"${gAttr} d="${MP[n]}" style="fill:url(#mg-${idx})" role="button" tabindex="0" aria-pressed="false" aria-label="${n}: ${M.f(v)}"/>`;
      }).join("") +
      `</g></g>`;

    const pillsHtml = Object.entries(SMOOTH_PILLS)
      .map(([n, [px, py, pw, side]]) => {
        const [cx, cy] = [MC[n][0] + SMOOTH_OX, MC[n][1]];
        const v = M.v(n);
        const valText = M.f(v);
        const gAttr = M.div ? ` data-g="${v >= 50 ? "v" : "c"}"` : "";
        const lx = side === "left" ? px + pw : px;
        const ly = py + 10.5;
        return (
          `<g class="spill choro prov" data-n="${n}"${gAttr} role="button" tabindex="0" aria-pressed="false" aria-label="${n}: ${valText}">` +
          `<line class="spill-line" x1="${cx}" y1="${cy}" x2="${lx}" y2="${ly}"/>` +
          `<circle class="spill-dot" cx="${cx}" cy="${cy}" r="2.2"/>` +
          `<rect x="${px}" y="${py}" width="${pw}" height="21" rx="10.5"/>` +
          `<text class="spill-lab" x="${px + pw / 2}" y="${py + 14}">${n} ${valText}</text>` +
          `</g>`
        );
      })
      .join("");

    mapEl.setAttribute("viewBox", "-60 0 440 379");
    mapEl.innerHTML = choroDefs + shapesHtml + outlinesHtml + pillsHtml;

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
      return;
    }
    const n = prov.dataset.n;
    setOutline("sprov-hl-hov", n);
    renderMapInfo(n, n === selectedProv);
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
    const capEl = document.getElementById("mcap");
    if (capEl) capEl.textContent = defaultMapCap;
  });

  if (mapInfo) {
    mapInfo.addEventListener("click", (e) => {
      if (e.target.closest(".mi-close") && selectedProv) {
        selectedProv = null;
        applyProvSelection();
      }
    });
  }

  document.addEventListener("click", (e) => {
    if (selectedProv && !e.target.closest("#mapInfo") && !e.target.closest("#map .prov")) {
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
    n: ["#a3adc4", "#7884a1", "#525c78"]
  };

  (function buildPersonDefs() {
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    let specks = "";
    for (let i = 0; i < 64; i++) {
      const x = (rand() * 24).toFixed(2);
      const y = (rand() * 40).toFixed(2);
      const r = (0.36 + rand() * 0.34).toFixed(2);
      const light = i % 2 === 0;
      const op = (light ? 0.14 + rand() * 0.12 : 0.09 + rand() * 0.1).toFixed(2);
      specks += `<circle cx="${x}" cy="${y}" r="${r}" fill="${light ? "#fdfbf8" : "#252c42"}" opacity="${op}"/>`;
    }
    const defsSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    defsSvg.setAttribute("class", "p-defs");
    defsSvg.setAttribute("aria-hidden", "true");
    defsSvg.innerHTML =
      "<defs>" +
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
    stage.appendChild(defsSvg);
  })();

  const PSVG =
    '<svg viewBox="0 0 24 40" aria-hidden="true"><g class="bob">' +
    '<circle class="hd" cx="12" cy="6" r="5.5"/>' +
    '<rect x="4" y="13" width="16" height="15" rx="6"/>' +
    '<rect class="am a1" x="5.2" y="16" width="3.6" height="12.5" rx="1.8"/>' +
    '<rect class="am a2" x="15.2" y="16" width="3.6" height="12.5" rx="1.8"/>' +
    '<rect class="lg l" x="6.5" y="24" width="4.5" height="15" rx="2"/>' +
    '<rect class="lg r" x="13" y="24" width="4.5" height="15" rx="2"/>' +
    '<g class="ph-prop"><rect class="ph-case" x="16.4" y="14.5" width="4.8" height="7.4" rx="1.1"/><rect class="ph-scr" x="17.2" y="15.5" width="3.2" height="5.2" rx="0.6"/></g>' +
    "</g></svg>";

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
    const mode = pickWeighted(HOVER_MODES);
    d._idle = mode.cls;
    d.classList.add(mode.cls);
    d._it = setTimeout(() => clearIdle(d), mode.dur);
  }

  let dragState = null;

  function sendDotHome(d) {
    const dx = d._tx - d._x;
    const dy = d._ty - d._y;
    const dist = Math.hypot(dx, dy);
    if (reducedMotion.matches || dist < 0.3) {
      d._x = d._tx;
      d._y = d._ty;
      d.style.left = `${d._x}%`;
      d.style.top = `${d._y}%`;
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
    d.innerHTML = PSVG;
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
    d.addEventListener("pointerenter", () => waveHi(d));
    d.addEventListener("pointerdown", (e) => {
      if (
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
      d.style.left = `${d._x}%`;
      d.style.top = `${d._y}%`;
      const vx = e.clientX - dragState.lastX;
      dragState.lastX = e.clientX;
      const tilt = Math.max(-24, Math.min(24, -vx * 1.35));
      d.style.setProperty("--tilt", `${tilt.toFixed(1)}deg`);
    });
    d.addEventListener("pointerup", finishDrag);
    d.addEventListener("pointercancel", finishDrag);
    stage.appendChild(d);
    dots.push(d);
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
        d.style.left = `${d._x}%`;
        d.style.top = `${d._y}%`;
        d._moving = false;
        d._arrivedAt = now;
        d.classList.remove("walk");
        continue;
      }

      const p = easeWalk(t);
      d._x = d._sx + (d._tx - d._sx) * p;
      d._y = d._sy + (d._ty - d._sy) * p;
      d.style.left = `${d._x}%`;
      d.style.top = `${d._y}%`;
      if (!d.classList.contains("walk")) {
        clearIdle(d);
        d.classList.add("walk");
      }
      anyActive = true;
    }

    walkRaf = anyActive ? requestAnimationFrame(tickWalkers) : 0;
  }

  // Trigger occasional natural standing/waiting animations on settled figures
  setInterval(() => {
    if (reducedMotion.matches || stage.classList.contains("hide") || walkwayLifeActive) return;
    const rect = stage.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;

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
      const mode = pickWeighted(IDLE_MODES);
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
    '<filter id="sc-grain" x="-2%" y="-4%" width="104%" height="108%" color-interpolation-filters="sRGB">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.92" numOctaves="3" seed="23" result="n"/>' +
    '<feColorMatrix type="matrix" in="n" result="g" values="0.62 0.62 0.62 0 -0.40 0.62 0.62 0.62 0 -0.40 0.62 0.62 0.62 0 -0.40 0 0 0 0 0.42"/>' +
    '<feComposite in="g" in2="SourceAlpha" operator="in" result="cg"/>' +
    '<feBlend in="cg" in2="SourceGraphic" mode="soft-light"/>' +
    "</filter>" +
    '<filter id="sc-mist" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="4"/></filter>' +
    '<linearGradient id="sg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8ec4f5"/><stop offset="62%" stop-color="#9ad8e3" stop-opacity="0.72"/><stop offset="100%" stop-color="#d8ecf8" stop-opacity="0.34"/></linearGradient>' +
    '<linearGradient id="sg-apr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde09c"/><stop offset="56%" stop-color="#f4a264"/><stop offset="100%" stop-color="#f2b298" stop-opacity="0.62"/></linearGradient>' +
    '<linearGradient id="sg-sak" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0%" stop-color="#f7a8c6"/><stop offset="54%" stop-color="#fad0dc"/><stop offset="100%" stop-color="#fce4d6" stop-opacity="0.78"/></linearGradient>' +
    '<linearGradient id="sg-aqa" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8be2eb"/><stop offset="52%" stop-color="#9be0cb"/><stop offset="100%" stop-color="#c6ebd8" stop-opacity="0.64"/></linearGradient>' +
    '<linearGradient id="sg-lav" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c5b8f2"/><stop offset="56%" stop-color="#d7ccf7"/><stop offset="100%" stop-color="#e8e3f9" stop-opacity="0.68"/></linearGradient>' +
    '<linearGradient id="sg-roof" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#857eb8" stop-opacity="0.88"/><stop offset="56%" stop-color="#a29fd6" stop-opacity="0.78"/><stop offset="100%" stop-color="#82b8df" stop-opacity="0.66"/></linearGradient>' +
    '<linearGradient id="sg-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a6c1eb" stop-opacity="0.82"/><stop offset="52%" stop-color="#a9dae0" stop-opacity="0.76"/><stop offset="100%" stop-color="#b8d5ec" stop-opacity="0.68"/></linearGradient>' +
    '<linearGradient id="sg-sun" x1="0.3" y1="1" x2="0.6" y2="0"><stop offset="0%" stop-color="#fffdf8"/><stop offset="54%" stop-color="#fde08c"/><stop offset="100%" stop-color="#f7b75e"/></linearGradient>' +
    '<linearGradient id="sg-rd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="76%" stop-color="#f7f3ec"/><stop offset="100%" stop-color="#eae4da"/></linearGradient>' +
    '<linearGradient id="sg-door" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#475175"/><stop offset="58%" stop-color="#69759e"/><stop offset="100%" stop-color="#f4d9b5"/></linearGradient>' +
    '<linearGradient id="sg-arch-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8da2d4" stop-opacity="0.46"/><stop offset="48%" stop-color="#d5dfef" stop-opacity="0.78"/><stop offset="100%" stop-color="#fdfbf8" stop-opacity="0.96"/></linearGradient>' +
    '<linearGradient id="sg-cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.92"/><stop offset="72%" stop-color="#fdfbf8" stop-opacity="0.62"/><stop offset="100%" stop-color="#f9f6f1" stop-opacity="0"/></linearGradient>' +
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
    "</defs>" +
    // Distant rising golden sun with periwinkle crescent cap (asymmetric left-of-center)
    '<g filter="url(#sc-grain)">' +
    '<circle cx="-158" cy="84" r="44" fill="url(#sg-sun)" opacity="0.92"/>' +
    '<path d="M-196 64A44 44 0 0 1 -116 74Q-156 84 -196 64Z" fill="#9ca7ea" opacity="0.62"/>' +
    // Asymmetric rolling pastel Korean mountain ridges across the wide horizon
    '<path d="M-560 148C-452 78 -336 86 -208 124C-96 76 18 82 146 118C272 86 382 62 528 106C656 76 768 92 880 124L880 260L-560 260Z" fill="url(#sg-sak)" opacity="0.58"/>' +
    '<path d="M-560 162C-424 114 -290 100 -142 138C-4 106 132 114 282 132C424 94 590 108 732 138C794 128 842 138 880 154L880 270L-560 270Z" fill="url(#sg-aqa)" opacity="0.52"/>' +
    "</g>" +
    // Asymmetric modern Korean hillside neighborhoods, mini buildings & distant N Seoul Tower behind Deck 1
    '<g filter="url(#sc-grain)" opacity="0.82">' +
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
    '<g filter="url(#sc-mist)" opacity="0.74">' +
    '<circle cx="-486" cy="118" r="48" fill="url(#sg-tp)"/>' +
    '<circle cx="-286" cy="108" r="44" fill="url(#sg-tm)"/>' +
    '<circle cx="-42" cy="104" r="42" fill="url(#sg-tp)"/>' +
    '<circle cx="484" cy="102" r="48" fill="url(#sg-tm)"/>' +
    '<circle cx="602" cy="112" r="40" fill="url(#sg-tp)"/>' +
    '<circle cx="788" cy="116" r="52" fill="url(#sg-tm)"/>' +
    "</g>" +
    // UPPER TIER: Asymmetric Modern Gwangan-style Suspension Bridge cables & twin pylons
    '<g filter="url(#sc-grain)">' +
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
    // LOWER FOUNDATION (below Deck 3 down to y=600): Layered Korean pastel hills, asymmetric riverfront arches, cozy riverside mini-houses & clouds
    '<path d="M-560 326C-340 296 -120 314 100 324C340 336 600 300 880 314L880 600L-560 600Z" fill="url(#sg-sak)" opacity="0.78"/>' +
    '<path d="M-560 364C-300 328 -40 356 200 340C440 324 680 348 880 330L880 600L-560 600Z" fill="url(#sg-aqa)" opacity="0.72"/>' +
    '<path d="M-560 416C-260 374 40 426 320 392C560 364 740 398 880 384L880 600L-560 600Z" fill="url(#sg-apr)" opacity="0.58"/>' +
    // Asymmetric lower stone riverfront rainbow arches extending cleanly down to y=600
    '<g opacity="0.9">' +
    '<path d="M-418 600L-418 412A44 44 0 0 1 -330 412L-330 600Z" fill="url(#sg-lav)" opacity="0.7"/>' +
    '<path d="M-406 600L-406 416A32 32 0 0 1 -342 416L-342 600Z" fill="#fdfbf8"/>' +
    '<path d="M-192 600L-192 396A54 54 0 0 1 -84 396L-84 600Z" fill="url(#sg-sky)" opacity="0.66"/>' +
    '<path d="M-178 600L-178 402A40 40 0 0 1 -98 402L-98 600Z" fill="#fdfbf8"/>' +
    '<path d="M46 600L46 390A60 60 0 0 1 166 390L166 600Z" fill="url(#sg-apr)" opacity="0.72"/>' +
    '<path d="M62 600L62 398A44 44 0 0 1 150 398L150 600Z" fill="#fff8ef"/>' +
    '<path d="M312 600L312 404A46 46 0 0 1 404 404L404 600Z" fill="url(#sg-sky)" opacity="0.68"/>' +
    '<path d="M324 600L324 410A34 34 0 0 1 392 410L392 600Z" fill="#fdfbf8"/>' +
    '<path d="M562 600L562 396A54 54 0 0 1 670 396L670 600Z" fill="url(#sg-lav)" opacity="0.68"/>' +
    '<path d="M576 600L576 402A40 40 0 0 1 656 402L656 600Z" fill="#fdfbf8"/>' +
    "</g>" +
    // Small modern Korean riverside houses & mini-building tucked organically among the lower pastel hills
    '<g opacity="0.9">' +
    '<g transform="translate(-306 346)">' +
    '<polygon points="-2,18 22,2 46,18" fill="#e6a0b4"/>' +
    '<rect x="3" y="18" width="38" height="44" rx="2" fill="#fff8f0"/>' +
    '<rect x="10" y="26" width="10" height="10" rx="1.5" fill="#fce4bc"/><rect x="24" y="26" width="10" height="10" rx="1.5" fill="#d7eaf7"/>' +
    "</g>" +
    '<g transform="translate(216 336)">' +
    '<rect x="0" y="10" width="44" height="60" rx="3.5" fill="#e5dff7"/>' +
    '<rect x="6" y="19" width="32" height="4" rx="1.5" fill="#fffaf2"/>' +
    '<rect x="6" y="30" width="13" height="11" rx="1.5" fill="#fce8c8"/><rect x="25" y="30" width="13" height="11" rx="1.5" fill="#fffaf2"/>' +
    '<rect x="6" y="47" width="32" height="12" rx="1.5" fill="#fffaf2" opacity="0.9"/>' +
    "</g>" +
    '<g transform="translate(454 344)">' +
    '<polygon points="-2,20 26,3 54,20" fill="#95c8df"/>' +
    '<rect x="4" y="20" width="44" height="46" rx="2" fill="#fff8f0"/>' +
    '<rect x="10" y="28" width="12" height="12" rx="1.5" fill="#fce4bc"/><rect x="28" y="28" width="12" height="12" rx="1.5" fill="#fce4bc"/>' +
    "</g>" +
    "</g>" +
    // Soft scalloped cloud puffs & pastel mist softening every lower building base & arch edge
    '<use href="#sc-cl" transform="translate(-284 374) scale(1.22)"/>' +
    '<use href="#sc-cl" transform="translate(-14 376) scale(1.08)"/>' +
    '<use href="#sc-cl" transform="translate(242 372) scale(1.18)"/>' +
    '<use href="#sc-cl" transform="translate(476 374) scale(1.22)"/>' +
    "</g>" +
    // 3 continuous elevated Korean promenade roads spanning 100% side-to-side (1:1 aligned with all 100 icons!)
    '<path d="M-560 156C-100 108 420 106 880 158L880 174C420 122 -100 124 -560 172Z" fill="url(#sg-rd)" stroke="#ded7cd" stroke-width="1"/>' +
    '<path d="M-560 164C-100 116 420 114 880 166" fill="none" stroke="#d8d1c7" stroke-width="0.9" stroke-dasharray="3 6" opacity="0.78"/>' +
    '<path d="M-560 172C-100 124 420 122 880 174" fill="none" stroke="#cdc4b8" stroke-width="1.3" opacity="0.72"/>' +
    '<path d="M-560 236C-80 266 400 202 880 234L880 252C400 220 -80 284 -560 254Z" fill="url(#sg-rd)" stroke="#ded7cd" stroke-width="1"/>' +
    '<path d="M-560 245C-80 275 400 211 880 243" fill="none" stroke="#d8d1c7" stroke-width="0.95" stroke-dasharray="3 6" opacity="0.78"/>' +
    '<path d="M-560 254C-80 284 400 220 880 252" fill="none" stroke="#cdc4b8" stroke-width="1.4" opacity="0.74"/>' +
    '<path d="M-560 326C-80 294 400 344 880 310L880 330C400 364 -80 314 -560 346Z" fill="url(#sg-rd)" stroke="#ded7cd" stroke-width="1"/>' +
    '<path d="M-560 336C-80 304 400 354 880 320" fill="none" stroke="#d8d1c7" stroke-width="1" stroke-dasharray="3 6" opacity="0.78"/>' +
    '<path d="M-560 346C-80 314 400 364 880 330" fill="none" stroke="#cdc4b8" stroke-width="1.5" opacity="0.74"/>' +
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

  S.forEach((s, i) => {
    const el = document.createElement("section");
    el.className = "step" + (s.wide ? " wide" : "") + (s.univ ? " univ-step" : "") + (s.globe ? " globe-step" : "");
    el.dataset.i = i;
    const tagHtml = s.tag ? `<span class="scope-tag">${s.tag}</span>` : "";
    el.innerHTML = `<div class="box">${tagHtml}<h2>${s.h}</h2><p>${s.t}</p></div>`;
    steps.appendChild(el);
  });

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
      sitDrop: 12.1,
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
      sitDrop: 13.7,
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
      sitDrop: 15.4,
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

  function getWalkwayBounds() {
    const sRect = stage.getBoundingClientRect();
    const pxPerUnit = Math.max(0.5, sRect.width / 440);
    const safeHalf = Math.min(680, Math.max(195, (window.innerWidth * 0.46) / pxPerUnit));
    const tMargin = Math.max(0.03, (720 - safeHalf) / 1440);
    return { tMargin, tSpan: 1 - 2 * tMargin };
  }

  let walkwayLifeActive = false;
  let walkwayLifeRaf = 0;
  let walkwayLastTs = 0;

  function clearWalkwayActs(d) {
    d.classList.remove("act-sit", "act-phone", "act-talk", "act-talk-l", "act-talk-r", "face-l", "door-anim");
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

  function pickWalkPace(onPhone) {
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
    const onPhone = Boolean(p.phone) && p.state !== "enter" && p.state !== "exit" && p.state !== "inside";

    d.classList.toggle("walk", isWalking);
    d.classList.toggle("act-sit", isSitting);
    d.classList.toggle("act-phone", onPhone);
    d.classList.toggle("face-l", onPhone && p.dir < 0);
    d.classList.toggle("act-talk", isTalking);
    d.classList.toggle("act-talk-r", isTalking && p.talkSide === "r");
    d.classList.toggle("act-talk-l", isTalking && p.talkSide === "l");
    d.classList.toggle("door-anim", p.state === "enter" || p.state === "exit" || p.state === "inside");

    if (isWalking) {
      const effSpeed = p.state === "enter" || p.state === "exit" ? 0.016 : p.speed;
      const stride = Math.max(0.24, Math.min(0.8, 0.88 - effSpeed * 11.2)).toFixed(2);
      const lean =
        p.state === "enter" || p.state === "exit"
          ? "0"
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
    p.phone = Math.random() < 0.14;
    p.speed = pickWalkPace(p.phone);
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
    const { tMargin } = getWalkwayBounds();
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
        partner: null,
        talkSide: "r",
        until: now + 3200 + Math.random() * 6800,
        delayUntil: now + Math.random() * 900
      };
      d._wl = p;
      byDeck[deckIdx].push(d);
    });

    // Seed immediate natural life: ~7 talking pairs, ~10 sitting on the road border, ~8 on phone, ~6 entering buildings
    const used = new Set();
    byDeck.forEach((list, deckIdx) => {
      const deck = WALKWAY_DECKS[deckIdx];
      const visible = list
        .filter((d) => d._wl.t >= visMin && d._wl.t <= visMax)
        .sort((a, b) => a._wl.t - b._wl.t);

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
    if (!walkwayLifeActive) {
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
        d.style.left = `${px}%`;
        d.style.top = `${py}%`;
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
        d.style.left = `${px}%`;
        d.style.top = `${py}%`;
        d.style.zIndex = String(2 + p.deck);
        if (p.doorProg >= 1) {
          p.state = "walk";
          p.phone = Math.random() < 0.14;
          p.speed = pickWalkPace(p.phone);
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
        d.style.left = `${px}%`;
        d.style.top = `${py}%`;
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
          p.phone = Math.random() < 0.16;
          p.speed = pickWalkPace(p.phone);
          p.until = now + 4500 + Math.random() * 6500;
          sitCount = Math.max(0, sitCount - 1);
          syncWalkwayPose(d, p);
        } else if (p.state === "phone") {
          p.state = "walk";
          p.dir = Math.random() < 0.5 ? -1 : 1;
          p.phone = Math.random() < 0.35; // sometimes keep looking at phone while starting to stroll
          p.speed = pickWalkPace(p.phone);
          p.until = now + 3800 + Math.random() * 5800;
          phoneStandCount = Math.max(0, phoneStandCount - 1);
          syncWalkwayPose(d, p);
        } else {
          // Currently walking: choose a natural street action
          const inView = p.t >= visMin && p.t <= visMax;
          const roll = Math.random();
          let switched = false;

          if (inView && roll < 0.22 && talkCount < 16) {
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
                op.phone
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

          if (!switched && inView && roll >= 0.22 && roll < 0.4 && doorBusyCount < 14) {
            // Walk up to a nearby building doorway / stone arch and step inside
            const doorT = pickVisibleDoor(deck, visMin, visMax, p.t);
            p.state = "toDoor";
            p.doorT = doorT;
            p.phone = false;
            p.dir = doorT >= p.t ? 1 : -1;
            p.speed = 0.019 + Math.random() * 0.016;
            p.until = now + 15000;
            doorBusyCount++;
            syncWalkwayPose(d, p);
            switched = true;
          } else if (!switched && inView && roll >= 0.4 && roll < 0.56 && sitCount < 13) {
            p.state = "sit";
            p.phone = Math.random() < 0.32;
            p.until = now + 7500 + Math.random() * 8500;
            sitCount++;
            syncWalkwayPose(d, p);
            switched = true;
          } else if (!switched && inView && roll >= 0.56 && roll < 0.7 && phoneStandCount < 10) {
            p.state = "phone";
            p.phone = true;
            p.until = now + 3600 + Math.random() * 5200;
            phoneStandCount++;
            syncWalkwayPose(d, p);
            switched = true;
          }

          if (!switched) {
            // Vary walking speed, toggle phone while strolling, or casually reverse direction
            if (Math.random() < 0.18) p.dir = -p.dir;
            p.phone = Math.random() < 0.16;
            p.speed = pickWalkPace(p.phone);
            p.until = now + 3200 + Math.random() * 5600;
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
      d._x = px;
      d._y = py;
      d._tx = px;
      d._ty = py;
      d._wT = p.t;
      d.style.left = `${px}%`;
      d.style.top = `${py}%`;
      // Order front-to-back naturally: sitters on the curb in front of front-lane walkers in front of back-lane walkers
      d.style.zIndex = p.state === "sit" ? String(8 + p.deck) : String(2 + p.deck + (p.laneY > 1 ? 2 : 0));
    }

    walkwayLifeRaf = requestAnimationFrame(tickWalkwayLife);
  }

  function layout(s) {
    const P = [];
    const Lb = [];

    if (s.map === "dots") {
      const ns = Object.keys(PR);
      const tot = ns.reduce((a, n) => a + PR[n][1], 0);
      const raw = ns.map((n) => (PR[n][1] / tot) * 100);
      const cnt = raw.map(Math.floor);
      raw
        .map((v, i) => [v - Math.floor(v), i])
        .sort((a, b) => b[0] - a[0])
        .slice(0, 100 - cnt.reduce((a, b) => a + b, 0))
        .forEach(([, i]) => cnt[i]++);

      ns.forEach((n, i) => {
        const c = cnt[i];
        if (!c) return;
        const center = SMOOTH_DOT_CENTERS[n] || [MC[n][0] + SMOOTH_OX, MC[n][1]];
        sunflower(center[0], center[1], c, 5.2, 0.9, 1.4).forEach((q) => {
          P.push([q[0], q[1], 0.54, n]);
        });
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
      const maxRows = isTwo ? 5 : isFour ? 6 : 8;
      const stepX = 15.6;
      const stepY = 27.5;
      const gap = isTwo ? 28 : isFour ? 20 : sorted.length >= 4 ? 15 : 42;
      const minW = isTwo ? 66 : isFour ? 58 : sorted.length >= 4 ? 62 : 76;
      const baseY = isTwo ? 248 : isFour ? 256 : 266;

      const meta = sorted.map(([[key, n], gi]) => {
        const cols =
          n <= 3
            ? n
            : isTwo && n <= 6
              ? Math.ceil(n / 2)
              : Math.max(1, Math.ceil(n / maxRows));
        const rows = Math.ceil(n / cols);
        const w = Math.max(minW, (cols - 1) * stepX + 15);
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
            1
          ];
        }
        const nm = (s.lg.find((l) => l[0] === m.key) || [])[1];
        if (nm) Lb.push([cx, baseY + 24, nm, m.n]);
        cursorX += m.w + gap;
      });

      return { P, Lb };
    }

    const pr = PRESET[Math.min(g.length, 5)];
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
      short: UNIV_SHORT[u[0]] || u[0].replace(/ (University|College|National University|Inst\. of Technology)$/i, ""),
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
      [node.ug, "var(--c)", "UG"],
      [node.ma, "var(--o)", "MA"],
      [node.phd, "var(--u)", "PhD"],
      [node.lang, "var(--l)", "Lang"],
      [node.oth, "var(--n-dot)", "Other"]
    ];
    univInfo.innerHTML =
      `<span class="ui-rank">Rank #${node.rank} in Korea</span>` +
      `<div class="mi-head">` +
      `<span class="mi-title"><i style="background:${z.pals[0]}"></i>${node.eng}</span>` +
      (pinned ? `<button type="button" class="mi-close" aria-label="Reset campus selection">×</button>` : "") +
      `</div>` +
      `<span class="ui-kor">${node.kor} · ${node.regName}</span>` +
      `<p class="mi-main"><strong>${node.tot.toLocaleString("en-US")}</strong> students (${share}%)</p>` +
      `<div class="ui-stack">${segs
        .filter(([v]) => v > 0)
        .map(([v, col]) => `<i style="width:${pct(v)}%;background:${col}"></i>`)
        .join("")}</div>` +
      `<div class="ui-break">${segs
        .filter(([v]) => v > 0)
        .map(([v, , lab]) => `<span>${lab} <b>${v.toLocaleString("en-US")}</b></span>`)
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
      ctx.font = '600 10px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = "#5d667e";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(val === 0 ? "0" : `${val / 1000}k`, padL - 9, y);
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
          ctx.font = '700 10.5px "DM Sans", system-ui, sans-serif';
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
    ctx.font = `${emph ? 700 : 600} ${emph ? 11 : 9.8}px "DM Sans", system-ui, sans-serif`;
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

    const fmtCount = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v));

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
        ctx.font = `${isST ? 700 : 600} ${isST ? 10.5 : 9.8}px "DM Sans", system-ui, sans-serif`;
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
      uDrag.startX = e.clientX;
      uDrag.startScroll = uScrollTargetX;
      uDrag.lastX = e.clientX;
      uDrag.lastT = performance.now();
      uDrag.vx = 0;
      uDrag.moved = false;
      uScrollVel = 0;
      univCanvas.classList.add("grabbing");
      try {
        univCanvas.setPointerCapture(e.pointerId);
      } catch (_) {
        // Ignore capture failure
      }
    });

    univCanvas.addEventListener("pointermove", (e) => {
      if (uDrag.active && e.pointerId === uDrag.pointerId) {
        const dx = e.clientX - uDrag.startX;
        if (Math.abs(dx) > 4) uDrag.moved = true;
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
            `<span class="ui-rank">No match in 389 campuses</span>` +
            `<p class="mi-meta" style="margin:4px 0 0">Try another English, Korean, or region name.</p>`;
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
      `<span class="cap2">All ${uNodes.length} host campuses · ${UNIV_TOTAL.toLocaleString("en-US")} students</span>`;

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

  // Subdivide world landmass polygons to <= 4 deg segments for smooth 3D orthographic horizon clipping
  const GLOBE_LAND_VECS = GLOBE_DATA.WORLD_LAND.map((ring) => {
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

  // Precompute all 191 countries with 3D surface vectors & elevated great-circle arcs to Seoul
  const gCountries = GLOBE_DATA.COUNTRIES.map((c, idx) => {
    const vec = latLonToVec(c[3], c[4]);
    const dot = Math.max(-1, Math.min(1, vec[0] * KOREA_VEC[0] + vec[1] * KOREA_VEC[1] + vec[2] * KOREA_VEC[2]));
    const omega = Math.acos(dot);
    let arc = null;
    if (omega > 0.015) {
      const sinO = Math.sin(omega);
      const arch = 0.07 + 0.24 * (omega / Math.PI);
      const N = 22;
      arc = [];
      for (let s = 0; s <= N; s++) {
        const t = s / N;
        const a = Math.sin((1 - t) * omega) / sinO;
        const b = Math.sin(t * omega) / sinO;
        const lift = 1 + arch * Math.sin(Math.PI * t);
        arc.push([
          (a * vec[0] + b * KOREA_VEC[0]) * lift,
          (a * vec[1] + b * KOREA_VEC[1]) * lift,
          (a * vec[2] + b * KOREA_VEC[2]) * lift
        ]);
      }
    }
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
      r: 2.3 + Math.min(5.2, Math.log10(Math.max(1, c[5])) * 1.05),
      sx: 0,
      sy: 0,
      sz: -1,
      vis: false
    };
  });

  const GLOBE_TOTAL = gCountries.reduce((a, c) => a + c.tot, 0) || UNIV_TOTAL;
  const GLOBE_GRAT = (() => {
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
    return lines;
  })();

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
    gCy = gH * 0.52;
    gR = Math.max(90, Math.min(gW, gH) * 0.42);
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
      [c.ug, "var(--c)", "UG"],
      [c.grad, "var(--o)", "Grad"],
      [c.lang, "var(--l)", "Lang"],
      [c.oth, "var(--n-dot)", "Other"]
    ];
    globeInfo.innerHTML =
      `<span class="ui-rank">Rank #${c.rank} of ${gCountries.length} · ${ct.name}</span>` +
      `<div class="mi-head">` +
      `<span class="mi-title"><i style="background:${ct.col}"></i>${c.eng}</span>` +
      `<button type="button" class="mi-close" aria-label="Close country details">×</button>` +
      `</div>` +
      `<span class="ui-kor">${c.kor}</span>` +
      `<p class="mi-main"><strong>${c.tot.toLocaleString("en-US")}</strong> ${c.tot === 1 ? "student" : "students"} (${share}%)</p>` +
      `<div class="ui-stack">${segs
        .filter(([v]) => v > 0)
        .map(([v, col]) => `<i style="width:${pct(v)}%;background:${col}"></i>`)
        .join("")}</div>` +
      `<div class="ui-break">${segs
        .filter(([v]) => v > 0)
        .map(([v, , lab]) => `<span>${lab} <b>${v.toLocaleString("en-US")}</b></span>`)
        .join("")}</div>`;
    globeInfo.classList.add("show");
  }

  function drawGlobeFrame() {
    gRaf = 0;
    if (!globeWrap || !globeWrap.classList.contains("show")) return;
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

    // 1. Soft luminous pastel atmospheric halo behind the 3D Earth
    const haloGrad = ctx.createRadialGradient(gCx, gCy, gR * 0.88, gCx, gCy, gR * 1.24);
    haloGrad.addColorStop(0, "rgba(156, 206, 248, 0.36)");
    haloGrad.addColorStop(0.5, "rgba(185, 169, 234, 0.16)");
    haloGrad.addColorStop(1, "rgba(78, 144, 224, 0)");
    ctx.beginPath();
    ctx.arc(gCx, gCy, gR * 1.24, 0, Math.PI * 2);
    ctx.fillStyle = haloGrad;
    ctx.fill();

    // 2. Clipped 3D ocean sphere + graticule + world landmasses + risograph granulation
    ctx.save();
    ctx.beginPath();
    ctx.arc(gCx, gCy, gR, 0, Math.PI * 2);
    ctx.clip();

    // Pastel sky-ocean 3D radial shading
    const oceanGrad = ctx.createRadialGradient(
      gCx - gR * 0.32,
      gCy - gR * 0.32,
      gR * 0.08,
      gCx,
      gCy,
      gR * 1.04
    );
    oceanGrad.addColorStop(0, "#eef6ff");
    oceanGrad.addColorStop(0.42, "#bddbf9");
    oceanGrad.addColorStop(0.82, "#7eb0ea");
    oceanGrad.addColorStop(1, "#557ec4");
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(gCx - gR - 2, gCy - gR - 2, gR * 2 + 4, gR * 2 + 4);

    // Delicate spherical graticule lines
    ctx.beginPath();
    for (let i = 0; i < GLOBE_GRAT.length; i++) {
      const seg = GLOBE_GRAT[i];
      let pen = false;
      for (let j = 0; j < seg.length; j++) {
        const [rx, ry, rz] = rotateGlobeVec(seg[j], cosLon, sinLon, cosLat, sinLat);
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

    // Unified, Chaikin-smoothed world continents & islands with exact 3D horizon-arc clipping
    ctx.fillStyle = "#f7f1e7";
    ctx.strokeStyle = "rgba(78, 144, 224, 0.34)";
    ctx.lineWidth = 0.85;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const TAU = Math.PI * 2;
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
        ctx.beginPath();
        for (let j = 0; j < n; j++) {
          const px = gCx + rot[j][0] * gR;
          const py = gCy - rot[j][1] * gR;
          if (j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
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
      ctx.beginPath();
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
      ctx.fill();

      // Stroke only the visible coastline arcs (avoid double-stroking the outer horizon rim)
      ctx.beginPath();
      for (let c = 0; c < chains.length; c++) {
        const pts = chains[c].pts;
        for (let k = 0; k < pts.length; k++) {
          if (k === 0) ctx.moveTo(pts[k][0], pts[k][1]);
          else ctx.lineTo(pts[k][0], pts[k][1]);
        }
      }
      ctx.stroke();
    }

    // Soft-light risograph paper grain matching the website's tactile finish
    if (pat) {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = pat;
      ctx.fillRect(gCx - gR - 2, gCy - gR - 2, gR * 2 + 4, gR * 2 + 4);
      ctx.restore();
    }

    // Subtle 3D spherical terminator shading & inner luminous rim
    const shadeGrad = ctx.createRadialGradient(
      gCx - gR * 0.34,
      gCy - gR * 0.34,
      gR * 0.25,
      gCx,
      gCy,
      gR
    );
    shadeGrad.addColorStop(0, "rgba(255, 255, 255, 0.1)");
    shadeGrad.addColorStop(0.65, "rgba(37, 44, 66, 0)");
    shadeGrad.addColorStop(1, "rgba(29, 36, 56, 0.34)");
    ctx.fillStyle = shadeGrad;
    ctx.fillRect(gCx - gR - 2, gCy - gR - 2, gR * 2 + 4, gR * 2 + 4);
    ctx.restore();

    // Crisp outer glass-like pastel rim around the Earth
    ctx.beginPath();
    ctx.arc(gCx, gCy, gR, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(253, 251, 248, 0.42)";
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // 3. Draw thin 3D great-circle lines from every sending country to South Korea
    const drawArc = (c, emph) => {
      if (!c.arc) return;
      const ct = GLOBE_CONTINENTS[c.cont] || { col: "#f59eb0", soft: "#fdfbf8" };
      const dim = gContFilter !== null && c.cont !== gContFilter && !emph;
      ctx.save();
      ctx.beginPath();
      let pen = false;
      for (let j = 0; j < c.arc.length; j++) {
        const [rx, ry, rz] = rotateGlobeVec(c.arc[j], cosLon, sinLon, cosLat, sinLat);
        const visible = rz >= -0.02 || rx * rx + ry * ry > 1.002;
        if (visible) {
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
      } else {
        const weight = Math.min(1, Math.log10(Math.max(1, c.tot)) / 5);
        ctx.strokeStyle = ct.soft;
        ctx.lineWidth = 0.5 + weight * 0.65;
        ctx.globalAlpha = dim ? 0.06 : 0.24 + weight * 0.34;
        ctx.stroke();
      }
      ctx.restore();
    };

    for (let i = 0; i < gCountries.length; i++) {
      const c = gCountries[i];
      if (c === gHover || c === gSelected) continue;
      drawArc(c, false);
    }

    // 4. Project & draw all visible country dots on the front hemisphere
    const visibleDots = [];
    for (let i = 0; i < gCountries.length; i++) {
      const c = gCountries[i];
      const [rx, ry, rz] = rotateGlobeVec(c.vec, cosLon, sinLon, cosLat, sinLat);
      c.sx = gCx + rx * gR;
      c.sy = gCy - ry * gR;
      c.sz = rz;
      c.vis = rz > 0.03;
      if (c.vis) visibleDots.push(c);
    }
    visibleDots.sort((a, b) => a.sz - b.sz);

    const drawDot = (c, emph) => {
      const ct = GLOBE_CONTINENTS[c.cont] || { col: "#e56a82", dk: "#b5405c" };
      const dim = gContFilter !== null && c.cont !== gContFilter && !emph;
      const rad = c.r * (emph ? 1.38 : 1);
      ctx.save();
      ctx.globalAlpha = dim ? 0.16 : 0.94;
      if (emph) {
        ctx.beginPath();
        ctx.arc(c.sx, c.sy, rad + 4.5, 0, Math.PI * 2);
        ctx.fillStyle = ct.soft;
        ctx.globalAlpha = 0.45;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      ctx.arc(c.sx, c.sy, rad, 0, Math.PI * 2);
      ctx.fillStyle = ct.col;
      ctx.fill();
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
      const lbl = `${tipNode.eng} · ${tipNode.tot.toLocaleString("en-US")}`;
      ctx.save();
      ctx.font = '700 11px "DM Sans", system-ui, sans-serif';
      const tw = ctx.measureText(lbl).width;
      const pw = tw + 14;
      const ph = 21;
      const px = Math.max(8, Math.min(gW - pw - 8, tipNode.sx - pw / 2));
      const py = Math.max(8, tipNode.sy - tipNode.r * 1.4 - ph - 6);
      roundRectPath(ctx, px, py, pw, ph, ph / 2);
      ctx.fillStyle = "rgba(253, 251, 248, 0.96)";
      ctx.fill();
      ctx.strokeStyle = ct.col;
      ctx.lineWidth = 1.4;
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
      `<span class="cap2">191 countries · ${GLOBE_TOTAL.toLocaleString("en-US")} students · 2026 Data</span>`;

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
    globeWrap.classList.add("show");
    if (viz1) viz1.classList.add("on-globe");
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
      gDrag.startX = e.clientX;
      gDrag.startY = e.clientY;
      gDrag.lastX = e.clientX;
      gDrag.lastY = e.clientY;
      gDrag.moved = false;
      gVelLon = 0;
      gVelLat = 0;
      globeCanvas.classList.add("grabbing");
      try {
        globeCanvas.setPointerCapture(e.pointerId);
      } catch (_) {
        // Ignore capture failure
      }
    });

    globeCanvas.addEventListener("pointermove", (e) => {
      if (gDrag.active && e.pointerId === gDrag.pointerId) {
        const dx = e.clientX - gDrag.lastX;
        const dy = e.clientY - gDrag.lastY;
        if (Math.hypot(e.clientX - gDrag.startX, e.clientY - gDrag.startY) > 4) {
          gDrag.moved = true;
        }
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

  function show(i) {
    sel = null;
    const s = S[i];
    legend.classList.remove("has-title");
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
      bars.classList.remove("show");
      startGlobe();
      return;
    }

    stopGlobe();
    stage.classList.remove("fade-out");

    if (s.univ) {
      stopAllWalkers();
      renderFlag(null);
      renderIllust(null);
      renderScene(null);
      renderMapInfo(null);
      stage.classList.remove("hide");
      stage.classList.add("fade-out");
      bars.classList.remove("show");
      uZoneFilter = null;
      renderUnivLegend();
      startUniv(true);
      return;
    }

    stopUniv();

    if (s.bars) {
      stopAllWalkers();
      renderFlag(null);
      renderIllust(null);
      renderScene(null);
      renderMapInfo(null);
      stage.classList.add("hide");
      bars.classList.add("show");
      const b = s.bars;
      const isCmp = Boolean(b.base);
      const scalePct = isCmp ? 80 : 76;
      const basePct = isCmp ? (b.base / b.max) * scalePct : 0;

      bars.classList.toggle("cmp", isCmp);
      bars.innerHTML =
        b.rows
          .map(([label, value, colorKey, text, desc], idx) => {
            const widthPct = (Math.abs(value) / b.max) * scalePct;
            const fill = C[colorKey] ? `var(--${colorKey}-g)` : colorKey;
            const prevFill = C[colorKey] ? `var(--${colorKey}-dk-g)` : "var(--g)";
            let trackHtml;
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
              trackHtml =
                `<div class="track track-cmp">` +
                `<div class="bar-slot${isShrink ? " shrink" : ""}" style="width:${slotPct}%">` +
                yrLabels +
                `<div class="bar" data-w="${curInSlot}" style="background:${fill}"></div>` +
                `<div class="bar bar-prev" data-w="${prevInSlot}" style="background:${prevFill}"></div>` +
                `</div>` +
                `<b class="val">${text || value.toLocaleString("en-US")}</b>` +
                `</div>`;
            } else {
              trackHtml =
                `<div class="track">` +
                `<div class="bar" data-w="${widthPct}" style="background:${fill}"></div>` +
                `<b class="val">${text || value.toLocaleString("en-US")}</b>` +
                `</div>`;
            }
            if (desc) {
              const txColor = C[colorKey] ? `var(--${colorKey}-tx)` : "var(--mute)";
              return (
                `<div class="row has-desc">` +
                `<span class="lab">${label}</span>` +
                `<div class="track-col">${trackHtml}<span class="bd-out" style="color:${txColor}">${desc}</span></div>` +
                `</div>`
              );
            }
            return `<div class="row"><span class="lab">${label}</span>${trackHtml}</div>`;
          })
          .join("");
      legend.classList.toggle("has-title", Boolean(isCmp && b.title));
      legend.innerHTML = isCmp
        ? `<span class="lg-title">${b.title || "Enrollment overview in one year"}</span>` +
        `<span class="cap2">${b.cap}</span>`
        : b.lg
          ? b.lg.map(([k, n]) => `<span><i style="background:${C[k]}"></i>${n}</span>`).join("") +
          `<span class="cap2">${b.cap}</span>`
          : `<span class="cap">${b.cap}</span>`;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          syncBaseLine();
          bars.querySelectorAll(".bar").forEach((x) => {
            x.style.width = `${x.dataset.w}%`;
          });
        })
      );
      return;
    }

    if (stage.classList.contains("hide")) {
      stage.classList.remove("hide");
      void stage.offsetWidth;
    }
    bars.classList.remove("show");
    stage.classList.toggle("on-map", Boolean(s.map));
    renderFlag(s.flag);
    renderIllust(s.illust);
    renderScene(s.scene);

    const wasOnWalkways = dots.every((d) => typeof d._wDeck === "number") && !stage.classList.contains("on-map");
    stopWalkwayLife();
    if (s.scene !== "walkways") {
      dots.forEach((d) => {
        d._wDeck = undefined;
        d._wT = undefined;
      });
    }

    const fade = Boolean(s.map) && s.map !== "dots";
    const L = fade ? { P: [], Lb: [] } : layout(s);
    const pct = (x, y) => [((x + 60) / 440) * 100, (y / 379) * 100];

    const slots = [];
    if (!fade) {
      if (s.map) {
        for (let j = 0; j < dots.length; j++) {
          const q = L.P[j] || [160, 190, 1];
          const [x, y] = pct(q[0], q[1]);
          const prov = q[3] || "";
          slots.push({ x, y, s: q[2], key: dotsRegionKey(prov), prov });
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

    // If transitioning directly from the standing walkways step into the alive walkways step,
    // keep each person right where they stand and immediately bring them to life!
    const keepInPlaceAlive = Boolean(s.alive && wasOnWalkways && !reducedMotion.matches);

    // Preserve each person's color/country identity so icons physically walk to their new group position
    const assigned = new Map();
    if (!fade && !keepInPlaceAlive && slots.length === dots.length) {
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
        const sl = assigned.get(d) || slots[j] || { x: 50, y: 50, s: 1, key: "n", prov: "" };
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

        const dx = x - d._x;
        const dy = y - d._y;
        const dist = Math.hypot(dx, dy);

        if (instant || dist < 0.3) {
          d._x = x;
          d._y = y;
          d._tx = x;
          d._ty = y;
          d._moving = false;
          d.style.left = `${x}%`;
          d.style.top = `${y}%`;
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

    if (s.alive && !fade) {
      startWalkwayLife();
    }

    labs.forEach((el, j) => {
      const t = L.Lb[j];
      if (t) {
        const [x, y] = pct(t[0], t[1]);
        el.style.left = `${x}%`;
        el.style.top = `${y}%`;
        el.innerHTML = t.length > 3 ? `${t[2]}<b>${t[3]}</b>` : t[2];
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
    '<filter id="bar-grain" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.92" numOctaves="3" seed="11" result="n"/>' +
    '<feColorMatrix type="matrix" in="n" result="g" values="0.56 0.56 0.56 0 -0.33 0.56 0.56 0.56 0 -0.33 0.56 0.56 0.56 0 -0.33 0 0 0 0 0.32"/>' +
    '<feComposite in="g" in2="SourceAlpha" operator="in" result="cg"/>' +
    '<feBlend in="cg" in2="SourceGraphic" mode="soft-light"/>' +
    "</filter>" +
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
    barSvg += `<rect class="seg" data-y="${y}" x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${BW}" height="${h.toFixed(1)}" rx="3" fill="url(#bg-o)" filter="url(#bar-grain)" opacity="0"/>`;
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
  const LL = { c: "China", v: "Vietnam", u: "Uzbekistan", o: "Everyone else (incl. Nepal & Mongolia)" };
  const LS = { c: "China", v: "Vietnam", u: "Uzbekistan", o: "Others" };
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
    let defs =
      "<defs>" +
      '<filter id="line-grain" x="-8%" y="-35%" width="116%" height="170%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="3" seed="19" result="n"/>' +
      '<feColorMatrix type="matrix" in="n" result="g" values="0.68 0.68 0.68 0 -0.48 0.68 0.68 0.68 0 -0.48 0.68 0.68 0.68 0 -0.48 0 0 0 0 0.44"/>' +
      '<feComposite in="g" in2="SourceAlpha" operator="in" result="cg"/>' +
      '<feBlend in="cg" in2="SourceGraphic" mode="soft-light"/>' +
      "</filter>";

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
        `<path class="ln-glow" d="${fullPath}" stroke="url(#sg-${k})" fill="none" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round" filter="url(#line-grain)" opacity="0.28"/>` +
        `<path class="ln" d="${fullPath}" stroke="url(#sg-${k})" fill="none" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" filter="url(#line-grain)"/>` +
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
  const periodColor = (y) => {
    const p = periodSteps.find((s) => y >= s.from && y <= s.lim);
    return p ? `url(#bg-${p.col})` : "url(#bg-o)";
  };

  function tip(y) {
    if (!cur2) return;
    const targetYear = y || cur2.lim;
    const li = targetYear - 1999;
    const x = Math.max(60, Math.min(CW - 60, CL + li * SP + SP / 2));
    tv.textContent = (y ? `${y} · ` : "") + TOT[li].toLocaleString("en-US");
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
      lg2.innerHTML = `<button type="button" id="oth" class="oth-btn${s.hl.includes("o") ? " pulse" : ""}"><i style="background:${LC.o}"></i>See the other countries ▸</button>`;
      if (cap2) {
        cap2.textContent = s.note || "";
        cap2.classList.toggle("show", Boolean(s.note));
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
  const DR_EXCLUDED = new Set(["China", "Vietnam", "Uzbekistan", ...DR.slice(0, -1).map((x) => x[0])]);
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
        return `<p class="dmore-empty">No countries match “${q}”.</p>`;
      }
      return filtered
        .map((c) => {
          const col = (conts[c[2]] && conts[c[2]].col) || "var(--o)";
          return (
            `<div class="dmore-item">` +
            `<span class="dmore-name"><i style="background:${col}"></i>${c[0]}</span>` +
            `<b class="dmore-val">${c[5].toLocaleString("en-US")}</b>` +
            `</div>`
          );
        })
        .join("");
    };

    const totalMore = DR_MORE.reduce((a, c) => a + c[5], 0);
    drill.innerHTML =
      `<button type="button" class="dmore-back" aria-label="Back to summary">← Back</button>` +
      `<button type="button" class="dx" aria-label="Close">×</button>` +
      `<h3>${DR_MORE.length} more countries</h3>` +
      `<p>${totalMore.toLocaleString("en-US")} students from ${DR_MORE.length} countries and territories, April 2026</p>` +
      `<input type="search" class="dmore-search" id="dmoreSearch" placeholder="Search ${DR_MORE.length} countries…" autocomplete="off" aria-label="Search the ${DR_MORE.length} more countries">` +
      `<div class="dmore-list" id="dmoreList">${renderItems("")}</div>` +
      `<small>Source: KEDI 2026 international student statistics (191 countries total). Press Esc or tap × to close.</small>`;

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
      `<button type="button" class="dx" aria-label="Close">×</button>` +
      `<h3>What’s inside “Others”?</h3>` +
      `<p>The 110,864 students from outside China, Vietnam and Uzbekistan, by country, April 2026</p>` +
      `<div class="dbars">${DR.map(([name, count], idx) => {
        const isMore = idx === DR.length - 1;
        return (
          `<div class="row${isMore ? " row-more" : ""}"${isMore ? ' role="button" tabindex="0" aria-label="Show all 176 more countries"' : ""}>` +
          `<span class="lab">${isMore ? `${name} ▸` : name}</span><div class="track">` +
          `<div class="bar" data-w="${(count / 30000) * 76}" style="background:${isMore ? "linear-gradient(90deg,#7884a1,#b4bacd)" : "var(--o-g)"}"></div>` +
          `<b class="val">${count.toLocaleString("en-US")}</b></div></div>`
        );
      }).join("")}</div>` +
      `<small>Source: KEDI 2026 international student statistics (191 countries total). Press Esc or tap × to go back.</small>`;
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
    if (!cur2 || cur2.mode !== "l") return;

    const vx = clientToSvgX(c2, e.clientX, e.clientY);
    const maxIdx = Math.floor(curR + 1e-6);
    const idx = Math.max(0, Math.min(maxIdx, Math.round((vx - X0) / (XW / MAX_I))));

    gd.setAttribute("x1", X(idx));
    gd.setAttribute("x2", X(idx));
    gd.setAttribute("opacity", 1);

    const capEl = document.getElementById("cap2");
    if (capEl) {
      capEl.textContent =
        `${YR[idx]} · ` +
        KO.map((k) => `${LS[k]} ${SER[k][idx].toLocaleString("en-US")}`).join(" · ");
    }
  });

  c2.addEventListener("pointerleave", () => {
    gd.setAttribute("opacity", 0);
    const capEl = document.getElementById("cap2");
    if (capEl && cur2 && cur2.note) capEl.textContent = cur2.note;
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

  const chinaIdx = S.findIndex((s) => s.h === "China");
  const globeIdx = S.findIndex((s) => s.globe);
  let duskLevel = 0;

  function applyDusk(level, slowExit) {
    const t = Math.max(0, Math.min(1, level));
    duskLevel = t;
    if (!viz1) return;
    const mid = Math.sin(Math.PI * t);
    const skyOp = Math.min(1, Math.max(0, (t - 0.04) / 0.62));
    viz1.classList.toggle("dusk-exit", Boolean(slowExit));
    viz1.classList.toggle("dusk-mid", t >= 0.14 && t < 0.5);
    viz1.classList.toggle("dusk-dark", t >= 0.5);
    viz1.style.setProperty("--dusk", t.toFixed(3));
    viz1.style.setProperty("--dusk-sky", skyOp.toFixed(3));
    viz1.style.setProperty("--dusk-wash", `rgba(126, 118, 186, ${(mid * 0.28).toFixed(3)})`);
    viz1.style.setProperty("--dusk-glow-a", `rgba(229, 106, 130, ${(mid * 0.14).toFixed(3)})`);
    viz1.style.setProperty("--dusk-glow-b", `rgba(78, 144, 224, ${(mid * 0.18).toFixed(3)})`);
  }

  let rafId = 0;

  function updateProgress() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.max(0, Math.min(100, (window.scrollY / maxScroll) * 100)) : 0;
    prog.style.width = `${pct}%`;

    if (pageScenery) {
      const vh = window.innerHeight || 1;
      const scFactor = Math.max(0, Math.min(1, (window.scrollY - vh * 0.12) / (vh * 0.62)));
      const duskFade = Math.max(0, 1 - duskLevel * 1.15);
      const maxOp = window.innerWidth <= 760 ? 0.28 : 0.58;
      pageScenery.style.opacity = (scFactor * duskFade * maxOp).toFixed(3);
      const p = pct / 100;
      // Glide smoothly down the 400vh side-margin storybook illustration as the user scrolls
      pageSides.forEach((svg) => {
        const travel = Math.max(0, svg.clientHeight - vh);
        svg.style.transform = `translateY(${(-p * travel).toFixed(1)}px)`;
      });
      if (!reducedMotion.matches) {
        const yFar = `translateY(${(p * 110).toFixed(1)}px)`;
        const yMid = `translateY(${(p * 52).toFixed(1)}px)`;
        scFar.forEach((el) => { el.style.transform = yFar; });
        scMid.forEach((el) => { el.style.transform = yMid; });
      }
    }
  }

  function sync() {
    rafId = 0;

    const vh = window.innerHeight || 1;
    const line = vh * (window.innerWidth <= 760 ? 0.85 : 0.55);
    let handledDusk = false;

    groups.forEach((g) => {
      const r = g.w.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;

      const stepEls = [...g.el.children];
      const centers = stepEls.map((el) => {
        const box = el.firstElementChild.getBoundingClientRect();
        return box.top + box.height / 2;
      });

      let active = 0;
      centers.forEach((c, idx) => {
        if (c <= line) active = idx;
      });

      if (g.el === steps && chinaIdx >= 0 && globeIdx > chinaIdx) {
        handledDusk = true;
        const cChina = centers[chinaIdx];
        const cGlobe = centers[globeIdx];
        const cAfter = globeIdx + 1 < centers.length ? centers[globeIdx + 1] : Infinity;

        if (cAfter <= line) {
          applyDusk(0, true);
        } else {
          const yStart = cChina - vh * 0.52;
          const yEnd = cGlobe - vh * 0.1;
          const span = Math.max(1, yEnd - yStart);
          const u = Math.max(0, Math.min(1, (line - yStart) / span));
          applyDusk(u, false);
        }
      }

      stepEls.forEach((el, idx) => el.classList.toggle("on", idx === active));

      if (active !== g.i) {
        g.i = active;
        g.fn(active);
      }

      if (g.pf) {
        const t =
          active < centers.length - 1
            ? Math.max(0, Math.min(1, (line - centers[active]) / (centers[active + 1] - centers[active])))
            : 0;
        g.pf(active, t);
      }
    });

    if (!handledDusk && duskLevel !== 0) {
      applyDusk(0, false);
    }

    updateProgress();
  }

  function syncBaseLine() {
    const line = bars.querySelector(".base-line");
    if (!line || !bars.classList.contains("show")) return;
    const slots = bars.querySelectorAll(".bar-slot");
    if (!slots.length) return;
    const br = bars.getBoundingClientRect();
    const first = slots[0].getBoundingClientRect();
    const last = slots[slots.length - 1].getBoundingClientRect();
    line.style.top = `${first.top - br.top}px`;
    line.style.height = `${last.bottom - first.top}px`;
  }

  const requestSync = () => {
    if (!rafId) rafId = requestAnimationFrame(sync);
  };

  window.addEventListener("scroll", requestSync, { passive: true });
  window.addEventListener("resize", () => {
    requestSync();
    syncBaseLine();
    if (univWrap && univWrap.classList.contains("show")) {
      layoutUniv(false);
      redrawUniv();
    }
    if (globeWrap && globeWrap.classList.contains("show")) {
      layoutGlobe();
      redrawGlobe();
    }
  });
  window.addEventListener("load", requestSync);

  // Ensure initial state renders cleanly even on short viewports
  show2(0);
  groups[1].i = 0;
  sync();
})();
