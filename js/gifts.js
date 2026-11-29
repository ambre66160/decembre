/* =====================================================================
   Illustration des paquets (SVG) : formes, papiers texturés, rubans, nœuds
   ===================================================================== */
const GiftArt = (() => {
  const C = {
    red: "#b51c2d", redD: "#7a0e1b", burg: "#6a0c19", gold: "#d1a24c", goldL: "#efd08a",
    ivory: "#f3e9d6", cream: "#fbf4e4", kraft: "#bd9163", twine: "#8a5a33",
  };

  // jour : [forme, papier, couleur du papier, couleur du motif, ruban, décoration, étiquette]
  const DESIGNS = {
    1:  ["long", "stripes", "ivory", "red",   "gold",  "bow",   true],
    2:  ["cube", "dots",    "red",   "goldL", "ivory", "bow",   false],
    3:  ["hat",  "damask",  "burg",  "gold",  "gold",  "bow",   true],
    4:  ["tall", "plain",   "gold",  "goldL", "red",   "holly", false],
    5:  ["cube", "kraft",   "kraft", "twine", "twine", "twine", true],
    6:  ["flat", "plaid",   "red",   "gold",  "ivory", "bow",   false],
    7:  ["cube", "stars",   "ivory", "gold",  "red",   "bow",   true],
    8:  ["tall", "stripes", "red",   "ivory", "gold",  "bow",   false],
    9:  ["hat",  "dots",    "gold",  "red",   "red",   "holly", false],
    10: ["cube", "damask",  "red",   "goldL", "gold",  "bow",   true],
    11: ["flat", "kraft",   "kraft", "twine", "twine", "holly", false],
    12: ["long", "plaid",   "burg",  "gold",  "gold",  "bow",   true],
    13: ["cube", "stars",   "red",   "goldL", "gold",  "holly", false],
    14: ["tall", "dots",    "ivory", "red",   "red",   "bow",   true],
    15: ["hat",  "stripes", "gold",  "ivory", "red",   "bow",   false],
    16: ["cube", "plain",   "burg",  "gold",  "gold",  "bow",   true],
    17: ["flat", "damask",  "ivory", "gold",  "red",   "holly", true],
    18: ["long", "stars",   "red",   "goldL", "ivory", "bow",   false],
    19: ["cube", "kraft",   "kraft", "twine", "twine", "twine", false],
    20: ["tall", "plaid",   "ivory", "red",   "red",   "bow",   true],
    21: ["hat",  "plain",   "red",   "gold",  "gold",  "holly", true],
    22: ["cube", "stripes", "gold",  "red",   "ivory", "bow",   false],
    23: ["flat", "dots",    "burg",  "goldL", "gold",  "twine", true],
    24: ["cube", "damask",  "gold",  "redD",  "red",   "bow",   true],
  };

  /* ---------- utilitaires couleur ---------- */
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
    return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  function rand(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
  const starPath = (x, y, r) => {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
      d += (i ? "L" : "M") + (x + Math.cos(a) * rr).toFixed(2) + " " + (y + Math.sin(a) * rr).toFixed(2);
    }
    return d + "Z";
  };

  /* ---------- papiers ---------- */
  function paper(id, kind, base, ink, seed) {
    const P = (w, h, inner, extra = "") => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${h}" ${extra}><rect width="${w}" height="${h}" fill="${base}"/>${inner}</pattern>`;
    switch (kind) {
      case "stripes":
        return P(7, 7, `<rect width="2.6" height="7" fill="${ink}"/><rect x="3.6" width=".5" height="7" fill="${ink}" opacity=".5"/>`, 'patternTransform="rotate(35)"');
      case "dots":
        return P(8, 8, `<circle cx="2" cy="2" r="1.25" fill="${ink}"/><circle cx="6" cy="6" r="1.25" fill="${ink}"/>`);
      case "stars":
        return P(13, 13, `<path d="${starPath(3.2, 3.2, 1.9)}" fill="${ink}"/><path d="${starPath(9.7, 9.7, 1.3)}" fill="${ink}" opacity=".75"/><circle cx="9.5" cy="3" r=".45" fill="${ink}"/><circle cx="3" cy="9.8" r=".45" fill="${ink}"/>`);
      case "plaid":
        return P(16, 16,
          `<rect width="6" height="16" fill="${ink}" opacity=".28"/><rect width="16" height="6" fill="${ink}" opacity=".28"/>` +
          `<rect x="9.5" width="1" height="16" fill="${ink}" opacity=".55"/><rect y="9.5" width="16" height="1" fill="${ink}" opacity=".55"/>` +
          `<rect x="2.8" width=".35" height="16" fill="#fff" opacity=".35"/><rect y="2.8" width="16" height=".35" fill="#fff" opacity=".35"/>`);
      case "damask":
        return P(10, 12,
          `<path d="M5 .6 L9.4 6 L5 11.4 L.6 6Z" fill="none" stroke="${ink}" stroke-width=".45" opacity=".7"/>` +
          `<path d="M5 3.6 C6.3 4.8 6.3 7.2 5 8.4 C3.7 7.2 3.7 4.8 5 3.6Z" fill="${ink}" opacity=".75"/>` +
          `<circle cx="0" cy="0" r=".7" fill="${ink}"/><circle cx="10" cy="0" r=".7" fill="${ink}"/><circle cx="0" cy="12" r=".7" fill="${ink}"/><circle cx="10" cy="12" r=".7" fill="${ink}"/>`);
      case "kraft": {
        const r = rand(seed * 7 + 3);
        let dots = "";
        for (let i = 0; i < 14; i++) dots += `<circle cx="${(r() * 18).toFixed(1)}" cy="${(r() * 18).toFixed(1)}" r="${(0.15 + r() * 0.35).toFixed(2)}" fill="${r() > 0.3 ? "#4a2c14" : "#f6e3c4"}" opacity="${(0.25 + r() * 0.35).toFixed(2)}"/>`;
        dots += `<path d="M0 ${(r() * 18).toFixed(1)} q9 ${(r() * 2 - 1).toFixed(1)} 18 0" stroke="#4a2c14" stroke-width=".15" opacity=".25" fill="none"/>`;
        return P(18, 18, dots);
      }
      default:
        return P(10, 10, "");
    }
  }

  /* ---------- formes ---------- */
  function shapes(kind) {
    if (kind === "hat") {
      return {
        vb: "0 0 100 100", cx: 50, bodyY: 52, bodyBottom: 89, bodyW: 54, round: true,
        body: "M23 52 L23 88 A27 6 0 0 0 77 88 L77 52 Z",
        bodyBox: [23, 52, 54, 42],
        lidFront: "M20 44 A30 6.5 0 0 0 80 44 L80 52.5 A30 6.5 0 0 1 20 52.5 Z",
        lidBox: [20, 44, 60, 15],
        lidTop: "M20 44 A30 6.5 0 0 1 80 44 A30 6.5 0 0 1 20 44 Z",
        topBox: [20, 37.5, 60, 13],
        rh: "M23 67 A27 6 0 0 0 77 67 L77 75 A27 6 0 0 1 23 75 Z",
        anchor: [50, 44], tag: [66, 66],
      };
    }
    const g = {
      cube: { w: 100, bx: 20, by: 50, bw: 60, bh: 40, over: 4, lh: 10, d: 6, ins: 6, rh: 66 },
      tall: { w: 100, bx: 28, by: 40, bw: 44, bh: 50, over: 4, lh: 9, d: 5, ins: 5, rh: 60 },
      flat: { w: 100, bx: 12, by: 64, bw: 76, bh: 26, over: 3.5, lh: 8, d: 6, ins: 7, rh: null },
      long: { w: 200, bx: 34, by: 54, bw: 132, bh: 36, over: 5, lh: 9, d: 6, ins: 9, rh: 69 },
    }[kind];
    const lx = g.bx - g.over, lw = g.bw + 2 * g.over, ly = g.by - g.lh + 2, cx = g.w / 2;
    return {
      vb: `0 0 ${g.w} 100`, cx, bodyY: g.by, bodyBottom: g.by + g.bh, bodyW: g.bw,
      body: `M${g.bx} ${g.by} h${g.bw} v${g.bh} h${-g.bw} Z`,
      bodyBox: [g.bx, g.by, g.bw, g.bh],
      lidFront: `M${lx} ${ly} h${lw} v${g.lh} h${-lw} Z`,
      lidBox: [lx, ly, lw, g.lh],
      lidTop: `M${lx} ${ly} L${lx + lw} ${ly} L${lx + lw - g.ins} ${ly - g.d} L${lx + g.ins} ${ly - g.d} Z`,
      topBox: [lx, ly - g.d, lw, g.d],
      rh: g.rh ? `M${g.bx} ${g.rh - 4} h${g.bw} v8 h${-g.bw} Z` : null,
      anchor: [cx, ly - g.d / 2], tag: [cx + g.bw * 0.3, g.by + 5],
    };
  }

  /* ---------- décorations ---------- */
  function bow(rib, s, id) {
    const dk = shade(rib, -0.38), lt = shade(rib, 0.35);
    const half = `
      <path d="M-1.5 1.5 C-4 6 -6.5 10.5 -9.5 15.5 L-6.8 14 L-5.6 17.5 C-3.6 12 -1.6 7 1.2 2Z" fill="${rib}"/>
      <path d="M-1.5 1.5 C-4 6 -6.5 10.5 -9.5 15.5 L-6.8 14 C-4.6 9.5 -2.6 5.5 -.2 1.8Z" fill="${dk}" opacity=".45"/>
      <path d="M0 0 C-6 -9 -19 -14 -21 -7 C-22.5 -1.5 -12 1.5 0 0Z" fill="${rib}"/>
      <path d="M0 0 C-5 -5 -13 -8.5 -15.8 -5.8 C-11 -2.6 -5 -.6 0 0Z" fill="${dk}" opacity=".6"/>
      <path d="M-2.2 -2.6 C-7 -8.2 -15 -11.8 -18.6 -8.4" fill="none" stroke="${lt}" stroke-width=".9" stroke-linecap="round" opacity=".8"/>`;
    return `<g transform="scale(${s})">
      <g>${half}</g><g transform="scale(-1 1)">${half}</g>
      <rect x="-3.6" y="-3.4" width="7.2" height="6.8" rx="2.4" fill="${rib}"/>
      <rect x="-3.6" y="-3.4" width="7.2" height="6.8" rx="2.4" fill="url(#knot-${id})" />
      <path d="M-2.2 -2 h4.4" stroke="${lt}" stroke-width=".7" stroke-linecap="round" opacity=".8"/>
    </g>`;
  }
  function holly(s, id) {
    const leaf = `<path d="M0 0 C3 -2.5 6 -1.5 8.5 -4.2 C8.8 -2.2 10.6 -1.2 12.8 -2 C12 .2 13 2 15 2.6 C13 3.6 12 5.2 12.6 7.2 C10.6 6.2 9 6.6 8 8.2 C7 6.2 5 5.2 3 5.6 C3.4 3.6 2 1.6 0 0Z" fill="url(#leaf-${id})" stroke="#8a6424" stroke-width=".35"/>
      <path d="M1 1 C5 2 9 3 13.5 2.6" stroke="#8a6424" stroke-width=".4" fill="none" opacity=".8"/>`;
    const berry = (x, y) => `<circle cx="${x}" cy="${y}" r="2.3" fill="url(#berry-${id})"/><circle cx="${x - 0.7}" cy="${y - 0.8}" r=".6" fill="#fff" opacity=".7"/>`;
    return `<g transform="scale(${s})">
      <g transform="rotate(-24)">${leaf}</g>
      <g transform="scale(-1 1) rotate(-24)">${leaf}</g>
      <g transform="rotate(-100) scale(.8)">${leaf}</g>
      ${berry(-2.2, -0.6)}${berry(2.2, -1.2)}${berry(0, 2)}
    </g>`;
  }
  function twine(s, id) {
    const strand = d => `<path d="${d}" fill="none" stroke="#f6eee0" stroke-width="1.35" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#b51c2d" stroke-width="1.35" stroke-dasharray="1.1 1.1" stroke-linecap="round"/>`;
    const half = strand("M0 0 C-4 -7 -12 -8 -11 -2.5 C-10.4 .8 -4.5 .8 0 0") + strand("M0 .3 C-1.8 4 -3.6 7.5 -6.4 10.5");
    return `<g transform="scale(${s})">
      <g>${half}</g><g transform="scale(-1 1)">${half}</g>
      <circle r="1.6" fill="#b51c2d"/><circle r="1.6" fill="url(#knot-${id})"/>
      <g transform="translate(7 -1) rotate(12)"><path d="${starPath(0, 0, 3.6)}" fill="url(#leaf-${id})" stroke="#8a6424" stroke-width=".3"/></g>
    </g>`;
  }
  function tag(x, y, ax, ay, content, stock, id) {
    return `<path d="M${ax + 1} ${ay + 1} C${ax + 6} ${ay + 6} ${x - 2} ${y - 12} ${x} ${y - 5.6}" fill="none" stroke="#5b3a1e" stroke-width=".45"/>
      <g transform="translate(${x} ${y}) rotate(-9)">
        <path d="M-3.2 -6.2 L3.2 -6.2 L5.4 -4 L5.4 7.6 L-5.4 7.6 L-5.4 -4 Z" fill="${stock}" stroke="rgba(60,30,10,.35)" stroke-width=".3"/>
        <path d="M-3.2 -6.2 L3.2 -6.2 L5.4 -4 L5.4 7.6 L-5.4 7.6 L-5.4 -4 Z" fill="url(#tagsh-${id})"/>
        <circle cx="0" cy="-3.8" r=".8" fill="#5b3a1e"/>
        ${content}
      </g>`;
  }

  /* ---------- dégradés et grain (inclus dans chaque SVG : Safari iOS) ---------- */
  function sharedDefs(id, seed) {
    const r = rand(seed * 13 + 5);
    let specks = "";
    for (let i = 0; i < 22; i++) {
      const dark = r() > 0.35;
      specks += `<circle cx="${(r() * 12).toFixed(2)}" cy="${(r() * 12).toFixed(2)}" r="${(0.12 + r() * 0.22).toFixed(2)}" fill="${dark ? "#2a0a05" : "#fff8e8"}" opacity="${(0.12 + r() * 0.22).toFixed(2)}"/>`;
    }
    return `
      <pattern id="gr-${id}" patternUnits="userSpaceOnUse" width="12" height="12">${specks}</pattern>
      <linearGradient id="shH-${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".2" stop-color="#000" stop-opacity=".05"/><stop offset=".62" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
      <linearGradient id="shR-${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".28" stop-color="#000" stop-opacity=".02"/><stop offset=".55" stop-color="#fff" stop-opacity=".14"/><stop offset=".75" stop-color="#000" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
      <linearGradient id="shV-${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".16" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
      <linearGradient id="lidV-${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
      <radialGradient id="floor-${id}"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <radialGradient id="knot-${id}" cx=".35" cy=".3"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></radialGradient>
      <linearGradient id="leaf-${id}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fbe7ad"/><stop offset=".5" stop-color="#d9ad55"/><stop offset="1" stop-color="#9c7029"/></linearGradient>
      <radialGradient id="berry-${id}" cx=".35" cy=".3"><stop offset="0" stop-color="#ff5a68"/><stop offset=".6" stop-color="#c0182b"/><stop offset="1" stop-color="#6d0712"/></radialGradient>
      <linearGradient id="tagsh-${id}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>`;
  }

  /* ---------- assemblage ---------- */
  function svg(day, solo = false) {
    const [shapeKind, paperKind, baseK, inkK, ribK, topper, hasTag] = DESIGNS[day] || DESIGNS[7];
    const id = `g${day}${solo ? "s" : ""}`;
    const S = shapes(shapeKind);
    const base = C[baseK], ink = C[inkK];
    const isTwine = ribK === "twine";
    const rib = isTwine ? "#b51c2d" : C[ribK];
    const rw = isTwine ? 2.2 : shapeKind === "tall" ? 8 : 9;
    const ribFill = isTwine ? `url(#tw-${id})` : `url(#rv-${id})`;
    const ribFillH = isTwine ? `url(#tw-${id})` : `url(#rh-${id})`;
    const box = b => `x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}"`;
    const cx = S.cx;

    const defs = `
      ${paper(`p-${id}`, paperKind, base, ink, day)}
      <pattern id="tw-${id}" patternUnits="userSpaceOnUse" width="2.2" height="2.2" patternTransform="rotate(45)"><rect width="2.2" height="2.2" fill="#f6eee0"/><rect width="1.1" height="2.2" fill="#b51c2d"/></pattern>
      <linearGradient id="rv-${id}" x1="0" x2="1"><stop offset="0" stop-color="${shade(rib, -0.35)}"/><stop offset=".18" stop-color="${rib}"/><stop offset=".5" stop-color="${shade(rib, 0.3)}"/><stop offset=".82" stop-color="${rib}"/><stop offset="1" stop-color="${shade(rib, -0.35)}"/></linearGradient>
      <linearGradient id="rh-${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${shade(rib, -0.35)}"/><stop offset=".18" stop-color="${rib}"/><stop offset=".5" stop-color="${shade(rib, 0.3)}"/><stop offset=".82" stop-color="${rib}"/><stop offset="1" stop-color="${shade(rib, -0.35)}"/></linearGradient>
      ${sharedDefs(id, day)}
      <clipPath id="cb-${id}"><path d="${S.body}"/></clipPath>
      <clipPath id="cl-${id}"><path d="${S.lidFront}"/></clipPath>
      <clipPath id="ct-${id}"><path d="${S.lidTop}"/></clipPath>`;

    const shadeH = S.round ? `url(#shR-${id})` : `url(#shH-${id})`;
    const body = `
      <ellipse cx="${cx}" cy="${S.bodyBottom + 0.5}" rx="${S.bodyW * 0.56}" ry="3" fill="url(#floor-${id})"/>
      <g clip-path="url(#cb-${id})">
        <rect ${box(S.bodyBox)} fill="url(#p-${id})"/>
        <rect ${box(S.bodyBox)} fill="url(#gr-${id})"/>
        <rect ${box(S.bodyBox)} fill="${shadeH}"/>
        <rect x="${cx - rw / 2}" y="${S.bodyBox[1]}" width="${rw}" height="${S.bodyBox[3]}" fill="${ribFill}"/>
        ${S.rh ? (S.round ? `<path d="${S.rh}" fill="${ribFillH}"/>` : `<path d="${isTwine ? S.rh.replace(/v8/, "v" + rw).replace(/M(\S+) (\S+)/, (m, a, b) => `M${a} ${+b + 4 - rw / 2}`) : S.rh}" fill="${ribFillH}"/>`) : ""}
        <rect ${box(S.bodyBox)} fill="url(#shV-${id})"/>
      </g>
      <path d="${S.body}" fill="none" stroke="rgba(40,0,5,.35)" stroke-width=".35"/>`;

    let topperSvg = "";
    const sc = shapeKind === "tall" ? 0.85 : shapeKind === "flat" ? 0.9 : 1;
    if (topper === "bow") topperSvg = bow(rib, sc, id);
    else if (topper === "holly") topperSvg = holly(sc * 1.05, id);
    else topperSvg = twine(sc * 1.15, id);

    const [ax, ay] = S.anchor;
    const tagContent = solo
      ? `<text x="0" y="4.4" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-weight="700" font-size="6" fill="#7a0e1b">${day}</text>`
      : `<path d="M0 4.6 C-2.6 2.8 -3.4 1.4 -3.4 .3 C-3.4 -1.2 -1.4 -1.8 0 -.4 C1.4 -1.8 3.4 -1.2 3.4 .3 C3.4 1.4 2.6 2.8 0 4.6Z" fill="#b51c2d"/>`;
    const showTag = solo || hasTag;

    const lid = `
      <g class="gift-lid">
        <g clip-path="url(#ct-${id})">
          <rect ${box(S.topBox)} fill="url(#p-${id})"/>
          <rect ${box(S.topBox)} fill="url(#gr-${id})"/>
          <rect ${box(S.topBox)} fill="#fff" opacity=".16"/>
          <rect x="${cx - rw / 2}" y="${S.topBox[1]}" width="${rw}" height="${S.topBox[3]}" fill="${ribFill}"/>
          <rect x="${S.topBox[0]}" y="${ay - (isTwine ? 1.1 : 1.6)}" width="${S.topBox[2]}" height="${isTwine ? 2.2 : 3.2}" fill="${ribFillH}" opacity=".95"/>
        </g>
        <g clip-path="url(#cl-${id})">
          <rect ${box(S.lidBox)} fill="url(#p-${id})"/>
          <rect ${box(S.lidBox)} fill="url(#gr-${id})"/>
          <rect ${box(S.lidBox)} fill="${shadeH}"/>
          <rect x="${cx - rw / 2}" y="${S.lidBox[1]}" width="${rw}" height="${S.lidBox[3]}" fill="${ribFill}"/>
          <rect ${box(S.lidBox)} fill="url(#lidV-${id})"/>
        </g>
        <path d="${S.lidFront}" fill="none" stroke="rgba(40,0,5,.35)" stroke-width=".35"/>
        <path d="${S.lidTop}" fill="none" stroke="rgba(255,255,255,.25)" stroke-width=".3"/>
        ${showTag ? tag(S.tag[0], S.tag[1], ax, ay, tagContent, isTwine || baseK === "kraft" ? C.cream : C.kraft, id) : ""}
        <g transform="translate(${ax} ${ay})"><g class="bow">${topperSvg}</g></g>
      </g>`;

    return `<svg class="gift-art" viewBox="${S.vb}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>${defs}</defs>${body}${lid}</svg>`;
  }

  function tilt(day) { return (((day * 37) % 5) - 2) * 0.9; }

  return { svg, tilt };
})();
