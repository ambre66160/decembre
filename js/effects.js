/* =====================================================================
   Effets visuels : neige en fond + explosions de confettis / étoiles / cœurs
   ===================================================================== */

const REDUCED_MOTION = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];

/* ---------------- Neige ---------------- */
const Snow = (() => {
  const cv = document.getElementById("snow");
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, flakes = [], wind = 0, t = 0, running = true;

  // sprite doux pré-rendu
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const s = sprite.getContext("2d");
  const g = s.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,.75)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  s.fillStyle = g; s.fillRect(0, 0, 64, 64);

  function make(initial) {
    const z = Math.random();
    return {
      x: Math.random() * W, y: initial ? Math.random() * H : -20,
      r: 0.8 + z * z * 3.6, z,
      vy: (0.25 + z * 1.05) * (REDUCED_MOTION ? 0.4 : 1),
      ph: Math.random() * 6.28, sw: 0.2 + Math.random() * 0.8,
      a: 0.25 + z * 0.6,
    };
  }
  function resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(170, (W * H) / 8500) * (REDUCED_MOTION ? 0.4 : 1));
    while (flakes.length < n) flakes.push(make(true));
    flakes.length = n;
  }
  function frame() {
    if (!running) return;
    t += 0.004;
    wind = Math.sin(t) * 0.35 + Math.sin(t * 2.7) * 0.15;
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.vy;
      f.ph += 0.012;
      f.x += Math.sin(f.ph) * f.sw * 0.45 + wind * (0.3 + f.z);
      if (f.y > H + 20) Object.assign(f, make(false));
      if (f.x > W + 20) f.x = -20; else if (f.x < -20) f.x = W + 20;
      const d = f.r * 4;
      ctx.globalAlpha = f.a;
      ctx.drawImage(sprite, f.x - d / 2, f.y - d / 2, d, d);
    }
    requestAnimationFrame(frame);
  }
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) requestAnimationFrame(frame);
  });
  resize();
  requestAnimationFrame(frame);
})();

/* ---------------- Particules (scène d'ouverture) ---------------- */
const FX = (() => {
  const cv = document.getElementById("fx");
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, parts = [], raf = null;
  const COLORS = ["#f4dfa6", "#d9b36c", "#fff3d6", "#c23b4e", "#e8c77e", "#ffffff", "#3f8a6a", "#f0a8b4"];

  function resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener("resize", resize);
  resize();

  function burst(x, y, n = 130) {
    if (REDUCED_MOTION) n = Math.round(n / 3);
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + rnd(-1, 1) * Math.PI * 0.55;
      const sp = rnd(4, 14);
      const r = Math.random();
      parts.push({
        kind: r < 0.5 ? "confetti" : r < 0.86 ? "star" : "dot",
        x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        g: 0.17, drag: 0.972, life: 1, decay: rnd(0.005, 0.011),
        size: rnd(4, 9), rot: rnd(0, 6.28), vr: rnd(-0.2, 0.2),
        flip: rnd(0, 6.28), vf: rnd(0.08, 0.22), color: pick(COLORS),
      });
    }
    start();
  }
  function rain(n = 70) {
    if (REDUCED_MOTION) return;
    for (let i = 0; i < n; i++) {
      parts.push({
        kind: Math.random() < 0.7 ? "confetti" : "star",
        x: rnd(0, W), y: rnd(-H * 0.8, -10), vx: rnd(-0.8, 0.8), vy: rnd(1, 2.6),
        g: 0.02, drag: 0.995, life: 1, decay: rnd(0.0025, 0.004),
        size: rnd(4, 8), rot: rnd(0, 6.28), vr: rnd(-0.1, 0.1),
        flip: rnd(0, 6.28), vf: rnd(0.05, 0.15), color: pick(COLORS),
      });
    }
    start();
  }
  function hearts(x, y, n = 16, spread = 200) {
    for (let i = 0; i < n; i++) {
      parts.push({
        kind: "heart", x: x + rnd(-spread, spread), y: y + rnd(-20, 40),
        vx: rnd(-0.3, 0.3), vy: rnd(-1.8, -0.6), g: -0.004, drag: 0.996,
        life: 1, decay: rnd(0.004, 0.008), size: rnd(9, 18),
        rot: rnd(-0.4, 0.4), vr: rnd(-0.01, 0.01), sway: rnd(0, 6.28),
        color: pick(["#e05a6d", "#f4dfa6", "#ff8fa3", "#c23b4e", "#ffd1dc"]),
      });
    }
    start();
  }
  function sparkles(x, y, w, h, n = 20) {
    for (let i = 0; i < n; i++) {
      parts.push({
        kind: "star", x: x + rnd(0, w), y: y + rnd(0, h), vx: 0, vy: rnd(-0.4, -0.1),
        g: 0, drag: 1, life: 1, decay: rnd(0.012, 0.025), size: rnd(4, 9),
        rot: 0, vr: 0, color: pick(["#fff3d6", "#f4dfa6", "#ffffff"]),
      });
    }
    start();
  }

  function starPath(r) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rr = i % 2 ? r * 0.26 : r;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
  }
  function heartPath(s) {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.2);
    ctx.bezierCurveTo(0, -s * 0.5, -s * 0.5, -s * 0.5, -s * 0.5, -s * 0.2);
    ctx.bezierCurveTo(-s * 0.5, s * 0.1, 0, s * 0.25, 0, s * 0.5);
    ctx.bezierCurveTo(0, s * 0.25, s * 0.5, s * 0.1, s * 0.5, -s * 0.2);
    ctx.bezierCurveTo(s * 0.5, -s * 0.5, 0, -s * 0.5, 0, -s * 0.2);
    ctx.closePath();
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    parts = parts.filter(p => p.life > 0 && p.y < H + 60 && p.y > -H);
    for (const p of parts) {
      p.vx *= p.drag; p.vy = p.vy * p.drag + p.g;
      if (p.kind === "heart") { p.sway += 0.04; p.x += Math.sin(p.sway) * 0.6; }
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= p.decay;
      const a = Math.max(0, Math.min(1, p.life * 1.6));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.kind === "confetti") {
        p.flip += p.vf;
        ctx.globalAlpha = a;
        ctx.scale(1, Math.cos(p.flip));
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else if (p.kind === "star") {
        ctx.globalCompositeOperation = "lighter";
        const tw = 0.7 + 0.3 * Math.sin(p.life * 40);
        ctx.globalAlpha = a * 0.25;
        ctx.beginPath(); ctx.arc(0, 0, p.size * 1.3, 0, 6.29); ctx.fill();
        ctx.globalAlpha = a * tw;
        starPath(p.size); ctx.fill();
      } else if (p.kind === "heart") {
        ctx.globalAlpha = a * 0.9;
        heartPath(p.size); ctx.fill();
      } else {
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(0, 0, p.size / 3, 0, 6.29); ctx.fill();
      }
      ctx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(loop);
    else { raf = null; ctx.clearRect(0, 0, W, H); }
  }
  function start() { if (!raf) raf = requestAnimationFrame(loop); }
  function clear() { parts = []; }

  return { burst, rain, hearts, sparkles, clear };
})();
