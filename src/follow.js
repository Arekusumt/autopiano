'use strict';
// Reference timing is only applied after matching. The query contains observations alone.
globalThis.Recogniser = (() => {
  function interp(points, t) {
    let lo = 0, hi = points.length - 1;
    if (t <= points[lo][0]) return points[lo][1];
    if (t >= points[hi][0]) return points[hi][1];
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (points[mid][0] <= t) lo = mid;
      else hi = mid;
    }
    const a = points[lo], b = points[hi];
    return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]);
  }

  function profile(take) {
    const ref = Matcher.prepare(take.frames, true);
    const duration = Scores.find(w => w.id === take.id).seconds;
    const warp = ref.frames.map((_, i) => interp(take.anchors, (i + ref.first) / 10));
    return { ...ref, warp, duration, id: take.id };
  }
  const refs = Takes.map(profile);

  // The iterator lets the demo expose each decision and the test runner use the same path.
  function* trace(i, quiet = false) {
    if (!Number.isInteger(i) || i < 0 || i >= Takes.length) throw RangeError('Unknown take');
    const bank = refs.filter((_, k) => k !== i);
    const raw = Takes[i].frames;
    let run = 0, last = '';
    for (let n = 28; n <= raw.length; n += 3) {
      const at = (n - 1) / 10;
      const chunk = raw.slice(0, n);
      const q = Matcher.prepare(quiet ? chunk.map(f => ({ ...f, a: 0 })) : chunk, false);
      if (!q || q.frames.length < 28 || q.idle > .85) {
        yield { at, list: [], run, id: null };
        continue;
      }
      const { list, clear } = Matcher.match(q, bank);
      run = clear ? (last === list[0].id ? run + 1 : 1) : 0;
      last = list[0].id;
      yield { at, list, run, id: run === 3 ? last : null };
      if (run === 3) break;
    }
  }

  function blind(i, quiet = false) {
    for (const step of trace(i, quiet)) if (step.id) return step;
    return null;
  }

  return { refs, interp, trace, blind };
})();
