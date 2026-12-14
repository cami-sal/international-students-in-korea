/*!
 * International Students in Korea — Generative Web Audio Ambient Soundtrack
 * Copyright © 2026 Camila Saldivia. All rights reserved.
 */
(() => {
  "use strict";

  const STORAGE_KEY = "korea_ambient_music";
  const btn = document.getElementById("musicToggle");
  const labelEl = btn ? btn.querySelector(".music-label") : null;

  const isKo = () => document.documentElement.lang === "ko";

  // MIDI note to Hz
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // Warm 8-bar F-major / D-minor chill felt-piano progression (66 BPM)
  const BEAT = 60 / 66;
  const BAR = BEAT * 4;
  const PROGRESSION = [
    // Fmaj9
    { pad: [53, 60, 64], chord: [53, 60, 64, 67, 69], mel: [72, 74, 77, 79, 81] },
    // Dm9
    { pad: [50, 57, 64], chord: [50, 57, 60, 64, 65], mel: [72, 74, 76, 77, 81] },
    // Bbmaj9
    { pad: [46, 53, 60], chord: [46, 53, 57, 60, 62], mel: [69, 72, 74, 77, 79] },
    // C6/9
    { pad: [48, 55, 62], chord: [48, 55, 57, 62, 64], mel: [72, 74, 76, 79, 81] },
    // Am7
    { pad: [45, 52, 60], chord: [45, 52, 55, 60, 64], mel: [72, 74, 76, 79, 84] },
    // Dm9
    { pad: [50, 57, 64], chord: [50, 57, 60, 64, 69], mel: [72, 74, 77, 79, 81] },
    // Gm9
    { pad: [43, 50, 58], chord: [43, 50, 53, 57, 58], mel: [69, 72, 74, 77, 79] },
    // C9sus4
    { pad: [48, 55, 62], chord: [48, 55, 58, 62, 65], mel: [72, 74, 77, 79, 81] }
  ];

  // Deterministic gentle melodic phrases (beat offsets + scale degree) across a 16-bar arc
  const MELODY_PATTERNS = [
    [[1.5, 2, 0.72], [2.75, 4, 0.56]],
    [[1.0, 3, 0.64], [2.5, 1, 0.52], [3.5, 0, 0.44]],
    [[1.5, 4, 0.68], [3.0, 2, 0.54]],
    [[0.75, 1, 0.55], [2.25, 3, 0.64], [3.25, 2, 0.45]],
    [[1.5, 4, 0.62], [2.5, 2, 0.5]],
    [[1.25, 1, 0.58], [2.75, 3, 0.62]],
    [[1.5, 2, 0.6], [3.0, 0, 0.48]],
    [[1.0, 3, 0.56], [2.5, 1, 0.52]]
  ];

  let ctx = null;
  let masterGain = null;
  let dryBus = null;
  let wetBus = null;
  let padFilter = null;
  let lfoOsc = null;
  let schedTimer = 0;
  let nextBarTime = 0;
  let barIdx = 0;
  let playing = false;
  let userMuted = false;
  let armedGesture = false;

  try {
    userMuted = sessionStorage.getItem(STORAGE_KEY) === "off";
  } catch (_) {
    userMuted = false;
  }

  function savePref(on) {
    try {
      sessionStorage.setItem(STORAGE_KEY, on ? "on" : "off");
    } catch (_) {
      /* ignore */
    }
  }

  function syncButton() {
    if (!btn) return;
    const ko = isKo();
    btn.classList.toggle("is-playing", playing);
    btn.setAttribute("aria-pressed", String(playing));
    btn.setAttribute(
      "aria-label",
      playing
        ? ko ? "배경 음악 끄기" : "Pause relaxing music"
        : ko ? "배경 음악 켜기" : "Play relaxing music"
    );
    btn.title = playing
      ? ko ? "배경 음악 일시정지" : "Pause ambient music"
      : ko ? "잔잔한 배경 음악 재생" : "Play relaxing ambient music";
    if (labelEl) {
      labelEl.textContent = ko ? "음악" : "Music";
    }
  }

  function buildWarmImpulse(audioCtx, duration = 2.8) {
    const sr = audioCtx.sampleRate;
    const len = Math.floor(sr * duration);
    const buf = audioCtx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      const alpha = ch === 0 ? 0.14 : 0.125;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, 2.7) * Math.min(1, i / (sr * 0.035));
        const white = Math.random() * 2 - 1;
        lp += alpha * (white - lp);
        data[i] = lp * env * 0.85;
      }
    }
    return buf;
  }

  function ensureAudio() {
    if (ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      ctx = new AudioCtx();
    } catch (_) {
      return false;
    }

    // Gentle master lowpass + soft limiter so output is always silky & non-fatiguing
    const masterLp = ctx.createBiquadFilter();
    masterLp.type = "lowpass";
    masterLp.frequency.value = 2600;
    masterLp.Q.value = 0.5;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 20;
    comp.ratio.value = 3;
    comp.attack.value = 0.04;
    comp.release.value = 0.28;

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    dryBus = ctx.createGain();
    dryBus.gain.value = 0.78;

    const convolver = ctx.createConvolver();
    convolver.buffer = buildWarmImpulse(ctx, 2.8);

    wetBus = ctx.createGain();
    wetBus.gain.value = 0.42;

    dryBus.connect(masterLp);
    wetBus.connect(convolver);
    convolver.connect(masterLp);

    masterLp.connect(comp);
    comp.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Breathing filter for warm background pad
    padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 460;
    padFilter.Q.value = 0.7;
    padFilter.connect(dryBus);
    padFilter.connect(wetBus);

    lfoOsc = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfoOsc.type = "sine";
    lfoOsc.frequency.value = 0.065;
    lfoGain.gain.value = 140;
    lfoOsc.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);
    lfoOsc.start();

    return true;
  }

  // Warm felt-piano tone: fundamental + subtle 2nd & 3rd overtone through a warm lowpass
  function playFeltNote(midi, time, duration, velocity, pan = 0) {
    if (!ctx || !dryBus) return;
    const freq = mtof(midi);

    const env = ctx.createGain();
    const peak = Math.max(0.005, velocity * 0.145);
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.026);
    env.gain.exponentialRampToValueAtTime(peak * 0.34, time + duration * 0.42);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(Math.min(2200, freq * 3.4 + 420), time);
    lp.frequency.exponentialRampToValueAtTime(Math.max(460, freq * 1.5), time + duration * 0.85);

    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, time);

    const osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, time);
    const g2 = ctx.createGain();
    g2.gain.value = 0.11;

    osc1.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    lp.connect(env);

    if (typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(pan, time);
      env.connect(panner);
      panner.connect(dryBus);
      panner.connect(wetBus);
    } else {
      env.connect(dryBus);
      env.connect(wetBus);
    }

    const stopAt = time + duration + 0.06;
    osc1.start(time);
    osc2.start(time);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  // Velvet slow-swell background pad voice
  function playPadChord(notes, time, duration) {
    if (!ctx || !padFilter) return;
    const env = ctx.createGain();
    const peak = 0.042;
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + Math.min(1.6, duration * 0.4));
    env.gain.setValueAtTime(peak, time + duration * 0.7);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration + 1.3);
    env.connect(padFilter);

    const stopAt = time + duration + 1.4;
    notes.forEach((midi, idx) => {
      const base = mtof(midi);
      [-3.5, 3.5].forEach((cents) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(base, time);
        osc.detune.setValueAtTime(cents, time);
        osc.connect(env);
        osc.start(time);
        osc.stop(stopAt);
      });
    });
  }

  function scheduleBar(index, startTime) {
    const step = PROGRESSION[index % PROGRESSION.length];
    const cycle = Math.floor(index / PROGRESSION.length);

    // 1. Warm sustained pad underneath
    playPadChord(step.pad, startTime, BAR);

    // 2. Softly rolled felt-piano chord on beat 1
    step.chord.forEach((midi, i) => {
      const roll = i * 0.048 + (i % 2) * 0.008;
      const vel = (i === 0 ? 0.82 : 0.62 - i * 0.04) * (0.94 + ((index + i) % 3) * 0.04);
      const pan = -0.22 + (i / Math.max(1, step.chord.length - 1)) * 0.44;
      playFeltNote(midi, startTime + roll, BAR * 1.15, vel, pan);
    });

    // 3. Gentle inner-voice pulse on beat 3 (soft rocking lullaby feel)
    const innerNote = step.chord[Math.min(step.chord.length - 1, 2 + (index % 2))];
    playFeltNote(innerNote, startTime + BEAT * 2.0, BEAT * 2.4, 0.36, 0.14);

    // 4. Delicate sparse upper melody (skipping occasional bars for breathing space)
    if (cycle % 2 === 0 || index % 2 === 1) {
      const pattern = MELODY_PATTERNS[index % MELODY_PATTERNS.length];
      pattern.forEach(([beatOff, deg, vel], j) => {
        const note = step.mel[(deg + cycle) % step.mel.length];
        const pan = j % 2 === 0 ? 0.24 : -0.2;
        playFeltNote(note, startTime + beatOff * BEAT, BEAT * 2.6, vel * 0.58, pan);
      });
    }
  }

  function runScheduler() {
    if (!playing || !ctx || ctx.state !== "running") return;
    const lookahead = 0.6;
    while (nextBarTime < ctx.currentTime + lookahead) {
      scheduleBar(barIdx, nextBarTime);
      nextBarTime += BAR;
      barIdx++;
    }
  }

  function startScheduler() {
    if (schedTimer || !ctx) return;
    nextBarTime = ctx.currentTime + 0.08;
    runScheduler();
    schedTimer = window.setInterval(runScheduler, 200);
  }

  function stopScheduler() {
    if (schedTimer) {
      clearInterval(schedTimer);
      schedTimer = 0;
    }
  }

  async function startMusic(isUserAction) {
    if (!ensureAudio()) return false;
    if (isUserAction) {
      userMuted = false;
      savePref(true);
    }
    try {
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
    } catch (_) {
      return false;
    }
    if (ctx.state !== "running") return false;

    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.exponentialRampToValueAtTime(0.46, now + 1.35);

    playing = true;
    startScheduler();
    syncButton();
    disarmGestureListeners();
    return true;
  }

  function pauseMusic(isUserAction) {
    if (isUserAction) {
      userMuted = true;
      savePref(false);
      disarmGestureListeners();
    }
    playing = false;
    stopScheduler();
    syncButton();

    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      const refCtx = ctx;
      window.setTimeout(() => {
        if (!playing && refCtx.state === "running") {
          refCtx.suspend().catch(() => {});
        }
      }, 500);
    }
  }

  function onFirstGesture(e) {
    if (userMuted || playing) {
      disarmGestureListeners();
      return;
    }
    // If user directly clicked the music button, let its own click handler decide
    if (btn && e && e.target && btn.contains(e.target)) return;
    startMusic(false);
  }

  function armGestureListeners() {
    if (armedGesture || userMuted) return;
    armedGesture = true;
    window.addEventListener("pointerdown", onFirstGesture, { passive: true });
    window.addEventListener("keydown", onFirstGesture, { passive: true });
  }

  function disarmGestureListeners() {
    if (!armedGesture) return;
    armedGesture = false;
    window.removeEventListener("pointerdown", onFirstGesture);
    window.removeEventListener("keydown", onFirstGesture);
  }

  if (btn) {
    btn.addEventListener("click", () => {
      if (playing) {
        pauseMusic(true);
      } else {
        startMusic(true);
      }
    });
  }

  // Pause gently when tab is backgrounded, resume softly when returning
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (playing) {
        stopScheduler();
        if (ctx && ctx.state === "running") ctx.suspend().catch(() => {});
      }
    } else if (playing && ctx) {
      ctx
        .resume()
        .then(() => {
          if (playing) startScheduler();
        })
        .catch(() => {});
    }
  });

  syncButton();

  // Attempt immediate start if user didn't mute; fall back cleanly to first gesture per browser policy
  if (!userMuted) {
    startMusic(false).then((started) => {
      if (!started && !userMuted) armGestureListeners();
    });
  }
})();
