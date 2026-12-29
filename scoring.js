// Daily Kern scoring rules (throwaway test). Pure functions, no DOM.
// Units: every gap is in ems (1 em = the font size), so phones and big screens score the same.
(function (root) {
  // Tuning knobs. Change these and re-run the Node test.
  var KNOBS = {
    forgiveEm: 0.008,  // errors this small (about 1px at 120px type) count as perfect
    scaleEm: 0.10,     // an error this big (after forgiveness) loses all the marks for that gap
    hardKernEm: 0.03,  // a pair whose typeface kern is this big or bigger counts as "hard"
    hardWeight: 2      // hard pairs count this many times in the average
  };

  function withKnobs(opts) {
    var k = {};
    for (var key in KNOBS) k[key] = KNOBS[key];
    if (opts) for (var o in opts) k[o] = opts[o];
    return k;
  }

  // errEm: your gap minus the typeface's gap, in em (sign ignored for marks)
  function scoreGap(errEm, opts) {
    var k = withKnobs(opts);
    var e = Math.max(0, Math.abs(errEm) - k.forgiveEm);
    return Math.max(0, Math.min(100, 100 * (1 - e / k.scaleEm)));
  }

  function verdict(score) {
    if (score >= 95) return 'Type nerd';
    if (score >= 80) return 'Sharp eye';
    if (score >= 60) return 'Nearly there';
    return 'Keming';
  }

  // gaps: [{ errEm, kernEm, label }]
  function scoreWord(gaps, opts) {
    var k = withKnobs(opts);
    var total = 0, weight = 0, detail = [];
    for (var i = 0; i < gaps.length; i++) {
      var g = gaps[i];
      var hard = Math.abs(g.kernEm) >= k.hardKernEm;
      var w = hard ? k.hardWeight : 1;
      var s = scoreGap(g.errEm, k);
      total += s * w;
      weight += w;
      detail.push({ label: g.label, errEm: g.errEm, kernEm: g.kernEm, hard: hard, score: Math.round(s) });
    }
    var score = weight ? Math.round(total / weight) : 100;
    return { score: score, verdict: verdict(score), detail: detail };
  }

  var api = { KNOBS: KNOBS, scoreGap: scoreGap, scoreWord: scoreWord, verdict: verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DailyKernScore = api;
})(typeof self !== 'undefined' ? self : this);
