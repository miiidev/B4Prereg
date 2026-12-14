export const DN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const PAL = [
  { dot: '#0d7a70', bg: '#e6f4f2', bd: '#0d7a70', fg: '#094d47' },
  { dot: '#3a5fc8', bg: '#ebf0fc', bd: '#3a5fc8', fg: '#203a86' },
  { dot: '#b84a1e', bg: '#fceee8', bd: '#b84a1e', fg: '#7a2d0e' },
  { dot: '#7b3fb3', bg: '#f3ecfb', bd: '#7b3fb3', fg: '#4d2177' },
  { dot: '#b87a0a', bg: '#fdf5e2', bd: '#b87a0a', fg: '#6e4704' },
  { dot: '#1f7d3c', bg: '#e7f6ed', bd: '#1f7d3c', fg: '#124d24' },
  { dot: '#c0306f', bg: '#fcebf2', bd: '#c0306f', fg: '#7c1845' },
  { dot: '#2c7f9e', bg: '#e8f5fa', bd: '#2c7f9e', fg: '#164f66' },
  { dot: '#6a5a2c', bg: '#f5f2e6', bd: '#6a5a2c', fg: '#473b1a' },
  { dot: '#8a3a3a', bg: '#f9ecec', bd: '#8a3a3a', fg: '#5c2020' },
];

export const CODE = /\b([A-Z]{2,5})\s?(\d{4}[A-Z]?)\b/;

const DT = [
  ['MONDAY', 0],
  ['TUESDAY', 1],
  ['WEDNESDAY', 2],
  ['THURSDAY', 3],
  ['FRIDAY', 4],
  ['SATURDAY', 5],
  ['SUNDAY', 6],
  ['THUR', 3],
  ['THU', 3],
  ['MON', 0],
  ['TUE', 1],
  ['WED', 2],
  ['FRI', 4],
  ['SAT', 5],
  ['SUN', 6],
  ['TH', 3],
  ['SA', 5],
  ['SU', 6],
  ['M', 0],
  ['T', 1],
  ['W', 2],
  ['F', 4],
];

const TR =
  /(\d{3,4}|\d{1,2}(?:[.:]\d{2})?)(?!\d)\s*(AM|PM)?\s*(?:-|–|to)\s*(\d{3,4}|\d{1,2}(?:[.:]\d{2})?)(?!\d)\s*(AM|PM)?/i;

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c]);
}

export function fmt(m) {
  let h = Math.floor(m / 60);
  const mm = m % 60;
  const ap = h >= 12 ? 'pm' : 'am';
  h = h % 12 || 12;
  return h + (mm ? ':' + String(mm).padStart(2, '0') : '') + ap;
}

export function days(str) {
  let s = String(str).toUpperCase().replace(/[\s,&\/-]+/g, '');
  if (!s) return null;
  const out = [];
  while (s) {
    const t = DT.find(([k]) => s.startsWith(k));
    if (!t) return null;
    out.push(t[1]);
    s = s.slice(t[0].length);
  }
  return [...new Set(out)];
}

function tmin(t) {
  t = t.replace(/[.:]/, '');
  let h, m;
  if (t.length <= 2) {
    h = +t;
    m = 0;
  } else {
    h = +t.slice(0, -2);
    m = +t.slice(-2);
  }
  return h * 60 + m;
}

export function times(str) {
  const r = String(str).match(TR);
  if (!r) return null;
  let s = tmin(r[1]);
  let e = tmin(r[3]);
  const m1 = (r[2] || '').toUpperCase();
  const m2 = (r[4] || m1).toUpperCase();
  if (m2 === 'PM' && e < 720) e += 720;
  if (m1 === 'PM' && s < 720) s += 720;
  if (s < 480) s += 720;
  if (e < 480) e += 720;
  if (e <= s && e + 720 > s && e < 720) e += 720;
  if (m2 === 'PM' && e - s > 360 && e - 720 > s) e -= 720;
  if (e <= s || e - s > 600) return null;
  return { s, e };
}

export function addSlot(cat, code, title, chr, sec, slot, venue, lect) {
  const c = cat[code] || (cat[code] = { code, title: '', chr: 0, secs: {} });
  if (title && !c.title) c.title = title;
  if (chr && !c.chr) c.chr = chr;
  const x = c.secs[sec] || (c.secs[sec] = { sec, lect: '', slots: [] });
  if (lect && !x.lect) x.lect = lect;
  if (slot) {
    for (const d of slot.d) {
      if (!x.slots.some((o) => o.d === d && o.s === slot.s && o.e === slot.e)) {
        x.slots.push({ d, s: slot.s, e: slot.e, venue: venue || '' });
      }
    }
  }
}

export function loadBaseCatalog(cat, baseRaw, infoMap) {
  for (const k of ['LEED 1201', 'LMBD 2204', 'LQAD 2123']) {
    if (cat[k]) {
      for (const s of Object.keys(cat[k].secs)) {
        if (!/^\d+$/.test(s)) delete cat[k].secs[s];
      }
    }
  }
  for (const line of baseRaw.trim().split('\n')) {
    const [c, sec, sl] = line.split('|');
    if (!c || !sec) continue;
    const code = c.replace(/^([A-Z]+)\s*/, '$1 ');
    const t = infoMap[code] || {};
    const entry =
      cat[code] ||
      (cat[code] = { code, title: t.title || '', chr: t.chr || 0, secs: {} });
    entry.title = t.title || entry.title;
    entry.chr = t.chr || entry.chr;
    const x = (entry.secs[sec] = { sec, lect: '', slots: [] });
    for (const s of (sl || '').split(';')) {
      const [d, tm, ven, lec] = s.split('~');
      const ds = days(d);
      const tt = times(tm);
      if (lec && !x.lect) x.lect = lec;
      if (ds && tt) {
        for (const dd of ds) x.slots.push({ d: dd, s: tt.s, e: tt.e, venue: ven || '' });
      }
    }
  }
}

export function parseScheduleText(cat, text) {
  let cur = null;
  let n = 0;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const cells = (line.includes('\t') ? line.split('\t') : line.split(/\s{2,}/))
      .map((c) => c.trim())
      .filter(Boolean);
    let code = null;
    let sec = null;
    let title = '';
    let chr = 0;
    let dset = null;
    let tm = null;
    let venue = '';
    let lect = '';
    let i = 0;
    const cm = line.toUpperCase().match(CODE);
    const ci2 = cells.findIndex((c) => CODE.test(c.toUpperCase()));
    if (cm && ci2 > -1 && ci2 < 2) {
      code = cm[1] + ' ' + cm[2];
      i = ci2 + 1;
      const rest = cells[ci2].toUpperCase().replace(CODE, '').trim();
      if (/^\d{1,3}$/.test(rest)) sec = String(+rest);
      else if (/^\d{1,3}$/.test(cells[i] || '')) {
        sec = String(+cells[i]);
        i++;
      }
    }
    const tIdx = cells.findIndex((c, k) => k >= i && TR.test(c) && !/^\d{1,3}$/.test(c));
    if (tIdx > -1) {
      tm = times(cells[tIdx]);
      const inner = cells[tIdx].replace(TR, '').trim();
      dset = inner ? days(inner) : null;
      if (!dset && tIdx > 0) dset = days(cells[tIdx - 1]);
      venue = cells[tIdx + 1] || '';
      lect = cells.slice(tIdx + 2).join(' ');
      const stop = dset && tIdx > 0 && days(cells[tIdx - 1]) ? tIdx - 1 : tIdx;
      const mid = cells.slice(i, stop);
      const ch = mid.findIndex((c) => /^\d{1,2}(\.\d)?$/.test(c));
      if (ch > -1) {
        chr = +mid[ch];
        title = mid.slice(0, ch).join(' ');
      } else {
        title = mid.join(' ');
      }
    } else if (code) {
      const mid = cells.slice(i);
      const ch = mid.findIndex((c) => /^\d{1,2}(\.\d)?$/.test(c));
      if (ch > -1) {
        chr = +mid[ch];
        title = mid.slice(0, ch).join(' ');
      } else {
        title = mid.join(' ');
      }
    }
    if (code && sec) {
      cur = { code, sec, title, chr, lect };
    } else if (code && !sec) {
      continue;
    }
    if (!cur) continue;
    if (tm && dset && dset.length) {
      addSlot(cat, cur.code, cur.title, cur.chr, cur.sec, { d: dset, ...tm }, venue, code ? lect : '');
      n++;
    } else if (code) {
      addSlot(cat, cur.code, cur.title, cur.chr, cur.sec, null, '', lect);
    }
  }
  return n;
}
