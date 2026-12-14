export const slotsOf = (cat, code, sec) => cat[code]?.secs[sec]?.slots || [];
export const overlaps = (a, b) => a.d === b.d && a.s < b.e && b.s < a.e;

export function findClashes(cat, plan) {
  const out = [];
  for (let i = 0; i < plan.length; i++) {
    for (let j = i + 1; j < plan.length; j++) {
      const A = plan[i];
      const B = plan[j];
      if (!A.sec || !B.sec) continue;
      for (const a of slotsOf(cat, A.code, A.sec)) {
        for (const b of slotsOf(cat, B.code, B.sec)) {
          if (overlaps(a, b)) {
            out.push({
              a: A,
              b: B,
              d: a.d,
              s: Math.max(a.s, b.s),
              e: Math.min(a.e, b.e),
            });
          }
        }
      }
    }
  }
  return out;
}

export function solveTimetables(cat, plan, { noFri = false, no500 = true, early = 0 } = {}) {
  const key = (sl) => sl.map((x) => `${x.d}.${x.s}.${x.e}`).sort().join(',');
  const opts = plan.map((p) => {
    let ss = p.keep && p.sec ? [p.sec] : Object.keys(cat[p.code]?.secs || {});
    ss = ss.filter((s) => {
      const sl = slotsOf(cat, p.code, s);
      return (
        sl.length &&
        (!noFri || !sl.some((x) => x.d === 4)) &&
        (!no500 || p.keep || +s < 500) &&
        (p.keep || !sl.some((x) => x.s < early))
      );
    });
    const groups = {};
    for (const s of ss.sort((a, b) => +a - +b)) {
      const k = key(slotsOf(cat, p.code, s));
      (groups[k] = groups[k] || []).push(s);
    }
    return Object.values(groups);
  });

  const emptyCourses = plan.filter((_, i) => !opts[i].length).map((p) => p.code);
  if (!plan.length || emptyCourses.length) {
    return { best: [], capped: false, emptyCourses };
  }

  const pick = [];
  const taken = [];
  const best = [];
  let capped = false;
  let count = 0;

  const scoreOf = () => {
    const ds = new Map();
    for (const x of taken) {
      const v = ds.get(x.d);
      if (!v) ds.set(x.d, [x.s, x.e]);
      else {
        if (x.s < v[0]) v[0] = x.s;
        if (x.e > v[1]) v[1] = x.e;
      }
    }
    let span = 0;
    for (const v of ds.values()) span += v[1] - v[0];
    return { days: ds.size, score: ds.size * 10000 + span };
  };

  const go = (i) => {
    if (count >= 3000000) {
      capped = true;
      return;
    }
    if (i === plan.length) {
      count++;
      const sc = scoreOf();
      if (best.length < 100 || sc.score < best[best.length - 1].score) {
        let k = best.length;
        while (k > 0 && best[k - 1].score > sc.score) k--;
        best.splice(k, 0, { c: pick.slice(), ...sc });
        if (best.length > 100) best.pop();
      }
      return;
    }
    if (best.length >= 100 && scoreOf().score >= best[best.length - 1].score) return;
    for (const grp of opts[i]) {
      const sl = slotsOf(cat, plan[i].code, grp[0]);
      if (sl.some((a) => taken.some((b) => overlaps(a, b)))) continue;
      pick.push(grp);
      taken.push(...sl);
      go(i + 1);
      taken.length -= sl.length;
      pick.pop();
    }
  };

  go(0);
  return { best, capped, emptyCourses: [] };
}
