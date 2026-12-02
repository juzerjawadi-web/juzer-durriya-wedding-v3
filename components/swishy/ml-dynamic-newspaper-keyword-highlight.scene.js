// Newspaper Keyword Match Cut: made with Swishy (https://swishy.ai/templates/ml-dynamic-newspaper-keyword-highlight)
// Generated scene implementation (plain JS). Edit params through the props of ml-dynamic-newspaper-keyword-highlight.tsx.
import * as React from "react";
import { AbsoluteFill, SwishyPlayer, interpolate, kit, random, spring, useCurrentFrame, useGoogleFonts, usePointer, usePress, useVideoConfig } from "@/lib/swishy-motion";

/** Param definitions from the Swishy scene; values are the defaults */
const PARAM_DEFS = {
  backgroundColor: {
    type: "color",
    label: "Background",
    value: "#f4f1ea"
  },
  keyword: {
    type: "text",
    label: "Keyword",
    value: "ECONOMY"
  },
  fontSize: {
    type: "number",
    label: "Text size",
    value: 58,
    min: 20,
    max: 120,
    step: 1
  },
  framesPerCut: {
    type: "number",
    label: "Frames per cut",
    value: 5,
    min: 2,
    max: 30,
    step: 1
  },
  blur: {
    type: "number",
    label: "Edge blur",
    value: 14,
    min: 0,
    max: 30,
    step: 0.5
  },
  textColor: {
    type: "color",
    label: "Text",
    value: "#1d1c1a"
  },
  highlightColor: {
    type: "color",
    label: "Highlight",
    value: "#ffe135"
  },
  size: {
    type: "number",
    label: "Size",
    value: 1,
    min: 0.4,
    max: 2.5,
    step: 0.05
  },
  cycles: {
    type: "number",
    label: "Demo loops per clip",
    value: 1,
    min: 1,
    max: 6,
    step: 1
  },
  fontFamily: {
    type: "font",
    label: "Font",
    value: "Playfair Display"
  }
};

/** Values baked in when this component was copied */
const PRESET = {};
const ParamsContext = /*#__PURE__*/React.createContext(PARAM_DEFS);
function useSceneParams() {
  return React.useContext(ParamsContext);
}
function useSceneFont() {
  const params = React.useContext(ParamsContext);
  const font = params.fontFamily && params.fontFamily.value;
  return typeof font === "string" && font ? font : "Playfair Display";
}
function withValues(values) {
  const out = {};
  for (const key of Object.keys(PARAM_DEFS)) {
    const value = values[key] !== undefined ? values[key] : PRESET[key] !== undefined ? PRESET[key] : PARAM_DEFS[key].value;
    out[key] = {
      ...PARAM_DEFS[key],
      value
    };
  }
  return out;
}

// ── Scene (from Swishy) ─────────────────────────────────────────────────
function Scene() {
  const SCENE_PARAMS = useSceneParams();
  const frame = useCurrentFrame();
  const {
    width,
    height,
    fps,
    durationInFrames
  } = useVideoConfig();
  const pointer = usePointer();
  const press = usePress();
  const P = SCENE_PARAMS;
  const minDim = Math.min(width, height);
  const u = minDim / 1080 * P.size.value;
  const cx = width / 2;
  const cy = height / 2;
  const font = P.fontFamily.value + ", system-ui, sans-serif";
  const cycles = Math.max(1, Math.round(P.cycles.value));
  const t = frame / durationInFrames * cycles % 1;
  const clamp01 = function (v) {
    return Math.min(1, Math.max(0, v));
  };
  const lerp = function (a, b, k) {
    return a + (b - a) * k;
  };
  const ease = function (v) {
    const x = clamp01(v);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const hexA = function (hex, a) {
    const h = String(hex).replace("#", "");
    const f = h.length === 3 ? h.split("").map(function (c) {
      return c + c;
    }).join("") : h.slice(0, 6);
    const n = parseInt(f, 16);
    return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")";
  };
  const mix = function (a, b, k) {
    const pa = String(a).replace("#", ""),
      pb = String(b).replace("#", "");
    const ca = [0, 2, 4].map(function (i) {
      return parseInt(pa.slice(i, i + 2), 16);
    });
    const cb = [0, 2, 4].map(function (i) {
      return parseInt(pb.slice(i, i + 2), 16);
    });
    return "rgb(" + ca.map(function (v, i) {
      return Math.round(v + (cb[i] - v) * clamp01(k));
    }).join(",") + ")";
  };
  const rnd = function (seed) {
    return random("el-" + seed);
  };
  // Live pointer, eased (exports see the rest value: not over the canvas)
  const S = React.useRef({
    x: 0.5,
    y: 0.5,
    a: 0,
    h: 0,
    p: 0
  }).current;
  S.x += (pointer.x - S.x) * 0.25;
  S.y += (pointer.y - S.y) * 0.25;
  S.a += ((pointer.inside ? 1 : 0) - S.a) * 0.2;
  const demoHover = function () {
    return ease((t - 0.12) / 0.14) * (1 - ease((t - 0.62) / 0.14));
  };
  const hoverOf = function (x0, y0, x1, y1) {
    const px = pointer.x * width,
      py = pointer.y * height;
    const over = pointer.inside && px >= x0 && px <= x1 && py >= y0 && py <= y1 ? 1 : 0;
    S.h += (over - S.h) * 0.18;
    return Math.max(demoHover(), S.h);
  };
  const aim = function (dx, dy) {
    return {
      x: lerp(dx, S.x * width, S.a),
      y: lerp(dy, S.y * height, S.a)
    };
  };
  const pressOf = function () {
    S.p += ((press && press.down ? 1 : 0) - S.p) * 0.35;
    const d = Math.sin(Math.PI * clamp01((t - 0.36) / 0.14));
    return Math.max(d, S.p);
  };
  const DW = 1920,
    DH = 1080;
  const k = Math.min(width / 1920, height / 1080) * P.size.value;
  const TAU = Math.PI * 2;
  const sp = function (f, cfg, dur) {
    return frame < f ? 0 : spring({
      frame: frame - f,
      fps: fps,
      config: cfg || {},
      durationInFrames: dur
    });
  };
  const ip = function (a, b, c, d, e) {
    return interpolate(frame, [a, b], [c === undefined ? 0 : c, d === undefined ? 1 : d], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: e
    });
  };
  const eo = function (x) {
    const v = clamp01(x);
    return 1 - Math.pow(1 - v, 3);
  };
  const io = function (x) {
    const v = clamp01(x);
    return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
  };
  const kw = String(P.keyword.value || " ");
  const fpc = Math.max(1, Math.round(P.framesPerCut.value));
  const scene = Math.floor(frame / fpc);
  const pool = ["The", "council", "met", "late", "on", "Tuesday", "to", "weigh", "the", "new", "budget", "as", "residents", "filled", "the", "hall", "and", "lined", "the", "corridor", "outside.", "Officials", "said", "the", "plan", "would", "change", "how", "money", "reaches", "schools,", "clinics", "and", "the", "harbour,", "while", "critics", "argued", "that", "the", "figures", "left", "too", "much", "unanswered.", "Markets", "opened", "higher", "this", "morning", "after", "a", "week", "of", "uncertain", "trading,", "with", "analysts", "pointing", "to", "steady", "demand", "and", "a", "calmer", "outlook", "for", "the", "months", "ahead.", "In", "the", "north,", "farmers", "reported", "an", "early", "harvest", "and", "warned", "that", "prices", "may", "fall", "before", "winter.", "The", "mayor", "promised", "a", "full", "public", "hearing", "next", "month", "and", "asked", "for", "patience", "while", "the", "details", "are", "settled.", "Experts", "say", "the", "debate", "reflects", "a", "wider", "shift", "in", "how", "cities", "plan", "for", "growth,", "housing", "and", "transport", "over", "the", "coming", "decade.", "A", "spokesperson", "declined", "to", "comment", "on", "the", "timing", "but", "confirmed", "that", "talks", "would", "continue", "through", "the", "weekend.", "Readers", "wrote", "in", "by", "the", "hundreds,", "some", "hopeful", "and", "some", "alarmed,", "about", "what", "the", "changes", "could", "mean", "for", "their", "families", "and", "their", "streets."];
  const stream = function (block, len) {
    const st = Math.floor(random("np-" + scene + "-" + block) * pool.length);
    const out = [];
    for (let i = 0; i < len; i++) {
      const r = random("np-" + scene + "-" + block + "-" + i);
      if (r < 0.04) out.push(kw);else if (r < 0.06) {
        out.push(kw);
        out.push(pool[(st + i) % pool.length]);
      } else out.push(pool[(st + i) % pool.length]);
    }
    return out;
  };
  const words = {
    top: stream("top", 260),
    bottom: stream("bottom", 260),
    pre: stream("pre", 30),
    suf: stream("suf", 30)
  };
  const fs = P.fontSize.value,
    ink = P.textColor.value,
    hi = P.highlightColor.value,
    bg = P.backgroundColor.value;
  const fam = P.fontFamily.value;
  const TW = Math.round(Math.min(2560, width * 1.25)),
    TH = Math.round(TW * height / width);
  const paint = function (ctx, w, h) {
    const f = fs * (h / DH) * P.size.value;
    const lh = f * 1.1;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.textBaseline = "middle";
    const x0 = w * 0.075,
      x1 = w * 0.925,
      cxw = w / 2,
      cyh = h / 2;
    const setF = function (wt) {
      ctx.font = wt + " " + f + "px \"" + fam + "\", serif";
    };
    setF(400);
    const sp1 = ctx.measureText(" ").width;
    const lines = function (list, n) {
      const res = [];
      let cur = [],
        cw = 0;
      for (let i = 0; i < list.length && res.length < n; i++) {
        const ww = ctx.measureText(list[i]).width;
        if (cur.length && cw + sp1 + ww > x1 - x0) {
          res.push({
            ws: cur,
            w: cw
          });
          cur = [];
          cw = 0;
        }
        cw += (cur.length ? sp1 : 0) + ww;
        cur.push(list[i]);
      }
      return res;
    };
    const drawLine = function (ln, y) {
      const widths = ln.ws.map(function (q) {
        return ctx.measureText(q).width;
      });
      const tot = widths.reduce(function (a, b) {
        return a + b;
      }, 0);
      const gap = ln.ws.length > 1 ? (x1 - x0 - tot) / (ln.ws.length - 1) : 0;
      let x = x0;
      ln.ws.forEach(function (q, i) {
        ctx.fillText(q, x, y);
        x += widths[i] + gap;
      });
    };
    ctx.fillStyle = ink;
    const nL = Math.ceil(cyh / lh) + 2;
    const tl = lines(words.top, nL);
    tl.forEach(function (ln, i) {
      drawLine(ln, cyh - lh * (tl.length - i));
    });
    const bl = lines(words.bottom, nL);
    bl.forEach(function (ln, i) {
      drawLine(ln, cyh + lh * (i + 1));
    });
    setF(700);
    const kwW = ctx.measureText(kw).width;
    const pad = f * 0.1;
    ctx.fillStyle = hi;
    ctx.shadowColor = hi;
    ctx.shadowBlur = f * 0.08;
    ctx.fillRect(cxw - kwW / 2 - pad, cyh - f * 0.56, kwW + pad * 2, f * 1.08);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#000000";
    ctx.fillText(kw, cxw - kwW / 2, cyh);
    setF(400);
    ctx.fillStyle = ink;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, cyh - lh, cxw - kwW / 2 - pad - x0, lh * 2);
    ctx.clip();
    let xr = cxw - kwW / 2 - pad - f * 0.25;
    for (let i = words.pre.length - 1; i >= 0 && xr > x0 - 400; i--) {
      const ww = ctx.measureText(words.pre[i]).width;
      ctx.fillText(words.pre[i], xr - ww, cyh);
      xr -= ww + sp1;
    }
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(cxw + kwW / 2 + pad, cyh - lh, x1 - (cxw + kwW / 2 + pad), lh * 2);
    ctx.clip();
    let xl = cxw + kwW / 2 + pad + f * 0.25;
    for (let i = 0; i < words.suf.length && xl < x1 + 400; i++) {
      const ww = ctx.measureText(words.suf[i]).width;
      ctx.fillText(words.suf[i], xl, cyh);
      xl += ww + sp1;
    }
    ctx.restore();
  };
  const page = kit.useShader({
    width: width,
    height: height,
    pixelRatio: 1,
    time: 0,
    glsl: "\nvec4 render(vec2 uv) {\n  vec2 c = (uv - 0.5) * vec2(u.iResolution.z, 1.0) * 2.0;\n  float r = length(c / vec2(u.iResolution.z, 1.0));\n  float k = smoothstep(0.28, 0.95, r);\n  vec2 px = 1.0 / u.iResolution.xy;\n  float rad = k * u.look.x;\n  vec2 q = uv;\n  vec3 acc = texture(iChannel0, q).rgb * 0.2;\n  float wsum = 0.2;\n  for (int i = 0; i < 12; i++) {\n    float a = float(i) * 2.39996;\n    float rr = sqrt((float(i) + 0.5) / 12.0) * rad;\n    vec2 o = vec2(cos(a), sin(a)) * rr * px;\n    acc += texture(iChannel0, q + o).rgb;\n    wsum += 1.0;\n  }\n  vec3 col = acc / wsum;\n  col = (col - 0.5) * (1.03 + 0.07 * (1.0 - k)) + 0.5;\n  float vig = smoothstep(0.55, 1.6, r);\n  col *= 1.0 - 0.15 * vig;\n  return vec4(clamp(col, 0.0, 1.0), 1.0);\n}\n",
    uniforms: {
      look: [P.blur.value * width / 1920, 0, 0, 0]
    },
    textures: [{
      key: "np|" + scene + "|" + kw + "|" + fs + "|" + ink + "|" + hi + "|" + bg + "|" + fam + "|" + P.size.value + "|" + TW,
      width: TW,
      height: TH,
      draw: function (ctx, w, h) {
        paint(ctx, w, h);
      }
    }],
    background: bg,
    style: {
      display: "block"
    }
  });
  return /*#__PURE__*/React.createElement(AbsoluteFill, {
    style: {
      backgroundColor: P.backgroundColor.value,
      fontFamily: font
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: 0,
      top: 0,
      width: width,
      height: height
    }
  }, page));
}
// ────────────────────────────────────────────────────────────────────────

const FONTS = ["Playfair Display"];
function SceneFont({
  children
}) {
  // Like Swishy, the scene font applies to every element without its own font
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      inset: 0,
      fontFamily: useSceneFont() + ", system-ui, sans-serif"
    }
  }, children);
}
export function MlDynamicNewspaperKeywordHighlightImpl({
  fit,
  loop,
  autoplay,
  frame,
  loadFonts = true,
  className,
  style,
  ...values
}) {
  const key = JSON.stringify(values);
  const params = React.useMemo(() => withValues(values), [key]);
  const font = params.fontFamily && typeof params.fontFamily.value === "string" ? params.fontFamily.value : null;
  useGoogleFonts(font ? [font, ...FONTS.filter(f => f !== font)] : FONTS, loadFonts);
  return /*#__PURE__*/React.createElement(SwishyPlayer, {
    width: 1920,
    height: 1080,
    fps: 30,
    durationInFrames: 300,
    fit: fit,
    loop: loop,
    autoplay: autoplay,
    frame: frame,
    className: className,
    style: style
  }, /*#__PURE__*/React.createElement(ParamsContext.Provider, {
    value: params
  }, /*#__PURE__*/React.createElement(SceneFont, null, /*#__PURE__*/React.createElement(Scene, null))));
}
