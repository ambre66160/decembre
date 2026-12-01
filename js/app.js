/* =====================================================================
   Application : grille des cadeaux, ouverture animée, cartes de contenu
   ===================================================================== */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const pad = n => String(n).padStart(2, "0");

  const params = new URLSearchParams(location.search);
  const ANNEE = Number(CONFIG.annee) || new Date().getFullYear();
  const UNLOCK_ALL = params.has("tout");
  const PREVIEW = UNLOCK_ALL || params.has("date");
  // En mode aperçu, on enregistre à part pour ne pas gâcher les vraies surprises
  const STORE_KEY = `calendrier-avent-${ANNEE}` + (PREVIEW ? "-apercu" : "");

  /* ---------- État persistant ---------- */
  const state = (() => {
    const base = { opened: [], used: [], music: true, sound: true };
    try { return Object.assign(base, JSON.parse(localStorage.getItem(STORE_KEY)) || {}); }
    catch (e) { return base; }
  })();
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} };

  /* ---------- Dates ---------- */
  function now() {
    const d = params.get("date");
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) { const [y, m, dd] = d.split("-").map(Number); return new Date(y, m - 1, dd, 12); }
    return new Date();
  }
  const isUnlocked = day => UNLOCK_ALL || now() >= new Date(ANNEE, 11, day);
  const isToday = day => { const n = now(); return n.getFullYear() === ANNEE && n.getMonth() === 11 && n.getDate() === day; };

  /* ---------- Apparence des paquets ---------- */
  const THEMES = [
    { c1: "#cf2f40", c2: "#7e0f1d", rb: "#f2d48c", rb2: "#a8813e" }, // rouge / or
    { c1: "#f1d18b", c2: "#a67a32", rb: "#a51d2e", rb2: "#5e0d18" }, // or / rouge
    { c1: "#f8f0e1", c2: "#d8c6a4", rb: "#b8202f", rb2: "#6d1020" }, // ivoire / rouge
    { c1: "#8a1322", c2: "#45060f", rb: "#f2d48c", rb2: "#a8813e" }, // bordeaux / or
    { c1: "#e2b65c", c2: "#8c6122", rb: "#fbf3e2", rb2: "#cdbb98" }, // or profond / ivoire
    { c1: "#e0404f", c2: "#98172b", rb: "#fbf3e2", rb2: "#cdbb98" }, // rouge vif / ivoire
  ];
  const PATTERNS = [
    "radial-gradient(rgba(255,255,255,.16) 14%, transparent 17%) 0 0 / 10cqmin 10cqmin",
    "repeating-linear-gradient(45deg, rgba(255,255,255,.08) 0 3cqmin, transparent 3cqmin 7cqmin)",
    "linear-gradient(180deg, rgba(255,255,255,.1), transparent 40%)",
    "radial-gradient(circle at 25% 25%, rgba(255,255,255,.14) 6%, transparent 7%) 0 0 / 14cqmin 14cqmin, radial-gradient(circle at 75% 75%, rgba(255,255,255,.1) 4%, transparent 5%) 0 0 / 14cqmin 14cqmin",
  ];
  const WIDE = [1, 12, 18], BIG = [24];
  const ORDER = [13, 4, 1, 19, 8, 22, 16, 10, 24, 3, 20, 7, 11, 18, 2, 15, 23, 6, 9, 14, 21, 5, 12, 17];
  const MELODY_CYCLE = ["jingle", "wish", "deck", "noel", "hark", "carol", "silent", "joy"];

  function themeVars(day) {
    const t = day === 24 ? THEMES[1] : THEMES[(day * 3 + Math.floor(day / 7)) % THEMES.length];
    const p = PATTERNS[(day * 5) % PATTERNS.length];
    return `--c1:${t.c1};--c2:${t.c2};--rb:${t.rb};--rb2:${t.rb2};--pattern:${p};`;
  }

  const ICONS = {
    compliment: '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" fill="currentColor"/></svg>',
    lettre: '<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    bon: '<svg viewBox="0 0 24 24"><path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M15 7v10" stroke="currentColor" stroke-width="1.4" stroke-dasharray="1.6 1.6"/></svg>',
    photo: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 6l1.5-2.2h4L15.5 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="12.5" r="3.4" fill="currentColor"/></svg>',
    audio: '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/></svg>',
  };
  const LOCK = '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  const ORN = '<svg class="orn" viewBox="0 0 240 20" aria-hidden="true"><path d="M10 10 H95 M145 10 H230" stroke="currentColor" stroke-width=".8"/><circle cx="102" cy="10" r="1.8" fill="currentColor"/><circle cx="138" cy="10" r="1.8" fill="currentColor"/><path d="M120 1 L127 10 L120 19 L113 10 Z" fill="currentColor"/></svg>';
  const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>';
  const TYPE_LABEL = { compliment: "Un compliment", lettre: "Une lettre", bon: "Un bon cadeau", audio: "Un message vocal", photo: "Un souvenir" };

  function dayData(day) {
    return JOURS.find(j => Number(j.jour) === day) || { jour: day, type: "compliment", texte: "Une surprise arrive bientôt…" };
  }

  function giftInner(day, type, solo = false) {
    const niche = solo ? "" : `<span class="niche" aria-hidden="true"></span><span class="plaque"><em class="lock">${LOCK}</em>${day}</span>`;
    return `${niche}
      <div class="gift-inner" style="--tilt:${solo ? 0 : GiftArt.tilt(day)}deg">
        <div class="gift-glow"></div>
        ${solo ? '<div class="gift-beam"></div>' : ""}
        ${GiftArt.svg(day, solo)}
        <span class="gift-icon">${ICONS[type] || ICONS.compliment}</span>
      </div>`;
  }

  /* ---------- Rendu de la grille ---------- */
  const grid = $("#grid");
  function renderGrid() {
    grid.innerHTML = "";
    ORDER.forEach((day, i) => {
      const d = dayData(day);
      const b = h("button", "gift" + (WIDE.includes(day) ? " wide" : "") + (BIG.includes(day) ? " big" : ""));
      b.dataset.day = day;
      b.style.cssText = themeVars(day) + `--delay:${(0.15 + i * 0.05).toFixed(2)}s`;
      b.innerHTML = giftInner(day, d.type);
      b.addEventListener("click", () => onGift(b, day));
      grid.append(b);
    });
    refresh();
  }

  function refresh() {
    grid.querySelectorAll(".gift").forEach(b => {
      const day = +b.dataset.day;
      const unlocked = isUnlocked(day);
      const opened = state.opened.includes(day);
      b.classList.toggle("locked", !unlocked);
      b.classList.toggle("today", isToday(day) && !opened);
      b.classList.toggle("opened", opened);
      b.setAttribute("aria-label", `${day} décembre` + (!unlocked ? " — pas encore" : opened ? " — déjà ouvert" : " — à ouvrir"));
    });
    const count = state.opened.length;
    $("#progress-bar").style.width = (count / 24) * 100 + "%";
    $("#progress-text").textContent = `${count} / 24 surprise${count > 1 ? "s" : ""} ouverte${count > 1 ? "s" : ""}`;
    $("#countdown").textContent = statusText();
    updateTodayButton();
  }

  function statusText() {
    if (UNLOCK_ALL) return "Mode aperçu : toutes les cases sont débloquées";
    const n = now();
    const today = new Date(n.getFullYear(), n.getMonth(), n.getDate());
    const start = new Date(ANNEE, 11, 1), xmas = new Date(ANNEE, 11, 25);
    const diff = (a, b) => Math.round((b - a) / 864e5);
    if (today < start) { const k = diff(today, start); return `Encore ${k} jour${k > 1 ? "s" : ""} avant la première surprise`; }
    if (today < xmas) {
      const d = today.getDate(), k = diff(today, xmas);
      if (!state.opened.includes(d)) return `Ta surprise du ${d} décembre t'attend`;
      return k === 1 ? "Demain, c'est Noël" : `Plus que ${k} dodos avant Noël`;
    }
    return "Joyeux Noël ♥";
  }

  /* ---------- Guirlande lumineuse ---------- */
  function buildGarland() {
    const g = $("#garland");
    const swags = innerWidth < 600 ? 2 : 3, N = innerWidth < 600 ? 13 : 22;
    const y = u => 6 + 30 * Math.sin(Math.PI * (u % 1));
    let d = "";
    for (let i = 0; i <= 200; i++) { const u = (i / 200) * swags; d += (i ? "L" : "M") + (i / 200) * 1000 + " " + y(u).toFixed(2) + " "; }
    const colors = ["#ffd98a", "#ff4d5e", "#fff4dc", "#f2b84b", "#ff4d5e"];
    let html = `<svg viewBox="0 0 1000 50" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#2c2a24" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>`;
    for (let i = 0; i < N; i++) {
      const f = (i + 0.5) / N, u = f * swags;
      html += `<i class="bulb" style="left:${f * 100}%;top:${y(u) + 2}px;--c:${colors[i % colors.length]};--d:${(Math.random() * 2.4).toFixed(2)}s"></i>`;
    }
    g.innerHTML = html;
  }

  /* ---------- Téléphone : vibrations & blocage du défilement ---------- */
  function buzz(pattern) {
    if (!state.sound || !navigator.vibrate) return;
    try { navigator.vibrate(pattern); } catch (e) {}
  }
  let savedScroll = 0;
  function lockScroll() {
    savedScroll = window.scrollY;
    document.body.style.top = `-${savedScroll}px`;
    document.body.classList.add("noscroll", "locked-scroll");
  }
  function unlockScroll() {
    document.body.classList.remove("noscroll", "locked-scroll");
    document.body.style.top = "";
    window.scrollTo(0, savedScroll);
  }

  /* ---------- Bouton « surprise du jour » ---------- */
  const btnToday = $("#btn-today");
  function updateTodayButton() {
    const n = now(), d = n.getDate();
    const show = !UNLOCK_ALL && n.getFullYear() === ANNEE && n.getMonth() === 11 && d <= 24 && !state.opened.includes(d);
    btnToday.hidden = !show;
    if (show) { btnToday.dataset.day = d; $("span", btnToday).textContent = `Ouvrir le ${d} décembre`; }
  }
  btnToday.addEventListener("click", () => {
    const day = +btnToday.dataset.day;
    const el = grid.querySelector(`.gift[data-day="${day}"]`);
    if (!el) return;
    Sound.init();
    const r = el.getBoundingClientRect();
    const visible = r.top > 60 && r.bottom < innerHeight - 90;
    if (!visible) el.scrollIntoView({ block: "center", behavior: REDUCED_MOTION ? "auto" : "smooth" });
    setTimeout(() => onGift(el, day), visible ? 0 : 550);
  });

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3000);
  }

  /* ---------- Clic sur un paquet ---------- */
  function onGift(el, day) {
    Sound.init();
    if (!isUnlocked(day)) {
      Sound.thud();
      buzz([15, 40, 15]);
      const inner = el.querySelector(".gift-inner");
      inner.classList.remove("nope"); void inner.offsetWidth; inner.classList.add("nope");
      toast(`Patience… celui-ci s'ouvre le ${day} décembre`);
      return;
    }
    openDay(el, day);
  }

  /* ---------- Scène d'ouverture ---------- */
  const stage = $("#stage"), cardWrap = $("#card-wrap"), closeBtn = $("#stage-close");
  const rays = $(".rays", stage), halo = $(".halo", stage);
  let current = null, busy = false;
  let anims = [];
  const track = a => (anims.push(a), a);

  function defaultMelody(day) { return MELODY_CYCLE[(day - 1) % MELODY_CYCLE.length]; }
  function startSoundtrack(d, day) {
    if (d.musique) return Sound.track(d.musique);
    return Sound.melody(d.melodie || defaultMelody(day));
  }

  async function openDay(el, day) {
    if (busy || current) return;
    busy = true;
    const d = dayData(day);
    const first = !state.opened.includes(day);
    current = { el, day, data: d, first, soundtrack: null, card: null, solo: null };

    lockScroll();
    if (!history.state || !history.state.stage) history.pushState({ stage: day }, "");
    Sound.duck(true);
    stage.hidden = false;
    closeBtn.classList.remove("show");
    void stage.offsetWidth;
    stage.classList.add("show");

    // Paquet « solo » au centre de l'écran (animation FLIP depuis la grille)
    const elInner = el.querySelector(".gift-inner");
    const rect = elInner.getBoundingClientRect();
    const S = Math.min(innerWidth * 0.68, innerHeight * 0.48, 360);
    const solo = h("div", "gift solo opening");
    solo.style.cssText = themeVars(day) + `width:${S}px;height:${S}px;left:${(innerWidth - S) / 2}px;top:${(innerHeight - S) / 2}px;`;
    solo.innerHTML = giftInner(day, d.type, true);
    stage.insertBefore(solo, cardWrap);
    current.solo = solo;
    elInner.style.visibility = "hidden";

    const dx = rect.left + rect.width / 2 - innerWidth / 2;
    const dy = rect.top + rect.height / 2 - innerHeight / 2;
    const sc = Math.max(rect.height, rect.width * 0.6) / S;
    Sound.click();
    await track(solo.animate(
      [{ transform: `translate(${dx}px,${dy}px) scale(${sc})` }, { transform: "translate(0,0) scale(1.04)", offset: 0.8 }, { transform: "none" }],
      { duration: REDUCED_MOTION ? 300 : 800, easing: "cubic-bezier(.2,.9,.25,1)" })).finished;

    const inner = $(".gift-inner", solo), lid = $(".gift-lid", solo), glow = $(".gift-glow", solo), beam = $(".gift-beam", solo);

    // Secousses + lumière qui s'échappe
    const shakes = REDUCED_MOTION ? 0 : first ? 3 : 1;
    for (let i = 0; i < shakes; i++) {
      Sound.jingle(0.7 + i * 0.25);
      buzz(25 + i * 20);
      const a = 3 + i * 2.5, y = 2 + i * 1.5;
      glow.animate([{ opacity: 0.2 + i * 0.25, transform: "scale(.9)" }, { opacity: 0.35 + i * 0.3, transform: `scale(${1 + i * 0.12})` }], { duration: 400, fill: "forwards", easing: "ease-out" });
      await inner.animate([
        { transform: "none" },
        { transform: `rotate(${-a}deg) translateY(-${y}%)` },
        { transform: `rotate(${a}deg) translateY(-${y + 1}%)` },
        { transform: `rotate(${-a / 2}deg) translateY(-${y / 2}%)` },
        { transform: "none" },
      ], { duration: 320 + i * 40, easing: "ease-in-out" }).finished;
      await sleep(i === shakes - 1 ? 200 : 260);
    }

    // Le couvercle s'envole !
    Sound.whoosh();
    setTimeout(() => Sound.pop(), 120);
    buzz([0, 120, 40, 60]);
    lid.animate([
      { transform: "none", opacity: 1 },
      { transform: "translate(-8%,-180%) rotate(-22deg)", opacity: 1, offset: 0.55 },
      { transform: "translate(-30%,-320%) rotate(-48deg)", opacity: 0 },
    ], { duration: 1000, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" });
    glow.animate([{ opacity: 1, transform: "scale(1.3)" }, { opacity: 0.9, transform: "scale(1.6)" }], { duration: 900, fill: "forwards" });
    beam.animate([{ opacity: 0, transform: "translateX(-50%) scaleY(0)" }, { opacity: 1, transform: "translateX(-50%) scaleY(1)" }], { duration: 600, fill: "forwards", easing: "cubic-bezier(.2,.9,.3,1)" });
    track(rays.animate([{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)" }], { duration: 1200, fill: "forwards", easing: "cubic-bezier(.2,.9,.3,1)" }));
    track(halo.animate([{ opacity: 0, transform: "scale(.5)" }, { opacity: 1, transform: "scale(1)" }], { duration: 900, fill: "forwards" }));

    const cx = innerWidth / 2, cy = innerHeight / 2 - S * 0.08;
    setTimeout(() => { FX.burst(cx, cy, first ? 150 : 80); Sound.sparkle(); }, 140);
    if (first && day === 24) setTimeout(() => FX.burst(cx, cy, 120), 700);
    setTimeout(() => { current && (current.soundtrack = startSoundtrack(d, day)); }, 380);

    await sleep(520);

    // La carte surgit du paquet
    const card = buildCard(d, day);
    current.card = card;
    cardWrap.replaceChildren(card);
    solo.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(28%) scale(.82)" }], { duration: 750, easing: "ease-in", fill: "forwards" });
    await track(card.animate([
      { opacity: 0, transform: `translateY(${S * 0.25}px) scale(.18)`, filter: "blur(8px)" },
      { opacity: 1, transform: "translateY(-1.5%) scale(1.02)", filter: "blur(0)", offset: 0.7 },
      { opacity: 1, transform: "none", filter: "blur(0)" },
    ], { duration: REDUCED_MOTION ? 300 : 1000, easing: "cubic-bezier(.2,1,.3,1)" })).finished;

    card.onShow && card.onShow();
    if (first) setTimeout(() => FX.rain(day === 24 ? 140 : 60), 200);
    closeBtn.classList.add("show");
    closeBtn.focus({ preventScroll: true });

    if (first) { state.opened.push(day); save(); }
    busy = false;
  }

  async function closeStage(fromHistory = false) {
    if (!current || busy) return;
    // Le bouton « retour » du téléphone ferme la surprise au lieu de quitter le site
    if (!fromHistory && history.state && history.state.stage) { history.back(); return; }
    busy = true;
    const c = current;
    c.card && c.card.cleanup && c.card.cleanup();
    c.soundtrack && c.soundtrack.stop();
    closeBtn.classList.remove("show");
    stage.classList.remove("show");
    const out = cardWrap.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(24px) scale(.94)" }], { duration: 380, easing: "ease-in", fill: "forwards" });
    rays.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: "forwards" });
    await out.finished;

    stage.hidden = true;
    cardWrap.replaceChildren();
    out.cancel();
    anims.forEach(a => a.cancel()); anims = [];
    rays.getAnimations().forEach(a => a.cancel());
    c.solo && c.solo.remove();
    FX.clear();

    c.el.querySelector(".gift-inner").style.visibility = "";
    refresh();
    if (c.first) {
      c.el.classList.add("just-opened");
      setTimeout(() => c.el.classList.remove("just-opened"), 1600);
      Sound.sparkle(6, 0.04);
    }
    Sound.duck(false);
    unlockScroll();
    c.el.focus({ preventScroll: true });
    current = null;
    busy = false;
  }
  closeBtn.addEventListener("click", () => closeStage());
  if (history.state && history.state.stage) history.replaceState(null, "");
  addEventListener("popstate", () => { if (current) closeStage(true); });

  // Glisser vers le bas pour fermer (téléphone)
  let touchY = null;
  stage.addEventListener("touchstart", e => {
    const scroller = e.target.closest(".paper");
    touchY = (scroller && scroller.scrollTop > 0) || e.target.closest(".track") ? null : e.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener("touchend", e => {
    if (touchY == null || !closeBtn.classList.contains("show")) return;
    const dy = e.changedTouches[0].clientY - touchY;
    touchY = null;
    if (dy > 110) closeStage();
  }, { passive: true });
  addEventListener("keydown", e => { if (e.key === "Escape") closeStage(); });

  /* ---------- Cartes ---------- */
  function buildCard(d, day) {
    const builders = { compliment: cardCompliment, lettre: cardLettre, bon: cardBon, audio: cardAudio, photo: cardPhoto };
    return (builders[d.type] || cardCompliment)(d, day);
  }

  function photoHTML(d) {
    return d.photo ? `<figure class="polaroid"><img src="${esc(d.photo)}" alt=""></figure>` : "";
  }

  // — Photo —
  function cardPhoto(d, day) {
    const el = h("div", "card photo-card");
    el.innerHTML = `
      <p class="kicker">${day} décembre · ${TYPE_LABEL.photo}</p>
      <figure class="big-polaroid">
        <div class="pic"><img alt=""><span class="pic-missing">Photo à venir…</span></div>
        <figcaption></figcaption>
      </figure>`;
    const img = $("img", el), pic = $(".pic", el);
    img.addEventListener("error", () => pic.classList.add("missing"));
    if (d.photo) img.src = d.photo; else pic.classList.add("missing");
    $("figcaption", el).textContent = d.legende || "";
    el.onShow = () => {
      el.classList.add("develop");
      const r = $(".big-polaroid", el).getBoundingClientRect();
      FX.sparkles(r.left, r.top, r.width, r.height, 30);
      setTimeout(() => current && current.card === el && FX.hearts(r.left + r.width / 2, r.bottom + 10, 14, r.width / 2 + 80), 1600);
    };
    return el;
  }

  // — Compliment —
  function cardCompliment(d, day) {
    const el = h("div", "card compliment");
    el.innerHTML = `
      <div class="frame">
        ${ORN}
        <p class="kicker">${day} décembre · ${TYPE_LABEL.compliment}</p>
        ${photoHTML(d)}
        <div class="qmark">“</div>
        <p class="c-text"></p>
        ${ORN}
      </div>`;
    const p = $(".c-text", el);
    String(d.texte || "").split(/(\s+)/).forEach(w => {
      if (!w) return;
      if (/^\s+$/.test(w)) p.append(" ");
      else { const s = h("span", "w"); s.textContent = w; p.append(s); }
    });
    el.onShow = () => {
      [...p.querySelectorAll(".w")].forEach((s, i) => (s.style.animationDelay = (0.15 + i * 0.085).toFixed(2) + "s"));
      p.classList.add("reveal");
      const r = el.getBoundingClientRect();
      FX.hearts(r.left + r.width / 2, r.bottom + 10, 18, r.width / 2 + 90);
      setTimeout(() => current && current.card === el && FX.hearts(r.left + r.width / 2, r.bottom + 10, 12, r.width / 2 + 90), 2200);
    };
    return el;
  }

  // — Lettre —
  function paragraphs(text) {
    return String(text || "").trim().split(/\n\s*\n/).map(par => `<p>${esc(par).replace(/\n/g, "<br>")}</p>`).join("");
  }
  function cardLettre(d, day) {
    const el = h("div", "card lettre");
    el.innerHTML = `
      <div class="envelope">
        <div class="env-back"></div>
        <div class="env-letter"><span>${esc(d.titre || "Pour toi")}</span></div>
        <div class="env-front"><span class="env-to">pour ${esc(CONFIG.prenom)}</span></div>
        <div class="env-flap"></div>
        <button class="seal" aria-label="Ouvrir la lettre"><span>${ICONS.compliment}</span></button>
      </div>
      <p class="hint">Touche le sceau pour ouvrir la lettre</p>
      <article class="paper" hidden>
        <p class="paper-date">le ${day} décembre</p>
        <h2>${esc(d.titre || "")}</h2>
        ${photoHTML(d)}
        ${paragraphs(d.texte)}
        <p class="sign">${esc(d.signature || CONFIG.signature)}</p>
      </article>`;
    const env = $(".envelope", el), seal = $(".seal", el), paper = $(".paper", el), hint = $(".hint", el);
    let opened = false;
    seal.addEventListener("click", async () => {
      if (opened) return; opened = true;
      Sound.crack();
      env.classList.add("opening");
      hint.classList.add("gone");
      const r = seal.getBoundingClientRect();
      FX.sparkles(r.left - 20, r.top - 20, r.width + 40, r.height + 40, 14);
      setTimeout(() => Sound.paper(), 550);
      await sleep(REDUCED_MOTION ? 300 : 1750);
      await env.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(40px) scale(.9)" }], { duration: 450, easing: "ease-in", fill: "forwards" }).finished;
      env.remove(); hint.remove();
      paper.hidden = false;
      Sound.glissando();
      paper.animate([
        { opacity: 0, transform: "translateY(-30px) scale(.7) rotate(-2deg)" },
        { opacity: 1, transform: "rotate(-.6deg)" },
      ], { duration: 800, easing: "cubic-bezier(.2,1.1,.3,1)", fill: "forwards" });
      [...paper.children].forEach((c, i) => { c.style.animationDelay = (0.35 + i * 0.32).toFixed(2) + "s"; c.classList.add("line-in"); });
    });
    el.onShow = () => seal.focus({ preventScroll: true });
    return el;
  }

  // — Bon —
  function cardBon(d, day) {
    const used = state.used.includes(day);
    const el = h("div", "card bon" + (used ? " used instant" : ""));
    el.innerHTML = `
      <div class="ticket-wrap">
        <div class="ticket">
          <div class="ticket-main">
            <p class="ticket-kicker">Bon pour</p>
            <h2>${esc(d.titre)}</h2>
            ${d.details ? `<p class="ticket-details">${esc(d.details)}</p>` : ""}
            <div class="ticket-meta"><span>✦ ${esc(d.validite || "Valable quand tu veux")}</span></div>
          </div>
          <div class="ticket-stub">
            <small>N°</small><b>${pad(day)}</b><small>Admis : toi ♥</small>
          </div>
          <div class="stamp">Utilisé ♥</div>
        </div>
      </div>
      <div class="bon-actions">
        <button class="btn-gold" data-act="use">${used ? "Bon déjà utilisé" : "Utiliser ce bon"}</button>
        <button class="btn-ghost" data-act="share" ${used ? "" : "hidden"}>Prévenir par message</button>
      </div>`;
    const useBtn = $('[data-act="use"]', el), shareBtn = $('[data-act="share"]', el);
    if (used) useBtn.disabled = true;
    let armed = false;
    useBtn.addEventListener("click", () => {
      if (state.used.includes(day)) return;
      if (!armed) { armed = true; useBtn.textContent = "Sûr ? Touche encore pour valider"; Sound.click(); return; }
      state.used.push(day); save();
      el.classList.add("used");
      setTimeout(() => {
        Sound.stamp();
        buzz(60);
        const r = $(".ticket", el).getBoundingClientRect();
        FX.burst(r.left + r.width * 0.4, r.top + r.height / 2, 50);
      }, 180);
      useBtn.textContent = "Bon utilisé !";
      useBtn.disabled = true;
      shareBtn.hidden = false;
    });
    shareBtn.addEventListener("click", async () => {
      const text = `J'utilise mon bon du ${day} décembre : « ${d.titre} » 🎁`;
      try {
        if (navigator.share) { await navigator.share({ text }); return; }
        await navigator.clipboard.writeText(text);
        toast("Message copié, il n'y a plus qu'à l'envoyer");
      } catch (e) { /* partage annulé */ }
    });
    el.onShow = () => {
      const r = $(".ticket", el).getBoundingClientRect();
      FX.sparkles(r.left, r.top, r.width, r.height, 18);
    };
    return el;
  }

  // — Audio —
  function fmt(s) { if (!isFinite(s)) return "0:00"; s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${pad(s % 60)}`; }
  function cardAudio(d, day) {
    const el = h("div", "card player");
    el.innerHTML = `
      <div class="turntable">
        <div class="platter"><div class="vinyl"><div class="label"><small>décembre</small><b>${day}</b></div></div><div class="shine"></div></div>
        <div class="arm"><i></i></div>
      </div>
      <p class="kicker">${day} décembre · ${TYPE_LABEL.audio}</p>
      <h2>${esc(d.titre || "Écoute-moi")}</h2>
      ${d.description ? `<p class="desc">${esc(d.description)}</p>` : ""}
      <canvas class="viz"></canvas>
      <div class="controls">
        <button class="play" aria-label="Lecture">${PLAY}</button>
        <div class="track"><div class="fill"></div></div>
        <span class="time">0:00</span>
      </div>
      <p class="err" hidden>Ce message n'est pas encore arrivé jusqu'ici… reviens un peu plus tard.</p>`;
    const a = Voice.el, playBtn = $(".play", el), fill = $(".fill", el), time = $(".time", el), bar = $(".track", el), viz = $(".viz", el), err = $(".err", el);
    const vctx = viz.getContext("2d");
    let alive = true, playing = false, broken = false;

    if (d.fichier) Voice.load(d.fichier); else broken = true;

    const setPlaying = p => {
      playing = p;
      el.classList.toggle("playing", p);
      playBtn.innerHTML = p ? PAUSE : PLAY;
      playBtn.setAttribute("aria-label", p ? "Pause" : "Lecture");
    };
    const showError = () => {
      broken = true; err.hidden = false; playBtn.disabled = true; setPlaying(false);
      console.warn(`[Calendrier] Fichier audio introuvable pour le jour ${day} : ${d.fichier}`);
    };
    const onTime = () => { fill.style.width = (a.duration ? (a.currentTime / a.duration) * 100 : 0) + "%"; time.textContent = fmt(playing || a.currentTime ? a.currentTime : a.duration); };
    const onEnd = () => { setPlaying(false); FX.hearts(innerWidth / 2, innerHeight * 0.75, 12, 160); };
    const onErr = () => alive && showError();
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onTime);
    a.addEventListener("ended", onEnd);
    a.addEventListener("error", onErr);
    if (broken) showError();

    playBtn.addEventListener("click", async () => {
      if (broken) return;
      if (playing) { Voice.pause(); setPlaying(false); return; }
      current && current.soundtrack && current.soundtrack.stop();
      try { await Voice.play(); setPlaying(true); } catch (e) { if (a.error) showError(); }
    });
    bar.addEventListener("click", e => {
      if (!a.duration) return;
      const r = bar.getBoundingClientRect();
      a.currentTime = ((e.clientX - r.left) / r.width) * a.duration;
    });

    function draw(t) {
      if (!alive) return;
      const W = viz.width, H = viz.height, n = 42, bw = W / n;
      vctx.clearRect(0, 0, W, H);
      const lv = playing ? Voice.levels() : null;
      const grad = vctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, "#a8813e"); grad.addColorStop(0.5, "#f6e3a8"); grad.addColorStop(1, "#a8813e");
      vctx.fillStyle = grad;
      for (let i = 0; i < n; i++) {
        const mid = Math.abs(i - n / 2) / (n / 2);
        let v;
        if (lv) v = lv[Math.floor((1 - mid) * lv.length * 0.55)] / 255;
        else if (playing) v = (0.35 + 0.45 * Math.abs(Math.sin(t * 0.006 + i * 0.7) * Math.sin(t * 0.0023 + i * 0.31))) * (1 - mid * 0.6);
        else v = 0.06 + 0.05 * Math.sin(t * 0.002 + i * 0.45);
        const bh = Math.max(3, v * H * 0.92);
        const x = i * bw + bw * 0.22, w = bw * 0.56, y = (H - bh) / 2;
        vctx.beginPath();
        vctx.roundRect ? vctx.roundRect(x, y, w, bh, w / 2) : vctx.rect(x, y, w, bh);
        vctx.fill();
      }
      requestAnimationFrame(draw);
    }
    el.onShow = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      viz.width = viz.clientWidth * dpr; viz.height = viz.clientHeight * dpr;
      requestAnimationFrame(draw);
      if (!broken) playBtn.focus({ preventScroll: true });
    };
    el.cleanup = () => {
      alive = false;
      Voice.stop();
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onTime);
      a.removeEventListener("ended", onEnd);
      a.removeEventListener("error", onErr);
    };
    return el;
  }

  /* ---------- Boutons son / musique ---------- */
  const btnMusic = $("#btn-music"), btnSound = $("#btn-sound");
  function syncDock() {
    btnMusic.classList.toggle("off", !state.music);
    btnSound.classList.toggle("off", !state.sound);
    btnMusic.setAttribute("aria-pressed", state.music);
    btnSound.setAttribute("aria-pressed", state.sound);
  }
  btnMusic.addEventListener("click", () => {
    state.music = !state.music; save(); syncDock();
    Sound.setAmbient(state.music);
    toast(state.music ? "Musique d'ambiance activée ♪" : "Musique d'ambiance coupée");
  });
  btnSound.addEventListener("click", () => {
    state.sound = !state.sound; save(); syncDock();
    Sound.setEnabled(state.sound);
    if (state.sound) Sound.click();
    toast(state.sound ? "Sons activés" : "Sons coupés");
  });

  /* ---------- Accueil ---------- */
  function setupIntro() {
    $("#intro-name").textContent = CONFIG.prenom;
    $("#plaque-name").textContent = CONFIG.prenom;
    $("#intro-text").textContent = CONFIG.intro || "";
    $("#eyebrow").textContent = `Décembre ${ANNEE}`;
    const intro = $("#intro");
    $("#enter").addEventListener("click", async () => {
      Sound.init();
      Sound.setEnabled(state.sound);
      Sound.glissando();
      intro.classList.add("leaving");
      document.body.classList.add("ready");
      setTimeout(() => { if (state.music) Sound.setAmbient(true); }, 1400);
      await sleep(1100);
      intro.remove();
      document.body.classList.remove("noscroll");
      const t = grid.querySelector(".gift.today");
      if (t) setTimeout(() => t.scrollIntoView({ behavior: "smooth", block: "center" }), 1200);
    }, { once: true });
  }

  /* ---------- Démarrage ---------- */
  buildGarland();
  let gTimer; addEventListener("resize", () => { clearTimeout(gTimer); gTimer = setTimeout(buildGarland, 200); });
  renderGrid();
  syncDock();
  setupIntro();
  // Rafraîchit à minuit si la page reste ouverte
  setInterval(refresh, 60 * 1000);
})();
