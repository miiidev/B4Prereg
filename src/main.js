import './styles/main.css';
import { PROGRAMMES, ALL_PLAN_CODES, buildBaseInfo } from './data/studyPlans.js';
import { SESSION_LABEL, UPDATED_LABEL, BASE_VER, TITLES, BASE } from './data/schedule2026s2.js';
import {
  DN,
  PAL,
  CODE,
  esc,
  fmt,
  addSlot,
  loadBaseCatalog,
  parseScheduleText,
} from './core/parser.js';
import { slotsOf, overlaps, findClashes, solveTimetables } from './core/solver.js';

const $ = (id) => document.getElementById(id);
const INFO = buildBaseInfo(TITLES);

const TRACK_SHORT = {
  'Software Engineering': 'Software Eng',
  'Artificial Intelligence': 'AI',
  'Cybersecurity': 'Cybersecurity',
  'Data Science': 'Data Science',
  'Network & Systems': 'Networks',
  'Cloud Computing & System Paradigm': 'Cloud',
  'Innovative Digital Experience (IDEx)': 'IDEx',
  'Data Analytics': 'Data',
  'Digital Transformation': 'Digital',
};

// State
let S = { cat: {}, plan: [] };
try {
  const saved = JSON.parse(localStorage.getItem('iium-planner') || 'null');
  if (saved && saved.cat && saved.plan) S = saved;
} catch {
  // ignore corrupted storage
}

const save = () => {
  try {
    localStorage.setItem('iium-planner', JSON.stringify(S));
  } catch {
    // ignore quota errors
  }
};

let preview = null;
let combos = [];
let activeComboIdx = -1;
let activeProg = 'BIT';
let activeTrack = null;

const baseChanged = S.base && S.base !== BASE_VER;
if (S.base !== BASE_VER) {
  loadBaseCatalog(S.cat, BASE, INFO);
  S.base = BASE_VER;
  save();
}

const info = (code) => {
  const c = S.cat[code];
  const i = INFO[code] || {};
  return { title: c?.title || i.title || '', chr: c?.chr || i.chr || 0 };
};

const paletteFor = (code) => {
  const idx = S.plan.findIndex((p) => p.code === code);
  return PAL[(idx < 0 ? 0 : idx) % PAL.length];
};

let toastTimer;
const toast = (msg) => {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
};

// Sidebar segmented tabs
function switchTab(name) {
  document.querySelectorAll('.seg-tab').forEach((btn) => {
    const on = btn.dataset.tab === name;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  document.querySelectorAll('.tab-panel').forEach((p) => {
    p.classList.toggle('active', p.id === `panel-${name}`);
  });
}
document.querySelectorAll('.seg-tab').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// Static labels
$('sessionSub').textContent = SESSION_LABEL;
$('loadedDesc').textContent = `Preloaded: ${SESSION_LABEL} schedule for all KICT courses (BICS, BIIT, CSCI & INFO), Usrah (CCUB), and study-plan university courses (updated ${UPDATED_LABEL}). Paste rows from StudentOnline to add free electives from other kulliyyahs.`;

// Semester dropdown & saved profile
$('pSem').innerHTML = Object.entries(PROGRAMMES.BCS.plans)
  .map(([k, v]) => `<option value="${esc(k)}">${esc(v.n)}</option>`)
  .join('');

try {
  const pf = JSON.parse(localStorage.getItem('iium-planner-prof') || 'null');
  if (pf) {
    if (pf.prog && PROGRAMMES[pf.prog]) activeProg = pf.prog;
    $('pSem').value = pf.sem || 'Y1S2';
    $('pRel').value = pf.rel || 'M';
    $('pNat').value = pf.nat || 'MY';
  } else {
    $('pSem').value = 'Y1S2';
  }
} catch {
  $('pSem').value = 'Y1S2';
}

const curProg = () => PROGRAMMES[activeProg] || PROGRAMMES.BIT;

function saveProfile() {
  try {
    localStorage.setItem(
      'iium-planner-prof',
      JSON.stringify({
        prog: activeProg,
        sem: $('pSem').value,
        rel: $('pRel').value,
        nat: $('pNat').value,
      })
    );
  } catch {}
}

function renderElectivesBrowser() {
  const prog = curProg();
  const trackNames = Object.keys(prog.tracks);
  if (!activeTrack || !prog.tracks[activeTrack]) activeTrack = trackNames[0];

  $('elProgLabel').textContent = prog.short;
  $('elTrackCount').textContent = `${trackNames.length} tracks`;

  $('trackPills').innerHTML = trackNames
    .map(
      (tr) =>
        `<button type="button" class="track-pill${tr === activeTrack ? ' active' : ''}" data-track="${esc(tr)}">${esc(TRACK_SHORT[tr] || tr)}</button>`
    )
    .join('');

  const inPlan = new Set(S.plan.map((p) => p.code));
  const courses = prog.tracks[activeTrack] || [];
  $('electivesBrowser').innerHTML = courses
    .map(([code, title]) => {
      const secCount = Object.keys(S.cat[code]?.secs || {}).length;
      const added = inPlan.has(code);
      return `<div class="el-item${secCount ? '' : ' dim'}">
        <div>
          <div class="el-top">
            <span class="el-code">${esc(code)}</span>
            <span class="el-secs">${secCount ? `${secCount} section${secCount > 1 ? 's' : ''} offered` : 'Not offered this sem'}</span>
          </div>
          <div class="el-title">${esc(title)}</div>
        </div>
        <button type="button" class="el-btn${added ? ' added' : ''}" data-add-el="${esc(code)}">${added ? 'Added' : '+ Add'}</button>
      </div>`;
    })
    .join('');
}

function syncProgUI() {
  const prog = curProg();
  const sem = prog.plans[$('pSem').value];
  $('progBadge').textContent = `KICT · ${prog.short}`;
  document.querySelectorAll('.prog-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.prog === activeProg);
  });
  $('pLoad').textContent = `Load ${prog.short} ${sem.n} courses`;
  const x = sem?.x;
  $('pNote').textContent = x
    ? `Also choose: ${x.join(', ')}. Pick electives below or search in My courses.`
    : '';
  renderElectivesBrowser();
}

// Render best combos cards
function renderCombos() {
  const plan = S.plan;
  if (!combos.length) {
    $('res').innerHTML = '';
    return;
  }
  const noFri = $('nofri').checked;
  $('res').innerHTML = combos
    .slice(0, 100)
    .map((o, i) => {
      const isAct = i === activeComboIdx;
      const desc =
        o.c
          .map((g, k) =>
            plan[k].keep
              ? ''
              : `${esc(plan[k].code)} s${esc(g.slice(0, 3).join('/'))}${g.length > 3 ? '…' : ''}`
          )
          .filter(Boolean)
          .join(', ') || 'Your locked picks already fit';
      return `<button type="button" class="combo-card${isAct ? ' active' : ''}" data-c="${i}">
        <div class="combo-top">
          <b>#${i + 1}${isAct ? ' · Active' : ''}</b>
          <span class="combo-days">${o.days} day${o.days > 1 ? 's' : ''}${noFri ? ' · No Fri' : ''}</span>
        </div>
        <div class="combo-desc">${desc}</div>
      </button>`;
    })
    .join('');
}

// Main render
function render() {
  const plan = S.plan;
  const cl = findClashes(S.cat, plan);
  const bad = new Set(cl.flatMap((c) => [`${c.a.code}|${c.a.sec}`, `${c.b.code}|${c.b.sec}`]));

  $('sC').textContent = plan.length;
  $('tabCount').textContent = plan.length;
  $('sH').textContent = plan.reduce((t, p) => t + (+info(p.code).chr || 0), 0);
  $('sX').textContent = cl.length;
  $('sXw').className = cl.length ? 'pill pill-bad' : 'pill pill-ok';

  // Week grid
  const blocks = [];
  for (const p of plan) {
    if (!p.sec) continue;
    for (const s of slotsOf(S.cat, p.code, p.sec)) {
      blocks.push({
        ...s,
        code: p.code,
        sec: p.sec,
        lk: p.keep,
        bad: bad.has(`${p.code}|${p.sec}`),
      });
    }
  }
  if (preview) {
    for (const s of slotsOf(S.cat, preview.code, preview.sec)) {
      blocks.push({ ...s, code: preview.code, sec: preview.sec, ghost: 1 });
    }
  }

  const used = new Set(blocks.map((b) => b.d));
  const nd = used.has(6) ? 7 : used.has(5) ? 6 : 5;
  let lo = 480;
  let hi = 1080;
  for (const b of blocks) {
    lo = Math.min(lo, Math.floor(b.s / 60) * 60);
    hi = Math.max(hi, Math.ceil(b.e / 60) * 60);
  }
  const PX = window.innerWidth < 600 ? 46 : 58;
  const H = ((hi - lo) / 60) * PX;

  let h =
    `<div class="week" style="--n:${nd};--h:${H}px;--hr:${PX}px"><div class="dh" style="border-left:0"></div>` +
    DN.slice(0, nd)
      .map((d, idx) => `<div class="dh${idx === 4 && !used.has(4) ? ' dim' : ''}">${d}</div>`)
      .join('');
  h += `<div class="times">`;
  for (let t = lo + 60; t < hi; t += 60) {
    h += `<span style="top:${((t - lo) / 60) * PX}px">${fmt(t).toUpperCase()}</span>`;
  }
  h += '</div>';

  for (let d = 0; d < nd; d++) {
    const bs = blocks.filter((b) => b.d === d).sort((a, b) => a.s - b.s);
    const lanes = [];
    for (const b of bs) {
      let l = lanes.findIndex((e) => e <= b.s);
      if (l < 0) {
        l = lanes.length;
        lanes.push(0);
      }
      lanes[l] = b.e;
      b.l = l;
    }
    h +=
      `<div class="col">` +
      bs
        .map((b) => {
          const grp = bs.filter((o) => o.s < b.e && b.s < o.e);
          const n = Math.max(...grp.map((o) => o.l)) + 1;
          const w = 100 / n;
          const p = paletteFor(b.code);
          const styleVars = b.ghost || b.bad ? '' : `--b-bg:${p.bg};--b-bd:${p.bd};--b-fg:${p.fg};`;
          const secLabel = b.bad
            ? `Sec ${esc(b.sec)} · CLASH`
            : `Sec ${esc(b.sec)}${b.lk ? ' · Locked' : ''}`;
          return `<div class="blk${b.bad ? ' clash' : ''}${b.ghost ? ' ghost' : ''}" style="${styleVars}top:${((b.s - lo) / 60) * PX + 2}px;height:${((b.e - b.s) / 60) * PX - 4}px;left:calc(${b.l * w}% + 4px);width:calc(${w}% - 8px)" title="${esc(b.code)} sec ${esc(b.sec)} ${fmt(b.s)}–${fmt(b.e)} ${esc(b.venue)}">
            <div class="blk-top"><b>${esc(b.code)}</b>${n === 1 ? `<span class="blk-sec">${secLabel}</span>` : ''}</div>
            ${n > 1 ? `<div class="blk-sec">${secLabel}</div>` : ''}
            <div class="blk-time">${fmt(b.s)}–${fmt(b.e)}</div>
            ${b.venue && n === 1 ? `<div class="blk-ven">${esc(b.venue)}</div>` : ''}
          </div>`;
        })
        .join('') +
      '</div>';
  }
  h += '</div>';

  if (!plan.length) {
    h = `<div class="empty"><h2>Your week is empty</h2><p class="muted">Open the <b>Study plan</b> tab on the right to load your BCS or BIT semester, or search for any course in <b>My courses</b>.</p></div>`;
  }
  $('grid').innerHTML = h;

  // Alerts
  const np = plan.filter((p) => !p.sec).map((p) => p.code);
  $('alerts').innerHTML =
    cl
      .map(
        (c, idx) =>
          `<div class="alert-row"><span>Clash detected: ${esc(c.a.code)} Sec ${esc(c.a.sec)} and ${esc(c.b.code)} Sec ${esc(c.b.sec)} overlap on ${DN[c.d]}, ${fmt(c.s)}–${fmt(c.e)}.</span>${
            idx === 0
              ? '<button type="button" class="alert-fix no-print" id="fixClashBtn">Fix with Fill the rest</button>'
              : ''
          }</div>`
      )
      .join('') +
    (np.length
      ? `<div class="alert-row warn-note"><span>No section picked yet for ${esc(np.join(', '))}.</span></div>`
      : '');

  const fixBtn = $('fixClashBtn');
  if (fixBtn) fixBtn.addEventListener('click', runSearch);

  // My courses list
  $('list').innerHTML = plan.length
    ? plan
        .map((p, k) => {
          const c = S.cat[p.code] || { secs: {} };
          const pal = paletteFor(p.code);
          const secs = Object.values(c.secs).sort((a, b) => +a.sec - +b.sec);
          const inf = info(p.code);
          return `<div class="course" style="--c:${pal.dot}">
            <div class="ch">
              <div class="ch-left">
                <span class="c-dot" aria-hidden="true"></span>
                <span class="c-code">${esc(p.code)}</span>
                ${inf.chr ? `<span class="c-chr">${esc(inf.chr)} ch</span>` : ''}
              </div>
              <div class="ch-right">
                ${p.keep ? '<span class="pill pill-gold">Locked</span>' : ''}
                <button type="button" class="rm-btn" data-rm="${k}" aria-label="Remove ${esc(p.code)}">Remove</button>
              </div>
            </div>
            <div class="c-title">${esc(inf.title)}</div>
            <div class="secs">${
              secs.length
                ? secs
                    .map((s) => {
                      const sl = s.slots;
                      const on = p.sec === s.sec;
                      const hit =
                        !on &&
                        plan.some(
                          (o) =>
                            o !== p &&
                            o.sec &&
                            slotsOf(S.cat, o.code, o.sec).some((a) =>
                              sl.some((b) => overlaps(a, b))
                            )
                        );
                      const tip =
                        sl.map((x) => `${DN[x.d]} ${fmt(x.s)}–${fmt(x.e)}`).join(', ') ||
                        'No time listed';
                      return `<button type="button" class="sec${on ? ' on' : ''}${(on && bad.has(`${p.code}|${s.sec}`)) || hit ? ' bad' : ''}" data-k="${k}" data-s="${esc(s.sec)}" title="${esc(tip + (s.lect ? ' · ' + s.lect : ''))}">${esc(s.sec)}</button>`;
                    })
                    .join('')
                : '<span class="muted">No sections loaded. Use the Add / Paste tab to import them.</span>'
            }</div>
            ${
              p.sec
                ? `<div class="c-meta">
                    <div>${esc(
                      slotsOf(S.cat, p.code, p.sec)
                        .map(
                          (x) =>
                            `${DN[x.d]} ${fmt(x.s)}–${fmt(x.e)}${x.venue ? ' · ' + x.venue : ''}`
                        )
                        .join(' · ') || 'No time listed'
                    )}</div>
                    ${c.secs[p.sec]?.lect ? `<div class="c-lect">${esc(c.secs[p.sec].lect)}</div>` : ''}
                  </div>
                  <label class="lock"><input type="checkbox" data-keep="${k}" ${p.keep ? 'checked' : ''}> ${
                    p.keep ? "Locked (Fill the rest won't change it)" : 'Auto-filled · tick to lock'
                  }</label>`
                : ''
            }
          </div>`;
        })
        .join('')
    : '<p class="muted">No courses added yet.</p>';

  const allCodes = new Set([...Object.keys(S.cat), ...Object.keys(INFO)]);
  $('cat').innerHTML = [...allCodes]
    .sort()
    .map((k) => `<option value="${esc(k)}">${esc(info(k).title)}</option>`)
    .join('');

  const nC = Object.keys(S.cat).length;
  const nS = Object.values(S.cat).reduce((t, c) => t + Object.keys(c.secs).length, 0);
  $('catInfo').textContent = nC ? `${nC} courses loaded, ${nS} sections.` : 'Nothing loaded yet.';
  renderElectivesBrowser();
}

// Auto-fill search
function runSearch() {
  const plan = S.plan;
  if (!plan.length) {
    $('combo').textContent = 'Add some courses first.';
    combos = [];
    activeComboIdx = -1;
    renderCombos();
    return;
  }
  const noFri = $('nofri').checked;
  const no500 = $('no500').checked;
  const early = +$('early').value;

  const { best, capped, emptyCourses } = solveTimetables(S.cat, plan, { noFri, no500, early });
  combos = best;
  activeComboIdx = -1;

  if (!combos.length) {
    const lockedClashes = findClashes(
      S.cat,
      plan.filter((p) => p.keep && p.sec)
    );
    let tip = lockedClashes.length
      ? 'Some locked picks clash with each other — unlock one first.'
      : 'Try unlocking a pick or relaxing a filter.';

    if (early && !emptyCourses.length) {
      const candidates = [...$('early').options]
        .map((o) => +o.value)
        .filter((v) => v < early)
        .sort((a, b) => b - a);
      for (const cand of candidates) {
        if (solveTimetables(S.cat, plan, { noFri, no500, early: cand }).best.length) {
          tip = cand
            ? `Latest start that works is ${fmt(cand)}.`
            : 'Only works when allowing classes at any time.';
          break;
        }
      }
    }

    $('combo').textContent = emptyCourses.length
      ? `No usable sections for ${emptyCourses.join(', ')}.`
      : `No clash-free timetable found. ${tip}`;
    renderCombos();
    return;
  }

  // Apply top result immediately for instant visual feedback
  activeComboIdx = 0;
  combos[0].c.forEach((g, k) => {
    if (!S.plan[k].keep) S.plan[k].sec = g[0];
  });
  save();
  render();

  $('combo').textContent = `Best clash-free timetables (${combos.length} found${capped ? ', capped' : ''})`;
  renderCombos();
  toast('Applied #1 clash-free timetable');
}

// Course add helper
function addCourse(v) {
  const code = String(v).toUpperCase().match(CODE);
  if (!code) return toast('Type a course code like BIIT 1302');
  const k = code[1] + ' ' + code[2];
  if (S.plan.some((p) => p.code === k)) return toast(`${k} is already in your list`);
  const secs = Object.keys(S.cat[k]?.secs || {});
  S.plan.push({ code: k, sec: secs.length === 1 ? secs[0] : null, keep: false });
  $('q').value = '';
  save();
  render();
  toast(`${k} added`);
}

// Event bindings
$('q').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    addCourse(e.target.value);
  }
});
$('q').addEventListener('change', (e) => {
  const up = e.target.value.toUpperCase();
  if (S.cat[up] || INFO[up]) addCourse(up);
});

document.querySelectorAll('.prog-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeProg = btn.dataset.prog;
    activeTrack = null;
    saveProfile();
    syncProgUI();
  });
});

$('trackPills').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-track]');
  if (!btn) return;
  activeTrack = btn.dataset.track;
  renderElectivesBrowser();
});

$('electivesBrowser').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-add-el]');
  if (!btn) return;
  const code = btn.dataset.addEl;
  const idx = S.plan.findIndex((p) => p.code === code);
  if (idx >= 0) {
    S.plan.splice(idx, 1);
    save();
    render();
    toast(`${code} removed`);
  } else {
    addCourse(code);
  }
});

$('list').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.rm) {
    S.plan.splice(+b.dataset.rm, 1);
  } else if (b.dataset.k) {
    const p = S.plan[+b.dataset.k];
    p.sec = p.sec === b.dataset.s ? null : b.dataset.s;
    p.keep = !!p.sec;
    preview = null;
    activeComboIdx = -1;
    renderCombos();
  }
  save();
  render();
});

$('list').addEventListener('change', (e) => {
  if (e.target.dataset.keep) {
    S.plan[+e.target.dataset.keep].keep = e.target.checked;
    save();
    render();
  }
});

$('list').addEventListener('mouseover', (e) => {
  const b = e.target.closest('.sec');
  if (!b) return;
  const p = S.plan[+b.dataset.k];
  if (p.sec === b.dataset.s || (preview && preview.code === p.code && preview.sec === b.dataset.s)) {
    return;
  }
  preview = { code: p.code, sec: b.dataset.s };
  render();
});
$('list').addEventListener('mouseleave', () => {
  if (preview) {
    preview = null;
    render();
  }
});

// Solver filter persistence
try {
  const fl = JSON.parse(localStorage.getItem('iium-planner-filters') || 'null');
  if (fl) {
    $('early').value = fl.early;
    $('nofri').checked = fl.nofri;
    $('no500').checked = fl.no500;
  }
} catch {}

['early', 'nofri', 'no500'].forEach((id) =>
  $(id).addEventListener('change', () => {
    try {
      localStorage.setItem(
        'iium-planner-filters',
        JSON.stringify({
          early: $('early').value,
          nofri: $('nofri').checked,
          no500: $('no500').checked,
        })
      );
    } catch {}
  })
);

$('find').addEventListener('click', runSearch);
$('clrAuto').addEventListener('click', () => {
  S.plan.forEach((p) => {
    if (!p.keep) p.sec = null;
  });
  activeComboIdx = -1;
  renderCombos();
  save();
  render();
  toast("Cleared sections you didn't lock");
});

$('res').addEventListener('click', (e) => {
  const b = e.target.closest('[data-c]');
  if (!b) return;
  activeComboIdx = +b.dataset.c;
  const c = combos[activeComboIdx];
  c.c.forEach((g, k) => {
    if (!S.plan[k].keep) S.plan[k].sec = g[0];
  });
  save();
  render();
  renderCombos();
  toast(`Timetable #${activeComboIdx + 1} applied`);
});

$('parse').addEventListener('click', () => {
  const n = parseScheduleText(S.cat, $('paste').value);
  save();
  render();
  toast(n ? `Read ${n} class time${n > 1 ? 's' : ''}` : 'Could not find any classes in that text');
  if (n) $('paste').value = '';
});

$('clearCat').addEventListener('click', () => {
  if ($('clearCat').dataset.sure) {
    S.cat = {};
    save();
    render();
    delete $('clearCat').dataset.sure;
    $('clearCat').textContent = 'Clear loaded data';
  } else {
    $('clearCat').dataset.sure = 1;
    $('clearCat').textContent = 'Tap again to clear';
  }
});

$('mDays').innerHTML = DN.slice(0, 6)
  .map((d, i) => `<label><input type="checkbox" value="${i}">${d}</label>`)
  .join('');

$('mf').addEventListener('submit', (e) => {
  e.preventDefault();
  const cm = $('mCode').value.toUpperCase().match(CODE);
  if (!cm) return toast('Course code looks wrong');
  const code = cm[1] + ' ' + cm[2];
  const d = [...$('mDays').querySelectorAll('input:checked')].map((x) => +x.value);
  const tm = (v) => {
    const [a, b] = v.split(':');
    return +a * 60 + +b;
  };
  const s = tm($('mS').value);
  const en = tm($('mE').value);
  if (!d.length || en <= s) return toast('Pick at least one day and a valid time');
  addSlot(
    S.cat,
    code,
    $('mTitle').value.trim(),
    +$('mChr').value || 0,
    String($('mSec').value.trim()),
    { d, s, e: en },
    $('mVen').value.trim(),
    ''
  );
  if (!S.plan.some((p) => p.code === code)) {
    S.plan.push({ code, sec: String($('mSec').value.trim()), keep: false });
  }
  save();
  render();
  switchTab('courses');
  toast(`${code} section ${$('mSec').value} added`);
});

$('copy').addEventListener('click', async () => {
  const t = S.plan
    .map((p) => `${p.code}\tSection ${p.sec || '?'}\t${info(p.code).title}`)
    .join('\n');
  try {
    await navigator.clipboard.writeText(t);
    toast(`Copied ${S.plan.length} courses`);
  } catch {
    toast('Copy was blocked by the browser');
  }
});

$('printBtn').addEventListener('click', () => window.print());

['pSem', 'pRel', 'pNat'].forEach((id) =>
  $(id).addEventListener('change', () => {
    saveProfile();
    syncProgUI();
  })
);

$('pLoad').addEventListener('click', () => {
  const prog = curProg();
  const rel = $('pRel').value;
  const nat = $('pNat').value;
  const sem = prog.plans[$('pSem').value];
  const cs = sem.c.filter((c) => (!c.rel || c.rel === rel) && (!c.nat || c.nat.includes(nat)));
  const OLD = ['LEED 1301', 'LQAD 2132', 'MOUG 3132'];
  const keepOld = S.plan.filter(
    (p) =>
      !OLD.includes(p.code) &&
      !(p.code === 'LQAD 2232' && rel === 'M') &&
      !ALL_PLAN_CODES.has(p.code)
  );
  S.plan = [
    ...cs.map((c) => {
      const old = S.plan.find((p) => p.code === c.code);
      const secs = Object.keys(S.cat[c.code]?.secs || {});
      return old || { code: c.code, sec: secs.length === 1 ? secs[0] : null, keep: false };
    }),
    ...keepOld,
  ];
  combos = [];
  activeComboIdx = -1;
  renderCombos();
  save();
  render();
  switchTab('courses');
  toast(`${cs.length} courses from ${prog.short} ${sem.n}`);
});

syncProgUI();
if (!S.plan.length || baseChanged) $('pLoad').click();

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(render, 150);
});

render();
