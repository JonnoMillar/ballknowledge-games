"use strict";
var CALC = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // _calc.ts
  var calc_exports = {};
  __export(calc_exports, {
    boosts: () => boosts,
    crowd: () => crowd,
    marksFor: () => marksFor,
    money: () => money,
    reportValue: () => reportValue,
    runScore: () => runScore,
    standingOf: () => standingOf
  });

  // src/lib/chain/grade.ts
  var GRADE_WORD = {
    basic: "Basic",
    decent: "Decent",
    solid: "Solid",
    sharp: "Sharp",
    elite: "Elite"
  };

  // src/lib/run/score.ts
  var one = (x) => Math.round(x * 10) / 10;
  function runScore(scores) {
    return scores.length === 0 ? 0 : one(scores.reduce((a, b) => a + b, 0) / scores.length);
  }
  var VALUE_BASE = 1;
  var VALUE_TOP = 200;
  var VALUE_POWER = 4.2;
  var reportValue = (r) => VALUE_BASE + (VALUE_TOP - VALUE_BASE) * (r / 100) ** VALUE_POWER;
  var money = (m) => `\xA3${m.toFixed(1)}m`;
  function boosts(marks) {
    const w = marks.map((m) => Math.round(m * 10)), sum = w.reduce((a, b) => a + b, 0);
    if (sum === 0) return marks.map(() => 0);
    const tenths = (m) => Math.round(Number(m.toFixed(1)) * 10);
    const gain = tenths(reportValue(runScore(marks))) - tenths(VALUE_BASE);
    const out = w.map((x) => Math.floor(gain * x / sum));
    const left = gain - out.reduce((a, b) => a + b, 0);
    w.map((x, i) => ({ i, x, rest: gain * x % sum })).sort((a, b) => b.rest - a.rest || b.x - a.x || a.i - b.i).slice(0, left).forEach(({ i }) => {
      out[i]++;
    });
    return out.map((t) => t / 10);
  }
  var BANDS = [
    ["elite", 85],
    ["sharp", 70],
    ["solid", 55],
    ["decent", 40],
    ["basic", 0]
  ];
  var bandOf = (r) => BANDS.find(([, at]) => r >= at)[0];
  var bandWord = (r) => GRADE_WORD[bandOf(r)];
  var SCALE_MEAN = 60;
  var SCALE_SD = 15;
  function phi(z) {
    const x = Math.abs(z) / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * x);
    const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return z >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
  }
  function topPercent(r) {
    return Math.max(1, Math.ceil(100 * (1 - phi((r - SCALE_MEAN) / SCALE_SD)) - 1e-9));
  }

  // games/journey/reveal-scene.ts
  var standingOf = (r) => topPercent(r) <= 50 ? `Top ${topPercent(r)}%` : bandWord(r);
  function marksFor(r) {
    const k = Math.min(1, r / 16, (100 - r) / 14);
    return [14, -9, 6, -16, 11, -6].map((d) => Math.round((r + d * k) * 10) / 10);
  }
  var DOTS = 100;
  var BIN = 5;
  var AXIS0 = 15;
  function crowd(r) {
    const at = (p) => {
      let lo = 0, hi = 120;
      for (let k = 0; k < 40; k++) {
        const m = (lo + hi) / 2;
        if (phi((m - SCALE_MEAN) / SCALE_SD) < p) lo = m;
        else hi = m;
      }
      return lo;
    };
    const q = Array.from({ length: DOTS }, (_, i) => at((i + 0.5) / DOTS));
    const me = q.reduce((best, v, i) => Math.abs(v - r) < Math.abs(q[best] - r) ? i : best, 0);
    const height = /* @__PURE__ */ new Map();
    const put = (col, ahead, you) => {
      const row = height.get(col) ?? 0;
      height.set(col, row + 1);
      return { col, row, ahead, you };
    };
    const others = q.filter((_, i) => i !== me).map((v) => put(v > r ? Math.max(1, Math.ceil((v - edge(r)) / BIN)) : Math.ceil((v - edge(r)) / BIN), v > r, false));
    return [...others, put(0, false, true)];
  }
  var edge = (r) => Math.max(AXIS0 + BIN, r);
  var BEAT = [650, 1600, 2450, 3210, 3900, 4540];
  var LAND = 700;
  var LOCK = 6050;
  var LANDS = BEAT.map((b) => b + LAND);
  var LOCK_HIT = LOCK + 250;
  return __toCommonJS(calc_exports);
})();
