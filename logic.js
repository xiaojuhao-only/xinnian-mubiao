/* 纯逻辑：日期、排期、动量、进度、数据校验。不碰 DOM，可在 node 里直接测试。 */
(function (root) {
  'use strict';
  const L = {};

  // ---------- 日期（一律用本地日期字符串 YYYY-MM-DD） ----------
  const p2 = n => String(n).padStart(2, '0');
  L.now = () => new Date();
  L.ds = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  L.pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  L.today = () => L.ds(L.now());
  L.add = (s, n) => { const d = L.pd(s); d.setDate(d.getDate() + n); return L.ds(d); };
  L.diff = (a, b) => Math.round((L.pd(b) - L.pd(a)) / 864e5);
  L.dow = s => L.pd(s).getDay();
  L.weekStart = s => L.add(s, -((L.dow(s) + 6) % 7)); // 周一为一周开始
  L.year = s => Number(s.slice(0, 4));
  L.monthDays = (y, m) => new Date(y, m, 0).getDate(); // m: 1-12
  L.min = (a, b) => (a < b ? a : b);
  L.max = (a, b) => (a > b ? a : b);
  L.isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && L.ds(L.pd(s)) === s;
  const WD = ['日', '一', '二', '三', '四', '五', '六'];
  L.WD = WD;
  L.fmt = (s, today) => {
    if (today) {
      const n = L.diff(today, s);
      if (n === 0) return '今天';
      if (n === 1) return '明天';
      if (n === -1) return '昨天';
    }
    const [y, m, d] = s.split('-').map(Number);
    return (today && y !== L.year(today) ? `${y} 年 ` : '') + `${m} 月 ${d} 日`;
  };
  L.num = v => Number(Math.round(v * 100) / 100).toLocaleString('zh-CN', { maximumFractionDigits: 2 });

  // ---------- 排期 ----------
  const isRepeat = g => g.type === 'habit' || g.type === 'routine';
  L.isRepeat = isRepeat;
  L.inRange = (g, d) => d >= g.start && d <= g.end;
  L.weekCount = (g, d) => {
    const w = L.weekStart(d); let c = 0;
    for (let i = 0; i < 7; i++) if (g.done[L.add(w, i)]) c++;
    return c;
  };
  // 某天是否应该做（「每周 N 次」没有固定日子，另算）
  L.fixedDue = (g, d) => {
    if (!L.inRange(g, d)) return false;
    const s = g.sched;
    if (s.type === 'daily') return true;
    if (s.type === 'days') return s.days.includes(L.dow(d));
    if (s.type === 'interval') return L.diff(g.start, d) % s.every === 0;
    return false;
  };
  // 今日页要不要列出来
  L.dueToday = (g, d) => {
    if (!isRepeat(g) || g.status !== 'active' || !L.inRange(g, d)) return false;
    if (g.done[d]) return true;
    if (g.sched.type === 'weekly') return L.weekCount(g, d) < g.sched.times;
    return L.fixedDue(g, d);
  };
  L.schedText = s => {
    if (s.type === 'daily') return '每天';
    if (s.type === 'weekly') return `每周 ${s.times} 次`;
    if (s.type === 'interval') return `每 ${s.every} 天一次`;
    const k = [...s.days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
    if (k.length === 7) return '每天';
    if (k.join() === '1,2,3,4,5') return '工作日';
    if (k.join() === '6,0') return '周末';
    return '每周' + k.map(i => WD[i]).join('、');
  };

  // 逐周统计：need = 这一周应做次数（首尾不满一周按可用天数封顶）
  function weeks(g, today) {
    const last = L.min(today, g.end), out = [];
    if (last < g.start) return out;
    for (let w = L.weekStart(g.start); w <= last; w = L.add(w, 7)) {
      let c = 0, avail = 0;
      for (let i = 0; i < 7; i++) {
        const d = L.add(w, i);
        if (d < g.start || d > g.end) continue;
        avail++;
        if (d <= today && g.done[d]) c++;
      }
      out.push({ w, c, need: Math.min(g.sched.times, avail), over: L.min(L.add(w, 6), g.end) < today });
    }
    return out;
  }

  // 动量：做一天 +1，漏一天只 -1，不低于 0；今天还没做不算漏
  L.momentum = (g, today) => {
    let m = 0;
    if (g.sched.type === 'weekly') {
      for (const k of weeks(g, today)) {
        m += k.c;
        if (k.over && k.c < k.need) m = Math.max(0, m - (k.need - k.c));
      }
      return m;
    }
    const last = L.min(today, g.end);
    for (let d = g.start; d <= last; d = L.add(d, 1)) {
      if (g.done[d]) m++;
      else if (d < today && L.fixedDue(g, d)) m = Math.max(0, m - 1);
    }
    return m;
  };
  // 连续：每周 N 次的习惯按「周」计，其余按「次」计
  L.streak = (g, today) => {
    let n = 0;
    if (g.sched.type === 'weekly') {
      for (const k of weeks(g, today).reverse()) {
        if (k.c >= k.need) n++;
        else if (k.over) break;
      }
      return n;
    }
    for (let d = L.min(today, g.end); d >= g.start; d = L.add(d, -1)) {
      if (g.done[d]) n++;
      else if (d < today && L.fixedDue(g, d)) break;
    }
    return n;
  };
  // 坚持率：已到期的次数里做到了多少；还没有到期的返回 null
  L.consistency = (g, today) => {
    let a = 0, b = 0;
    if (g.sched.type === 'weekly') {
      for (const k of weeks(g, today)) {
        const hit = Math.min(k.c, k.need);
        a += hit; b += k.over ? k.need : hit;
      }
    } else {
      const last = L.min(today, g.end);
      for (let d = g.start; d <= last; d = L.add(d, 1)) {
        if (!L.fixedDue(g, d)) continue;
        if (g.done[d]) { a++; b++; } else if (d < today) b++;
      }
    }
    return b ? a / b : null;
  };
  L.doneCount = g => Object.keys(g.done).length;

  // ---------- 目标值 ----------
  L.series = g => {
    const by = {};
    for (const e of g.entries) by[e.date] = by[e.date] ? by[e.date].concat(e) : [e];
    let cur = g.from; const out = [];
    for (const d of Object.keys(by).sort()) {
      for (const e of by[d]) cur = g.mode === 'sum' ? cur + e.value : e.value;
      out.push({ date: d, value: Math.round(cur * 1e6) / 1e6 });
    }
    return out;
  };
  L.value = g => { const s = L.series(g); return s.length ? s[s.length - 1].value : g.from; };
  const clamp = v => Math.max(0, Math.min(1, v));
  L.targetPct = g => clamp((L.value(g) - g.from) / (g.to - g.from));
  L.pace = (g, today) => {
    const pct = L.targetPct(g);
    if (pct >= 1) return { k: 'done', text: '已经达到目标值了' };
    if (today < g.start) return { k: 'wait', text: `${L.fmt(g.start, today)}开始` };
    const left = L.diff(today, g.end) + 1, remain = Math.abs(g.to - L.value(g));
    if (left <= 0) return { k: 'late', text: `已过截止日，还差 ${L.num(remain)} ${g.unit}` };
    const t = clamp((L.diff(g.start, today) + 1) / (L.diff(g.start, g.end) + 1));
    const need = left >= 7 ? (remain / left * 7 >= 1 ? `接下来每周 ${L.num(remain / left * 7)} ${g.unit}就能按期到` : `接下来每 ${Math.floor(left / remain)} 天 1 ${g.unit}就能按期到`) : `还剩 ${left} 天，还差 ${L.num(remain)} ${g.unit}`;
    if (pct >= t + 0.03) return { k: 'ahead', text: `比计划快。${need}` };
    if (pct >= t - 0.03) return { k: 'on', text: `跟得上计划。${need}` };
    return { k: 'behind', text: `比计划慢一些。${need}` };
  };

  // ---------- 通用进度 ----------
  L.progress = (g, today) => {
    if (g.status === 'done') return 1;
    if (g.type === 'target') return L.targetPct(g);
    if (g.type === 'steps') return g.steps.length ? g.steps.filter(s => s.done).length / g.steps.length : 0;
    return L.consistency(g, today) || 0;
  };
  // 植物长势 0~4
  L.stage = (g, today) => {
    if (g.status === 'done') return 4;
    const v = isRepeat(g) ? Math.min(1, L.momentum(g, today) / 60) : L.progress(g, today);
    return v <= 0 ? 0 : v < 0.25 ? 1 : v < 0.6 ? 2 : v < 1 ? 3 : 4;
  };

  // ---------- 需要补一下的 ----------
  L.catchup = (goals, today) => {
    const out = [];
    for (const g of goals) {
      if (g.status !== 'active' || g.start > today) continue;
      if (g.type === 'steps') {
        for (const s of g.steps) if (!s.done && s.due && s.due < today) out.push({ kind: 'step', g, s });
      } else if (isRepeat(g)) {
        const dates = [];
        for (let i = 7; i >= 1; i--) {
          const d = L.add(today, -i);
          if (g.passed && d <= g.passed) continue;
          if (L.fixedDue(g, d) && !g.done[d]) dates.push(d);
        }
        if (dates.length) out.push({ kind: 'habit', g, dates });
      } else if (g.type === 'target' && L.targetPct(g) < 1) {
        const s = L.series(g);
        let last = s.length ? L.max(s[s.length - 1].date, g.start) : g.start;
        if (g.passed) last = L.max(last, g.passed);
        const n = L.diff(last, today);
        if (n >= 7) out.push({ kind: 'target', g, n });
      }
    }
    return out;
  };

  // ---------- 复盘问题 ----------
  L.question = (g, today) => {
    if (g.status === 'done') return '做到了。回头看，最关键的一步是什么？';
    if (g.start > today) return '开始之前，最可能卡住你的是什么？';
    if (g.type === 'target') {
      const k = L.pace(g, today).k;
      if (k === 'done') return '达到目标值了，下一步想做什么？';
      return k === 'behind' || k === 'late' ? '进度慢了一些，是目标太大，还是时间不够？' : '目前进度不错，是什么在起作用？';
    }
    if (g.type === 'steps') {
      const late = g.steps.some(s => !s.done && s.due && s.due < today);
      if (late) return '有步骤过期了，能不能再拆小一点？';
      const nx = g.steps.find(s => !s.done);
      return nx ? `下一步是「${nx.title}」，什么时候动手？` : '步骤都做完了，结果和预想的一样吗？';
    }
    const c = L.consistency(g, today);
    if (c == null) return '第一次准备放在一天里的什么时候？';
    if (c >= 0.8) return '坚持得很稳，是什么让它变容易了？';
    if (c >= 0.5) return '没做到的那几天，有什么共同点？';
    return '要不要把它变小一点，小到不可能做不到？';
  };
  L.reviewWeek = today => {
    const w = L.weekStart(today), d = L.dow(today);
    return d === 6 || d === 0 ? w : L.add(w, -7);
  };

  // ---------- 数据校验（读取本地数据和导入备份都走这里） ----------
  L.uid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const ID = /^[\w-]{1,40}$/;
  const str = (v, n, def) => (typeof v === 'string' ? v.slice(0, n) : def || '');
  const fin = (v, def) => (typeof v === 'number' && Number.isFinite(v) ? v : def);
  const int = (v, lo, hi, def) => Math.max(lo, Math.min(hi, Math.round(fin(v, def))));
  const id = v => (typeof v === 'string' && ID.test(v) ? v : L.uid());
  const arr = v => (Array.isArray(v) ? v : []);
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const date = (v, def) => (L.isDate(v) ? v : def);

  L.normSched = s => {
    s = obj(s);
    const days = [...new Set(arr(s.days).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))];
    let type = ['daily', 'days', 'weekly', 'interval'].includes(s.type) ? s.type : 'daily';
    if (type === 'days' && !days.length) type = 'daily';
    return { type, days: days.length ? days : [1, 2, 3, 4, 5], times: int(s.times, 1, 7, 3), every: int(s.every, 2, 90, 2) };
  };
  L.normGoal = g => {
    g = obj(g);
    if (!['habit', 'routine', 'target', 'steps'].includes(g.type)) return null;
    const name = str(g.name, 60).trim();
    if (!name) return null;
    const today = L.today();
    const start = date(g.start, today);
    let end = date(g.end, `${L.year(start)}-12-31`);
    if (end < start) end = start;
    const o = {
      id: id(g.id), type: g.type, name, cat: id(g.cat || 'none'), why: str(g.why, 300),
      year: int(g.year, 2000, 2200, L.year(start)), start, end,
      status: ['active', 'done', 'archived'].includes(g.status) ? g.status : 'active',
      created: fin(g.created, Date.now()), doneAt: date(g.doneAt, null), passed: date(g.passed, null)
    };
    if (isRepeat(o)) {
      o.sched = L.normSched(g.sched);
      o.done = {};
      for (const k of Object.keys(obj(g.done))) if (L.isDate(k) && g.done[k]) o.done[k] = 1;
    }
    if (o.type === 'routine') {
      o.time = /^\d{2}:\d{2}$/.test(g.time) ? g.time : '';
      o.items = arr(g.items).slice(0, 30).map(i => ({
        id: id(obj(i).id), name: str(obj(i).name, 40).trim(), mins: int(obj(i).mins, 1, 180, 5),
        link: typeof obj(i).link === 'string' && ID.test(i.link) ? i.link : ''
      })).filter(i => i.name);
      if (!o.items.length) return null;
      o.runs = {};
      for (const k of Object.keys(obj(g.runs))) if (L.isDate(k)) {
        o.runs[k] = arr(g.runs[k]).slice(0, 40).map(r => ({ id: id(obj(r).id), secs: int(obj(r).secs, 0, 86400, 0), skip: !!obj(r).skip }));
      }
    }
    if (o.type === 'target') {
      o.mode = g.mode === 'latest' ? 'latest' : 'sum';
      o.unit = str(g.unit, 8).trim();
      o.from = fin(g.from, 0); o.to = fin(g.to, NaN);
      if (!Number.isFinite(o.to) || o.to === o.from) return null;
      o.entries = arr(g.entries).filter(e => L.isDate(obj(e).date) && Number.isFinite(obj(e).value)).map(e => ({ id: id(e.id), date: e.date, value: e.value }));
    }
    if (o.type === 'steps') {
      o.steps = arr(g.steps).slice(0, 100).map(s => ({
        id: id(obj(s).id), title: str(obj(s).title, 60).trim(), due: date(obj(s).due, ''), done: !!obj(s).done, doneAt: date(obj(s).doneAt, null)
      })).filter(s => s.title);
    }
    return o;
  };
  L.empty = () => ({ v: 1, goals: [], cats: [], three: {}, journal: [], run: null, settings: { counter: 'momentum', group: 'none', sort: 'created', intro: false } });
  // icons / colors 由界面层传入，自定义类别只能用白名单里的值
  L.normalize = (raw, icons, colors) => {
    raw = obj(raw);
    const s = L.empty();
    s.goals = arr(raw.goals).map(L.normGoal).filter(Boolean);
    s.cats = arr(raw.cats).map(c => {
      c = obj(c);
      const name = str(c.name, 8).trim();
      return name ? { id: id(c.id), name, icon: icons.includes(c.icon) ? c.icon : icons[0], color: colors.includes(c.color) ? c.color : colors[0] } : null;
    }).filter(Boolean);
    for (const k of Object.keys(obj(raw.three))) if (L.isDate(k)) {
      const list = arr(raw.three[k]).slice(0, 20).map(t => ({ id: id(obj(t).id), text: str(obj(t).text, 60).trim(), goalId: typeof obj(t).goalId === 'string' && ID.test(t.goalId) ? t.goalId : '', done: !!obj(t).done })).filter(t => t.text);
      if (list.length) s.three[k] = list;
    }
    s.journal = arr(raw.journal).map(j => {
      j = obj(j);
      const text = str(j.text, 5000).trim(), mood = int(j.mood, 0, 5, 0);
      if (!L.isDate(j.date) || (!text && !mood)) return null;
      return { id: id(j.id), date: j.date, text, mood, goalId: typeof j.goalId === 'string' && ID.test(j.goalId) ? j.goalId : '', kind: ['goal', 'day', 'week'].includes(j.kind) ? j.kind : 'day', q: str(j.q, 120), week: date(j.week, ''), ts: fin(j.ts, 0) };
    }).filter(Boolean);
    const t = obj(raw.settings);
    s.settings.counter = t.counter === 'streak' ? 'streak' : 'momentum';
    if (['none', 'cat', 'type', 'month'].includes(t.group)) s.settings.group = t.group;
    if (['created', 'progress', 'end'].includes(t.sort)) s.settings.sort = t.sort;
    s.settings.intro = !!t.intro;
    const r = obj(raw.run), g = s.goals.find(x => x.id === r.goalId && x.type === 'routine');
    if (g && L.isDate(r.date) && Number.isInteger(r.idx) && r.idx >= 0 && r.idx < g.items.length) {
      s.run = { goalId: g.id, date: r.date, idx: r.idx, at: fin(r.at, 0), acc: fin(r.acc, 0), log: arr(r.log).map(x => ({ id: id(obj(x).id), secs: int(obj(x).secs, 0, 86400, 0), skip: !!obj(x).skip })) };
    }
    return s;
  };

  root.L = L;
  if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
