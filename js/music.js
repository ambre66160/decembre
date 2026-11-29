/* =====================================================================
   Son : boîte à musique synthétisée (Web Audio) + effets + lecteur vocal
   Toutes les mélodies sont des chants traditionnels du domaine public.
   ===================================================================== */

const MELODIES = {
  // Vive le vent / Jingle Bells
  jingle: { tempo: 168, bar: 4, notes:
    "E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 " +
    "F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2" },
  // We Wish You a Merry Christmas
  wish: { tempo: 150, bar: 3, pickup: 1, notes:
    "D5:1 G5:1 G5:.5 A5:.5 G5:.5 F#5:.5 E5:1 E5:1 E5:1 A5:1 A5:.5 B5:.5 A5:.5 G5:.5 " +
    "F#5:1 D5:1 D5:1 B5:1 B5:.5 C6:.5 B5:.5 A5:.5 G5:1 E5:1 D5:.5 D5:.5 E5:1 A5:1 F#5:1 G5:3" },
  // Deck the Halls
  deck: { tempo: 140, bar: 4, notes:
    "G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 " +
    "G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:3" },
  // The First Noël
  noel: { tempo: 132, bar: 3, pickup: 1, notes:
    "E5:.5 D5:.5 C5:1.5 D5:.5 E5:.5 F5:.5 G5:2 A5:.5 B5:.5 C6:1 B5:1 A5:1 G5:2 " +
    "A5:.5 B5:.5 C6:1 B5:1 A5:1 G5:1 A5:1 B5:1 C6:1 G5:1 F5:1 E5:3" },
  // Hark! The Herald Angels Sing
  hark: { tempo: 126, bar: 4, notes:
    "D5:1 G5:1 G5:1.5 F#5:.5 G5:1 B5:1 B5:1 A5:1 D6:1 D6:1 D6:1.5 C6:.5 B5:1 A5:1 B5:2 " +
    "D5:1 G5:1 G5:1.5 F#5:.5 G5:1 B5:1 B5:1 A5:1 D6:1 A5:1 A5:1.5 F#5:.5 F#5:1 E5:1 D5:2" },
  // Carol of the Bells (ostinato)
  carol: { tempo: 190, bar: 3, notes:
    "Bb5:1 A5:.5 Bb5:.5 G5:1 Bb5:1 A5:.5 Bb5:.5 G5:1 Bb5:1 A5:.5 Bb5:.5 G5:1 Bb5:1 A5:.5 Bb5:.5 G5:1 " +
    "D6:1 C6:.5 D6:.5 Bb5:1 D6:1 C6:.5 D6:.5 Bb5:1 G6:1 F6:.5 G6:.5 D6:1 G6:1 F6:.5 G6:.5 D6:1 " +
    "Bb5:1 A5:.5 Bb5:.5 G5:1 Bb5:1 A5:.5 Bb5:.5 G5:1 G5:3" },
  // Douce nuit / Silent Night (6/8, unité = croche)
  silent: { tempo: 150, bar: 6, notes:
    "G5:1.5 A5:.5 G5:1 E5:3 G5:1.5 A5:.5 G5:1 E5:3 D6:2 D6:1 B5:3 C6:2 C6:1 G5:3 " +
    "A5:2 A5:1 C6:1.5 B5:.5 A5:1 G5:1.5 A5:.5 G5:1 E5:3" },
  // Joy to the World
  joy: { tempo: 116, bar: 2, notes:
    "C6:1 B5:.75 A5:.25 G5:1.5 F5:.5 E5:1 D5:1 C5:1.5 G5:.5 A5:1.5 A5:.5 B5:1.5 B5:.5 C6:3 " +
    "C6:.5 C6:.5 B5:.5 A5:.5 G5:.5 G5:.75 F5:.25 E5:.5 C6:.5 C6:.5 B5:.5 A5:.5 G5:.5 G5:.75 F5:.25 E5:1 C5:2" },
};

const Sound = (() => {
  let ctx = null, master, sfx, music, ambientBus, reverb, noiseBuf;
  let enabled = true;
  const SEMI = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 };

  function freq(n) {
    const m = /^([A-G][#b]?)(\d)$/.exec(n);
    if (!m) return 440;
    const midi = 12 * (+m[2] + 1) + SEMI[m[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function makeImpulse(dur, decay) {
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  function makeNoise() {
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function init() {
    if (ctx) { if (ctx.state === "suspended" && !document.hidden) ctx.resume(); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = enabled ? 1 : 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);

    reverb = ctx.createConvolver();
    reverb.buffer = makeImpulse(3.2, 2.4);
    const wet = ctx.createGain(); wet.gain.value = 0.5;
    reverb.connect(wet); wet.connect(master);

    const bus = (vol, send) => {
      const g = ctx.createGain(); g.gain.value = vol; g.connect(master);
      const s = ctx.createGain(); s.gain.value = send; g.connect(s); s.connect(reverb);
      return g;
    };
    sfx = bus(0.9, 0.45);
    music = bus(0.85, 0.65);
    ambientBus = bus(0, 0.9);
    noiseBuf = makeNoise();

    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      document.hidden ? ctx.suspend() : ctx.resume();
    });
    return ctx;
  }

  /* ---------- Instrument : note de boîte à musique ---------- */
  const PARTIALS = [[1, 1, 1], [2, 0.32, 0.55], [3, 0.1, 0.35], [4.07, 0.06, 0.22], [6.3, 0.03, 0.12]];
  function bell(f, t, { vol = 0.2, dur = 2, dest = music } = {}) {
    for (const [ratio, amp, dec] of PARTIALS) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f * ratio;
      const end = t + dur * dec;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * amp, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      o.connect(g); g.connect(dest);
      o.start(t); o.stop(end + 0.05);
    }
    // léger chorus sur la fondamentale
    const o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o2.frequency.value = f * 1.004;
    g2.gain.setValueAtTime(0, t);
    g2.gain.linearRampToValueAtTime(vol * 0.25, t + 0.01);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.8);
    o2.connect(g2); g2.connect(dest);
    o2.start(t); o2.stop(t + dur);
  }

  function parse(str) {
    return str.trim().split(/\s+/).map(tok => {
      const [n, d] = tok.split(":");
      return [n, parseFloat(d)];
    });
  }

  /* ---------- Joue une mélodie, renvoie { stop, duration } ---------- */
  function melody(name, opts = {}) {
    if (!init()) return { stop() {}, duration: 0 };
    const m = MELODIES[name] || MELODIES.jingle;
    const spb = 60 / (m.tempo * (opts.tempoMul || 1));
    const vol = opts.vol ?? 0.22;
    const g = ctx.createGain();
    g.connect(opts.bus || music);
    const notes = parse(m.notes);
    let t = ctx.currentTime + (opts.delay ?? 0.05);
    let beat = -(m.pickup || 0);
    notes.forEach(([n, d], i) => {
      if (n !== "R") {
        const f = freq(n);
        const len = Math.max(1.6, d * spb * 3);
        bell(f, t, { vol, dur: len, dest: g });
        const pos = ((beat % m.bar) + m.bar) % m.bar;
        if (pos < 1e-6) bell(f / 2, t, { vol: vol * 0.45, dur: 3, dest: g });
        if (i === notes.length - 1) {
          bell(f / 2, t, { vol: vol * 0.5, dur: 4, dest: g });
          bell(f * 1.5, t + 0.08, { vol: vol * 0.3, dur: 3.5, dest: g });
          bell(f * 2, t + 0.16, { vol: vol * 0.25, dur: 3.5, dest: g });
        }
      }
      t += d * spb;
      beat += d;
    });
    const duration = t - ctx.currentTime + 1.5;
    let stopped = false;
    return {
      duration,
      stop() {
        if (stopped) return; stopped = true;
        g.gain.setTargetAtTime(0, ctx.currentTime, 0.18);
        setTimeout(() => g.disconnect(), 2000);
      },
    };
  }

  /* ---------- Musique d'ambiance (boucle douce) ---------- */
  const AMBIENT = ["silent", "deck", "noel", "wish", "joy", "carol", "hark", "jingle"];
  let ambientOn = false, ambientTimer = null, ambientCur = null, ambientIdx = 0, ducked = false;
  function ambientNext() {
    if (!ambientOn) return;
    if (ctx.state !== "running") { ambientTimer = setTimeout(ambientNext, 2000); return; }
    ambientCur = melody(AMBIENT[ambientIdx++ % AMBIENT.length], { bus: ambientBus, vol: 0.15, tempoMul: 0.7 });
    ambientTimer = setTimeout(ambientNext, (ambientCur.duration + 3) * 1000);
  }
  function ambientLevel() { return ambientOn && !ducked ? 0.4 : 0; }
  function setAmbient(on) {
    if (!init()) return;
    ambientOn = on;
    ambientBus.gain.setTargetAtTime(ambientLevel(), ctx.currentTime, on ? 0.8 : 0.3);
    if (on && !ambientTimer) ambientNext();
    if (!on) { clearTimeout(ambientTimer); ambientTimer = null; const c = ambientCur; setTimeout(() => c && c.stop(), 1200); }
  }
  function duck(d) {
    ducked = d;
    if (ctx) ambientBus.gain.setTargetAtTime(ambientLevel(), ctx.currentTime, d ? 0.25 : 1.2);
  }

  /* ---------- Effets sonores ---------- */
  function noise(t, dur, { type = "bandpass", f = 1000, f2 = 0, q = 1, vol = 0.3, attack = 0.004, dest = sfx } = {}) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl); fl.connect(g); g.connect(dest);
    src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  function tone(f, t, dur, { vol = 0.2, f2 = 0, type = "sine", dest = sfx } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.05);
  }
  const ready = () => !!init();
  const now = () => ctx.currentTime + 0.01;

  const fx = {
    // grelots de traîneau (secousse du paquet)
    jingle(intensity = 1) {
      if (!ready()) return; const t0 = now();
      for (let i = 0; i < 6; i++) {
        const t = t0 + i * 0.028 + Math.random() * 0.02;
        noise(t, 0.13, { type: "bandpass", f: 6500 + Math.random() * 3500, q: 9, vol: 0.22 * intensity });
        tone(2600 + Math.random() * 2400, t, 0.22, { vol: 0.035 * intensity });
      }
      tone(180, t0, 0.12, { vol: 0.12 * intensity, f2: 90 });
    },
    whoosh() {
      if (!ready()) return;
      noise(now(), 0.75, { type: "bandpass", f: 280, f2: 4200, q: 1.1, vol: 0.32, attack: 0.28 });
    },
    pop() {
      if (!ready()) return; const t = now();
      tone(560, t, 0.14, { vol: 0.35, f2: 140 });
      noise(t, 0.06, { type: "highpass", f: 2500, vol: 0.18 });
    },
    sparkle(n = 14, vol = 0.07) {
      if (!ready()) return;
      const scale = ["C6", "D6", "E6", "G6", "A6", "C7", "D7", "E7", "G7"];
      let t = now();
      for (let i = 0; i < n; i++) {
        bell(freq(scale[Math.floor(Math.random() * scale.length)]), t, { vol, dur: 1.4, dest: sfx });
        t += 0.035 + Math.random() * 0.05;
      }
    },
    glissando() {
      if (!ready()) return;
      const notes = ["C5", "E5", "G5", "B5", "C6", "E6", "G6", "B6", "C7"];
      let t = now();
      notes.forEach((n, i) => { bell(freq(n), t, { vol: 0.09, dur: 2.5, dest: sfx }); t += 0.07 + i * 0.004; });
    },
    thud() {
      if (!ready()) return; const t = now();
      tone(150, t, 0.25, { vol: 0.3, f2: 70 });
      noise(t, 0.12, { type: "lowpass", f: 500, vol: 0.2 });
      bell(freq("E4"), t + 0.05, { vol: 0.05, dur: 1, dest: sfx });
    },
    stamp() {
      if (!ready()) return; const t = now();
      noise(t, 0.22, { type: "lowpass", f: 700, vol: 0.55 });
      tone(95, t, 0.25, { vol: 0.45, f2: 45 });
    },
    crack() {
      if (!ready()) return; const t = now();
      noise(t, 0.05, { type: "highpass", f: 2200, vol: 0.3 });
      noise(t + 0.07, 0.06, { type: "highpass", f: 1800, vol: 0.22 });
    },
    paper() {
      if (!ready()) return; const t = now();
      noise(t, 0.45, { type: "bandpass", f: 2600, q: 0.6, vol: 0.09, attack: 0.15 });
      noise(t + 0.35, 0.5, { type: "bandpass", f: 3200, q: 0.6, vol: 0.07, attack: 0.2 });
    },
    click() {
      if (!ready()) return;
      bell(freq("A6"), now(), { vol: 0.04, dur: 0.6, dest: sfx });
    },
  };

  /* ---------- Fichier musical personnalisé ---------- */
  const trackEl = new Audio();
  function track(url) {
    trackEl.src = url;
    trackEl.volume = enabled ? 0.85 : 0;
    trackEl.currentTime = 0;
    trackEl.play().catch(() => {});
    let stopped = false;
    return {
      stop() {
        if (stopped) return; stopped = true;
        const v0 = trackEl.volume, t0 = performance.now();
        const step = () => {
          const k = Math.min(1, (performance.now() - t0) / 700);
          trackEl.volume = v0 * (1 - k);
          if (k < 1) requestAnimationFrame(step); else trackEl.pause();
        };
        step();
      },
    };
  }

  function setEnabled(on) {
    enabled = on;
    if (ctx) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.1);
    if (!trackEl.paused) trackEl.volume = on ? 0.85 : 0;
  }

  return { init, melody, setAmbient, duck, setEnabled, track, ...fx, get ctx() { return ctx; } };
})();

/* ---------- Lecteur des messages vocaux (avec analyseur pour le visualiseur) ---------- */
const Voice = (() => {
  const el = new Audio();
  el.preload = "metadata";
  let analyser = null, srcNode = null, data = null;
  function connect() {
    const ctx = Sound.init();
    if (!ctx || srcNode || location.protocol === "file:") return;
    try {
      srcNode = ctx.createMediaElementSource(el);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.82;
      srcNode.connect(analyser);
      analyser.connect(ctx.destination);
      data = new Uint8Array(analyser.frequencyBinCount);
    } catch (e) { analyser = null; }
  }
  return {
    el,
    load(url) { el.pause(); el.src = url; el.load(); },
    play() { connect(); return el.play(); },
    pause() { el.pause(); },
    stop() { el.pause(); try { el.currentTime = 0; } catch (e) {} },
    levels() { if (!analyser) return null; analyser.getByteFrequencyData(data); return data; },
  };
})();
