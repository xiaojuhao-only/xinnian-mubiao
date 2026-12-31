/* 界面层：状态、页面、交互 */
(function () {
  'use strict';
  const KEY = 'xinnianmubiao.v1';
  const $app = document.getElementById('app');
  const h = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const I = A.icon;
  const clone = o => JSON.parse(JSON.stringify(o));

  // ================= 数据 =================
  const norm = raw => L.normalize(raw, A.catIcons, D.colors);
  let S, loadFailed = false;
  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); return norm(raw ? JSON.parse(raw) : {}); }
    catch (e) {
      // 数据读不出来时先留一份原样备份，避免被新数据覆盖
      if (raw) { try { localStorage.setItem(KEY + '.broken', raw); } catch (_) { /* 空间不足时只能放弃备份 */ } }
      loadFailed = true; return L.empty();
    }
  }
  S = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
    catch (e) { toast('没能保存：浏览器存储不可用或已满，请先导出备份'); return false; }
  }
  const commit = () => { save(); render(); };
  const cats = () => D.cats.slice(0, -1).concat(S.cats, D.cats.slice(-1));
  const cat = id => cats().find(c => c.id === id) || D.cats[D.cats.length - 1];
  const goal = id => S.goals.find(g => g.id === id);
  const live = () => S.goals.filter(g => g.status === 'active');

  function defaultYear() {
    const t = L.today(), y = L.year(t);
    return t.slice(5, 7) === '12' && !S.goals.some(g => g.year === y && g.status !== 'archived') ? y + 1 : y;
  }
  let year = defaultYear();
  const yearGoals = y => S.goals.filter(g => g.year === y && g.status !== 'archived');

  // 某天的行动次数（月度一览用）
  function activity(d) {
    let n = 0;
    for (const g of S.goals) {
      if (g.done && g.done[d]) n++;
      if (g.entries) n += g.entries.filter(e => e.date === d).length;
      if (g.steps) n += g.steps.filter(s => s.doneAt === d).length;
    }
    return n + (S.three[d] || []).filter(t => t.done).length;
  }

  // ================= 页面栈与渲染 =================
  const base = { k: 'home', t: 'base' };
  let stack = [], armed = false;
  const top = () => stack[stack.length - 1] || base;
  const arm = () => { if (!armed) { try { history.pushState({ x: 1 }, ''); armed = true; } catch (e) { /* 本地文件打开时可能不允许 */ } } };
  function open(k, data, t) { stack.push(Object.assign({ k, t: t || 'page' }, data)); arm(); render(); return top(); }
  const sheet = (k, data) => open(k, data, 'sheet');
  function close(n) { stack.splice(-(n || 1)); render(); }
  function goBack() { // 系统返回键与页面返回按钮共用
    const v = top();
    if (v === base) return;
    if (v.k === 'wizard' || v.k === 'edit') return ACT.wizBack();
    close();
  }
  addEventListener('popstate', () => { armed = false; if (stack.length) { goBack(); if (stack.length) arm(); } });

  function render() {
    const views = [base, ...stack];
    const keep = new Set();
    views.forEach((v, i) => {
      let fresh = false;
      if (!v.el) {
        fresh = true;
        v.el = document.createElement('section');
        v.el.className = `layer ${v.t} v-${v.k}`;
        $app.appendChild(v.el);
      }
      keep.add(v.el);
      const html = V[v.k](v);
      if (html !== v.html) {
        const sc = v.el.querySelector('.scroll'), y = sc ? sc.scrollTop : 0;
        const ae = document.activeElement, fid = ae && v.el.contains(ae) ? ae.id : '';
        v.el.innerHTML = html; v.html = html;
        const ns = v.el.querySelector('.scroll');
        if (ns) ns.scrollTop = v.top0 ? 0 : y;
        v.top0 = false;
        if (fid) { const e = document.getElementById(fid); if (e) e.focus({ preventScroll: true }); }
      }
      v.el.inert = i !== views.length - 1;
      if (fresh && v.t !== 'base') { v.el.classList.add('in'); setTimeout(() => v.el && v.el.classList.remove('in'), 320); }
    });
    [...$app.children].forEach(el => {
      if (keep.has(el) || el.classList.contains('out')) return;
      el.inert = true; el.classList.add('out'); setTimeout(() => el.remove(), 230);
    });
  }

  let toastTimer;
  function toast(text, mood) {
    let el = document.getElementById('toast');
    el.innerHTML = `${mood ? A.acorn(mood) : ''}<span>${h(text)}</span>`;
    el.className = 'show'; clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = ''; }, 2600);
  }
  const confirmSheet = o => sheet('confirm', o);

  // ================= 通用小组件 =================
  const xBtn = (act, icon, label) => `<button class="round" data-act="${act}" aria-label="${label}">${I(icon)}</button>`;
  const seg = (act, list, cur) => `<div class="seg">${list.map(([v, t]) => `<button data-act="${act}" data-v="${v}" class="${v === cur ? 'on' : ''}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
  const ring = (c, pct, inner) => `<span class="ring" style="--c:${c.color};--p:${(pct * 100).toFixed(1)}"><span>${inner || I(c.icon)}</span></span>`;
  const stepper = (act, val, text, extra) => `<span class="stepper"><button data-act="${act}" data-n="-1" ${extra || ''} aria-label="减少">${I('minus')}</button><b>${text || val}</b><button data-act="${act}" data-n="1" ${extra || ''} aria-label="增加">${I('plus')}</button></span>`;
  const mouth = ['', 'M8 17c2-3 6-3 8 0', 'M8 16.500c2-1.500 6-1.500 8 0', 'M8 16h8', 'M8 15c2 2 6 2 8 0', 'M7.500 14c1.500 4.500 7.500 4.500 9 0'];
  const moodName = ['', '很糟', '不太好', '一般', '不错', '很好'];
  const moodColor = ['', '#d2604f', '#d98a2b', '#b79a2e', '#5fa85f', '#35a893'];
  const moodSvg = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="${moodColor[n]}"/><circle cx="8.500" cy="9.500" r="1.500" fill="#15161a"/><circle cx="15.500" cy="9.500" r="1.500" fill="#15161a"/><path d="${mouth[n]}" fill="none" stroke="#15161a" stroke-width="1.900" stroke-linecap="round"/></svg>`;
  const moods = (cur, act) => `<div class="moods">${[1, 2, 3, 4, 5].map(n => `<button data-act="${act}" data-n="${n}" class="${cur === n ? 'on' : ''}" aria-pressed="${cur === n}">${moodSvg(n)}<i>${moodName[n]}</i></button>`).join('')}</div>`;
  const night = '<div class="bg">' + A.stars(70, 11, 430, 700) + A.hills() + '</div>';
  const dayNight = '<div class="bg low">' + A.stars(40, 5, 430, 180) + A.hills() + A.stars(60, 23, 430, 700, ['#55629a', '#55629a', '#8b7a3f']) + '</div>';
  const counterText = g => {
    const t = L.today();
    if (S.settings.counter === 'streak') return `连续 ${L.streak(g, t)} ${g.sched.type === 'weekly' ? '周' : '次'}`;
    return `动量 ${L.momentum(g, t)}`;
  };
  const wday = d => '周' + L.WD[L.dow(d)];

  function subline(g) {
    const t = L.today();
    if (g.status === 'done') return `已完成${g.doneAt ? ' · ' + L.fmt(g.doneAt, t) : ''}`;
    if (g.type === 'target') return `${g.start > t ? L.fmt(g.start, t) + '开始 · ' : ''}${L.num(L.value(g))} / ${L.num(g.to)} ${h(g.unit)}`;
    if (g.type === 'steps') {
      const nx = g.steps.find(s => !s.done);
      return nx ? `下一步：${h(nx.title)}` : '步骤都做完了';
    }
    if (g.start > t) return `${L.fmt(g.start, t)}开始 · ${L.schedText(g.sched)}`;
    return `${counterText(g)} · ${L.schedText(g.sched)}`;
  }
  function weekDots(g) {
    const t = L.today(), w = L.weekStart(t);
    return `<span class="wdots">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = L.add(w, i); return `<i class="${g.done[d] ? 'on' : L.fixedDue(g, d) && d < t ? 'miss' : ''} ${d === t ? 'now' : ''}"></i>`; }).join('')}</span>`;
  }
  function quick(g) { // 列表右侧的快捷操作
    const t = L.today();
    if (g.status !== 'active') return g.status === 'done' ? `<span class="qk done">${I('check')}</span>` : '';
    if (g.type === 'target') return g.start > t ? '' : `<button class="qk fill" data-act="logOpen" data-id="${g.id}" aria-label="给${h(g.name)}记一笔">${I('plus')}</button>`;
    if (L.isRepeat(g) && L.dueToday(g, t)) {
      if (g.type === 'routine' && !g.done[t]) return `<button class="qk fill" data-act="runStart" data-id="${g.id}" aria-label="开始${h(g.name)}">${I('play')}</button>`;
      return `<button class="qk ${g.done[t] ? 'done' : ''}" data-act="toggleDay" data-id="${g.id}" data-d="${t}" aria-pressed="${!!g.done[t]}" aria-label="${h(g.name)}今天完成">${g.done[t] ? I('check') : ''}</button>`;
    }
    if (g.type === 'steps') return `<span class="cnt">${g.steps.filter(s => s.done).length}/${g.steps.length}</span>`;
    return '';
  }
  const goalRow = g => {
    const c = cat(g.cat), t = L.today();
    return `<div class="grow" style="--c:${c.color}"><button class="gmain" data-act="goal" data-id="${g.id}">${ring(c, L.progress(g, t))}<span class="gt"><b>${h(g.name)}</b><small>${subline(g)}</small>${L.isRepeat(g) && g.start <= t && g.status === 'active' ? weekDots(g) : ''}</span></button>${quick(g)}</div>`;
  };

  // ================= 页面 =================
  const V = {};

  V.home = () => {
    const t = L.today(), cy = L.year(t), list = yearGoals(year);
    const three = S.three[t] || [], doneN = three.filter(x => x.done).length;
    const cu = L.catchup(live(), t).length;
    const status = year > cy ? '规划中' : year < cy ? '已结束' : `还剩 ${L.diff(t, `${year}-12-31`) + 1} 天`;
    const m = year > cy ? 1 : year < cy ? 12 : Number(t.slice(5, 7));
    const petals = `<svg class="flower" viewBox="0 0 60 60" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<ellipse cx="30" cy="8" rx="4.800" ry="7" fill="${i < doneN * 3 ? '#ffc04d' : '#5c451f'}" transform="rotate(${i * 40} 30 30)"/>`).join('')}<circle cx="30" cy="30" r="13" fill="${doneN ? '#f9ad3d' : '#9a6a24'}"/></svg>`;
    return `<div class="scroll home">
<div class="sky">${A.stars(110, 7, 430, 520)}${A.hills()}
  <button class="kitebtn" data-act="month" aria-label="看 ${m} 月一览">${A.kite(m)}</button>
  <h1 class="logo">${A.acorn('smile')}<svg viewBox="0 0 190 56" role="img" aria-label="新年目标"><text x="95" y="43" text-anchor="middle">新年目标</text></svg></h1>
  <div class="threebox"><button class="sun" data-act="today" aria-label="打开今天">${petals}<span>今天</span></button>
    <div class="threelist">${three.slice(-3).map(x => `<button data-act="threeDone" data-d="${t}" data-id="${x.id}" class="${x.done ? 'on' : ''}" aria-pressed="${x.done}"><i>${x.done ? I('check') : ''}</i><span>${h(x.text)}</span></button>`).join('')}
    ${three.filter(x => !x.done).length < 3 && three.length < 3 ? `<button class="add" data-act="threeAdd" data-d="${t}"><i>${I('plus')}</i><span>${three.length ? '再加一件' : '设定今日三件事'}</span></button>` : ''}</div></div>
  <button class="cloud" data-act="plot">${A.cloud}<span><b>${year}年</b><small>${status}</small></span></button>
</div>
<div class="panel">
  <div class="ptitle"><button data-act="years"><h2>${year} 年目标</h2>${I('down')}</button><span>${list.filter(g => g.status === 'done').length}/${list.length}</span></div>
  ${cu ? `<button class="banner" data-act="catchup">${A.acorn('calm')}<span><b>有 ${cu} 件事可以补一下</b><small>补上、改期，或者直接翻篇</small></span>${I('chev')}</button>` : ''}
  ${list.length ? homeList(list) : `<button class="banner blue" data-act="plot">${A.acorn('smile')}<span><b>种下你的 ${year} 年</b><small>种下一颗新种子</small></span>${I('chev')}</button>`}
</div></div>
${list.length ? '' : `<div class="hint"><span>点这里添加你的第一个目标吧！</span><svg viewBox="0 0 40 60" aria-hidden="true"><path d="M4 6c26-2 34 18 12 44M10 38l5 14 13-8" /></svg></div>`}
<nav class="nav">${[['layout', 'grid', '布局'], ['journal', 'book', '日记'], ['today', 'sun', '今天'], ['settings', 'gear', '设置']].map(([a, i, n]) => `<button data-act="${a}">${I(i)}<span>${n}</span></button>`).join('')}
<button class="fab" data-act="newGoal" aria-label="添加目标">${A.acorn('smile')}<i>${I('plus')}</i></button></nav>`;
  };
  function homeList(list) {
    const t = L.today(), st = S.settings;
    const sorters = { created: (a, b) => a.created - b.created, progress: (a, b) => L.progress(b, t) - L.progress(a, t), end: (a, b) => (a.end < b.end ? -1 : a.end > b.end ? 1 : a.created - b.created) };
    const act = list.filter(g => g.status === 'active').sort(sorters[st.sort]);
    const done = list.filter(g => g.status === 'done');
    const sec = (n, a) => (a.length ? `${n ? `<h3 class="sec">${h(n)}<small>${a.length}</small></h3>` : ''}<div class="cards">${a.map(goalRow).join('')}</div>` : '');
    let out = '';
    if (st.group === 'cat') out = cats().map(c => sec(c.name, act.filter(g => cat(g.cat).id === c.id))).join('');
    else if (st.group === 'type') out = Object.keys(A.typeName).map(k => sec(A.typeName[k], act.filter(g => g.type === k))).join('');
    else if (st.group === 'month') out = [...new Set(act.map(g => g.end.slice(0, 7)))].sort().map(m => sec(`${+m.slice(0, 4)} 年 ${+m.slice(5)} 月截止`, act.filter(g => g.end.startsWith(m)))).join('');
    else out = sec('', act);
    return out + sec('已完成', done);
  }

  // ---------- 年度菜地 ----------
  V.plot = () => {
    const t = L.today(), list = yearGoals(year), show = list.slice(0, 10);
    const split = Math.min(5, Math.ceil(show.length / 2) || 1);
    const row = (a, n) => `<div class="prow r${n}">${a.map(g => `<button data-act="goal" data-id="${g.id}" aria-label="${h(g.name)}">${A.plant(L.stage(g, t), cat(g.cat).color)}</button>`).join('')}</div>`;
    return `${dayNight}<div class="scroll plot"><header class="phead">${xBtn('back', 'close', '关闭')}<h2 class="big">${year} 年</h2></header>
<div class="field"><div class="land">${A.soil}${row(show.slice(0, split), 1)}${row(show.slice(split), 2)}${list.length ? '' : `<button class="plantplus" data-act="newGoal" aria-label="种下目标">${I('plus')}</button>`}</div>${A.acorn('happy')}</div>
<div class="lhead"><h3>你的目标</h3><span>已种下 ${list.length} 个</span></div>
<div class="box">${list.length ? `<div class="cards">${list.map(goalRow).join('')}</div>` : ''}<button class="dashed" data-act="newGoal">${I('plus')}种下一颗新种子</button></div></div>
<footer class="foot"><button class="cta pill" data-act="back">完成</button></footer>`;
  };

  // ---------- 新建目标（分步）与编辑 ----------
  const FLOW = { habit: ['type', 'name', 'sched', 'plan'], target: ['type', 'name', 'target', 'plan'], steps: ['type', 'name', 'steps', 'plan'], routine: ['type', 'tpl', 'name', 'items', 'sched', 'plan'] };
  const flow = d => FLOW[d.type] || FLOW.habit;
  function newDraft() {
    const t = L.today(), first = `${year}-01-01`;
    return { type: '', name: '', cat: 'none', why: '', year, start: L.max(t, first), end: `${year}-12-31`, sched: { type: 'daily', days: [1, 2, 3, 4, 5], times: 3, every: 2 }, mode: 'sum', unit: '', from: '0', to: '', steps: [{ id: L.uid(), title: '', due: '' }], items: [], time: '', tpl: '' };
  }
  const numOk = v => String(v).trim() !== '' && Number.isFinite(Number(v));
  function problem(d, step) { // 返回不能继续的原因，没问题返回空
    if (step === 'type') return d.type ? '' : '先选一个类型';
    if (step === 'tpl') return d.tpl ? '' : '先选一个开头';
    if (step === 'name') return d.name.trim() ? '' : '给目标起个名字';
    if (step === 'sched') return d.sched.type === 'days' && !d.sched.days.length ? '至少选一天' : '';
    if (step === 'target') return !numOk(d.from) || !numOk(d.to) ? '填好起点和目标值' : Number(d.from) === Number(d.to) ? '目标值要和起点不同' : '';
    if (step === 'steps') return d.steps.some(s => s.title.trim()) ? '' : '至少写一个步骤';
    if (step === 'items') return d.items.some(i => i.name.trim()) ? '' : '至少加一个习惯';
    if (step === 'plan') return !L.isDate(d.start) || !L.isDate(d.end) ? '选好开始和结束日期' : d.end < d.start ? '结束日期要晚于开始日期' : '';
    return '';
  }
  const say = (mood, title, text) => `<div class="say">${A.acorn(mood)}<div><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}</div></div>`;
  const F = { // 每个表单分区，新建和编辑共用
    type: d => `<div class="think">${A.acorn('wow')}<div class="bubble">${A.type[d.type || 'habit']}</div><h2>这是什么类型的目标？</h2></div>
${[['habit', '你经常做，并一直坚持的事。'], ['routine', '把习惯串成一套，看看每个要花多久。'], ['target', '持续追踪一个数字，朝着目标值努力。'], ['steps', '设定达成目标所需的里程碑，边做边勾选。']].map(([k, x]) => `<button class="tcard ${k} ${d.type === k ? 'on' : ''}" data-act="pickType" data-v="${k}">${A.type[k]}<span><b>${A.typeName[k]}</b><small>${x}</small></span></button>`).join('')}`,
    tpl: d => `${say('happy', '我们从哪里开始？', '可以自己创建，也可以从下面选一个，再随意修改。')}
<button class="rcard ${d.tpl === 'blank' ? 'on' : ''}" data-act="pickTpl" data-v="blank"><i>${I('plus')}</i><span><b>从头开始创建</b><small>按自己的顺序，添加自己的习惯。</small></span></button><h3 class="lab">或者从这些开始</h3>
${D.routines.map((r, i) => `<button class="rcard ${d.tpl === 't' + i ? 'on' : ''}" data-act="pickTpl" data-v="t${i}"><i>${I(r.icon)}</i><span><b>${r.name}</b><small>${r.text}</small><em>${r.items.length} 个习惯 · 约 ${r.items.reduce((a, x) => a + x.mins, 0)} 分钟</em></span></button>`).join('')}`,
    name: (d, v) => {
      const c = cat(d.cat), ideas = D.ideas[d.type];
      return `<div class="ncard" style="--c:${c.color}"><button class="nico" data-act="catOpen" aria-label="选择类别">${I(c.icon)}</button><label><small>${c.id === 'none' ? '未选择类别' : h(c.name)}</small><input id="gname" data-bind="name" maxlength="60" placeholder="给目标起个名字" value="${h(d.name)}" autocomplete="off" enterkeyhint="done"></label></div>
<button class="row" data-act="catOpen"><b>类别</b><span style="color:${c.color}">${I(c.icon)}</span><em>${h(c.name)}</em>${I('chev')}</button>
${ideas && v.k === 'wizard' ? `<h3 class="lab">目标点子<button data-act="moreIdeas">换一批</button></h3><div class="list ideas">${ideas[v.idea || 0].map((x, i) => `<button data-act="pickIdea" data-n="${i}"><span style="color:${cat(x.cat).color}">${I('spark')}</span>${h(x.name)}</button>`).join('')}</div>` : ''}`;
    },
    sched: d => {
      const s = d.sched;
      return `${say('smile', d.type === 'routine' ? '哪几天做这套流程？' : '打算多久做一次？', '先定一个轻松能做到的频率，之后随时能改。')}
<div class="list pick">${[['daily', '每天'], ['days', '固定星期几'], ['weekly', '每周几次，哪天都行'], ['interval', '每隔几天']].map(([k, n]) => `<button data-act="schedType" data-v="${k}" class="${s.type === k ? 'on' : ''}" aria-pressed="${s.type === k}"><i>${s.type === k ? I('check') : ''}</i>${n}</button>`).join('')}</div>
${s.type === 'days' ? `<div class="wdpick">${[1, 2, 3, 4, 5, 6, 0].map(i => `<button data-act="schedDay" data-n="${i}" class="${s.days.includes(i) ? 'on' : ''}" aria-pressed="${s.days.includes(i)}">${L.WD[i]}</button>`).join('')}</div>` : ''}
${s.type === 'weekly' ? `<div class="row"><b>每周次数</b>${stepper('schedTimes', s.times, s.times + ' 次')}</div>` : ''}
${s.type === 'interval' ? `<div class="row"><b>间隔</b>${stepper('schedEvery', s.every, `每 ${s.every} 天`)}</div>` : ''}
${d.type === 'routine' ? `<label class="row"><b>打算几点开始</b><input type="time" data-bind="time" value="${h(d.time)}"></label>` : ''}`;
    },
    target: d => `${say('smile', '目标是多少？', d.mode === 'sum' ? '每次记录会累加上去，比如读书、存钱、跑步里程。' : '每次记录当前的数，比如体重、欠款余额。')}
${seg('mode', [['sum', '一点点累加'], ['latest', '记录当前值']], d.mode)}
<div class="list form"><label>起点<input data-bind="from" inputmode="decimal" value="${h(d.from)}" autocomplete="off"></label><label>目标值<input id="tto" data-bind="to" inputmode="decimal" placeholder="例如 24" value="${h(d.to)}" autocomplete="off"></label><label>单位<input data-bind="unit" maxlength="8" placeholder="本、公里、元" value="${h(d.unit)}" autocomplete="off"></label></div>`,
    steps: d => `${say('smile', '拆成几个小步骤', '每一步都要能一眼看出做没做完。日期可以先不填。')}
<div class="list slist">${d.steps.map((s, i) => `<div class="srow"><i>${i + 1}</i><input id="st-${h(s.id)}" data-bind="steps.${i}.title" data-enter="addStep" maxlength="60" placeholder="写下第 ${i + 1} 步" value="${h(s.title)}" autocomplete="off" aria-label="第 ${i + 1} 步"><label class="due ${s.due ? 'has' : ''}">${I('cal')}<span>${s.due ? L.fmt(s.due) : ''}</span><input type="date" data-bind="steps.${i}.due" data-re="1" value="${h(s.due)}" aria-label="第 ${i + 1} 步的日期"></label><button data-act="delStep" data-n="${i}" aria-label="删除第 ${i + 1} 步">${I('close')}</button></div>`).join('')}</div>
<button class="dashed" data-act="addStep">${I('plus')}加一步</button>`,
    items: d => {
      const habits = S.goals.filter(g => g.type === 'habit' && g.status === 'active');
      const sum = d.items.reduce((a, x) => a + x.mins, 0);
      return `${say('smile', '按顺序排好', d.items.length ? `共 ${d.items.length} 个，约 ${sum} 分钟` : '从最容易的一件开始。')}
<div class="ilist">${d.items.map((x, i) => `<div class="icard"><div><i>${i + 1}</i><input id="it-${h(x.id)}" data-bind="items.${i}.name" data-enter="addItem" maxlength="40" placeholder="习惯名称" value="${h(x.name)}" autocomplete="off" aria-label="第 ${i + 1} 个习惯"><button data-act="upItem" data-n="${i}" aria-label="上移" ${i ? '' : 'disabled'}>${I('down', 'flip')}</button><button data-act="delItem" data-n="${i}" aria-label="删除">${I('close')}</button></div><div>${stepper('itemMins', x.mins, x.mins + ' 分钟', `data-i="${i}"`)}${habits.length ? `<select data-bind="items.${i}.link" aria-label="关联习惯"><option value="">不关联习惯</option>${habits.map(g => `<option value="${g.id}" ${x.link === g.id ? 'selected' : ''}>完成时勾选：${h(g.name)}</option>`).join('')}</select>` : ''}</div></div>`).join('')}</div>
<button class="dashed" data-act="addItem">${I('plus')}加一个习惯</button>`;
    },
    plan: d => {
      const c = cat(d.cat);
      return `${say('happy', '最后，写下为什么', '状态不好的时候，这句话会提醒你。')}
<textarea class="area" data-bind="why" maxlength="300" rows="3" placeholder="我想做这件事，是因为……">${h(d.why)}</textarea>
<div class="list form"><label>开始<input type="date" data-bind="start" value="${h(d.start)}"></label><label>结束<input type="date" data-bind="end" value="${h(d.end)}"></label></div>
<div class="ncard mini" style="--c:${c.color}"><span class="nico">${I(c.icon)}</span><div><small>${A.typeName[d.type]} · ${h(c.name)}</small><b>${h(d.name) || '还没有名字'}</b></div></div>`;
    }
  };
  V.wizard = v => {
    const d = v.d, steps = flow(d), step = steps[v.i], last = v.i === steps.length - 1, bad = problem(d, step);
    return `${night}<div class="scroll wiz"><header class="whead">${xBtn('wizBack', v.i ? 'back' : 'close', v.i ? '上一步' : '关闭')}<span class="dots" role="img" aria-label="第 ${v.i + 1} 步，共 ${steps.length} 步">${steps.map((_, i) => `<i class="${i === v.i ? 'on' : ''}"></i>`).join('')}</span></header><div class="wbody">${F[step](d, v)}</div></div>
${step === 'type' ? '' : `<footer class="foot fade"><button class="cta ${bad ? 'off' : ''}" data-act="wizNext">${last ? '种下这颗种子' : step === 'tpl' ? '下一步' : '继续'}</button></footer>`}`;
  };
  V.edit = v => {
    const d = v.d, parts = flow(d).filter(x => x !== 'type' && x !== 'tpl');
    return `${night}<div class="scroll wiz"><header class="whead">${xBtn('wizBack', 'close', '关闭')}<h2>编辑目标</h2></header><div class="wbody editing">${parts.map(p => F[p](d, v)).join('')}</div></div>
<footer class="foot fade"><button class="cta ${parts.some(p => problem(d, p)) ? 'off' : ''}" data-act="editSave">保存</button></footer>`;
  };
  V.cats = v => `<div class="sbody"><h3 class="stitle">类别</h3><div class="tiles">${cats().map(c => `<button data-act="catPick" data-id="${c.id}" class="${v.cur === c.id ? 'on' : ''}" style="--c:${c.color}">${I(c.icon)}<span>${h(c.name)}</span></button>`).join('')}<button class="new" data-act="catNew">${I('plus')}<span>新建</span></button></div></div>`;
  V.catnew = v => `<div class="sbody"><h3 class="stitle">新建类别</h3><div class="ncard mini" style="--c:${v.color}"><span class="nico">${I(v.icon)}</span><label><small>名称，最多 8 个字</small><input id="cname" data-bindv="name" maxlength="8" placeholder="例如 旅行" value="${h(v.name)}" autocomplete="off"></label></div>
<div class="swatch">${D.colors.map((c, i) => `<button data-act="catColor" data-v="${c}" style="--c:${c}" class="${v.color === c ? 'on' : ''}" aria-label="颜色 ${i + 1}" aria-pressed="${v.color === c}"></button>`).join('')}</div><div class="swatch ic">${A.catIcons.map((c, i) => `<button data-act="catIcon" data-v="${c}" class="${v.icon === c ? 'on' : ''}" aria-label="图标 ${i + 1}" aria-pressed="${v.icon === c}">${I(c)}</button>`).join('')}</div>
<button class="cta" data-act="catSave">保存类别</button></div>`;

  // ---------- 目标详情 ----------
  V.goal = v => {
    const g = goal(v.id); if (!g) return '';
    const c = cat(g.cat), t = L.today(), pct = L.progress(g, t);
    const full = (g.type === 'steps' && g.steps.length && g.steps.every(s => s.done)) || (g.type === 'target' && L.targetPct(g) >= 1);
    const js = S.journal.filter(j => j.goalId === g.id).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.ts - a.ts));
    const q = L.question(g, t);
    return `${dayNight}<div class="scroll gdetail" style="--c:${c.color}"><header class="phead">${xBtn('back', 'back', '返回')}<span class="chip">${I(c.icon)}${h(c.name)} · ${A.typeName[g.type]}</span>${xBtn('goalMenu', 'dots', '更多操作')}</header>
<div class="hero">${A.plant(L.stage(g, t), c.color)}<h2>${h(g.name)}</h2>${g.why ? `<p>${h(g.why)}</p>` : ''}<small>${L.fmt(g.start, t)} 至 ${L.fmt(g.end, t)}${g.status === 'archived' ? ' · 已归档' : ''}</small></div>
${g.status === 'active' && full ? `<button class="banner" data-act="finish">${A.acorn('happy')}<span><b>${g.type === 'steps' ? '步骤都做完了' : '达到目标值了'}</b><small>点这里标记为已完成</small></span>${I('chev')}</button>` : ''}
${G[g.type](g, v, pct)}
<div class="lhead"><h3>日记</h3><button data-act="write" data-goal="${g.id}">${I('pencil')}写一条</button></div>
<button class="ask" data-act="write" data-goal="${g.id}" data-q="1">${A.acorn('smile')}<span>${h(q)}</span></button>
${js.length ? `<div class="jl">${js.slice(0, 20).map(j => jcard(j, true)).join('')}</div>` : ''}</div>`;
  };
  const stat = (n, l) => `<div><b>${n}</b><small>${l}</small></div>`;
  const G = {
    habit: (g, v) => {
      const t = L.today(), c = L.consistency(g, t), on = L.inRange(g, t) && g.status === 'active';
      return `<div class="stats">${stat(S.settings.counter === 'streak' ? L.streak(g, t) : L.momentum(g, t), S.settings.counter === 'streak' ? (g.sched.type === 'weekly' ? '连续周数' : '连续次数') : '动量')}${stat(c == null ? '—' : Math.round(c * 100) + '%', '坚持率')}${stat(L.doneCount(g), '累计次数')}</div>
${on ? `<button class="cta big ${g.done[t] ? 'ok' : ''}" data-act="toggleDay" data-id="${g.id}" data-d="${t}">${g.done[t] ? I('check') + '今天做到了' : '今天完成了'}</button>` : g.status === 'active' ? `<p class="note">${g.start > t ? `${L.fmt(g.start, t)}开始，${L.schedText(g.sched)}` : '已过结束日期'}</p>` : ''}
${cal(g, v)}`;
    },
    routine: (g, v) => {
      const t = L.today(), runs = Object.values(g.runs), on = L.inRange(g, t) && g.status === 'active';
      const avg = id => { const a = runs.flat().filter(r => r.id === id && !r.skip); return a.length ? a.reduce((x, r) => x + r.secs, 0) / a.length : 0; };
      const resume = S.run && S.run.goalId === g.id;
      return `${on || resume ? `<button class="cta big" data-act="runStart" data-id="${g.id}">${I('play')}${resume ? '继续进行中的流程' : g.done[t] ? '再做一遍' : '开始'}</button>` : `<p class="note">${g.start > t ? `${L.fmt(g.start, t)}开始，${L.schedText(g.sched)}` : '不在进行时间内'}</p>`}
<div class="card"><div class="ch"><b>流程</b><small>${g.time ? `计划 ${h(g.time)} 开始 · ` : ''}约 ${g.items.reduce((a, x) => a + x.mins, 0)} 分钟</small></div>${g.items.map((x, i) => `<div class="line"><i>${i + 1}</i><span>${h(x.name)}</span><small>${avg(x.id) ? `平均 ${dur(avg(x.id))}` : `${x.mins} 分钟`}</small></div>`).join('')}</div>${G.habit(g, v).replace(/<button class="cta big[\s\S]*?<\/button>|<p class="note">[\s\S]*?<\/p>/, '')}`;
    },
    target: (g, v, pct) => {
      const t = L.today(), p = L.pace(g, t);
      return `<div class="card"><div class="tv"><b>${L.num(L.value(g))}</b><span>/ ${L.num(g.to)} ${h(g.unit)}</span><em>${Math.round(pct * 100)}%</em></div><div class="bar"><i style="width:${(pct * 100).toFixed(1)}%"></i></div><p class="pace ${p.k}">${h(p.text)}</p></div>
${g.status === 'active' && g.start > t ? `<p class="note">${L.fmt(g.start, t)}开始，到时就能记录</p>` : g.status === 'active' ? `<button class="cta big" data-act="logOpen" data-id="${g.id}">${I('plus')}记一笔</button>` : ''}
${chart(g)}
${g.entries.length ? `<div class="card"><div class="ch"><b>记录</b><small>${g.entries.length} 条</small></div>${g.entries.map((e, i) => ({ e, i })).sort((a, b) => (a.e.date < b.e.date ? 1 : a.e.date > b.e.date ? -1 : b.i - a.i)).slice(0, v.all ? 9999 : 8).map(({ e }) => `<div class="line"><span>${L.fmt(e.date, t)}</span><b>${g.mode === 'sum' && e.value > 0 ? '+' : ''}${L.num(e.value)} ${h(g.unit)}</b><button data-act="delEntry" data-id="${e.id}" aria-label="删除这条记录">${I('close')}</button></div>`).join('')}${g.entries.length > 8 && !v.all ? '<button class="more" data-act="allEntries">查看全部</button>' : ''}</div>` : ''}`;
    },
    steps: g => {
      const t = L.today(), n = g.steps.filter(s => s.done).length;
      return `<div class="card"><div class="ch"><b>步骤</b><small>${n}/${g.steps.length}</small></div><div class="bar"><i style="width:${g.steps.length ? (n / g.steps.length * 100).toFixed(1) : 0}%"></i></div>
${g.steps.map(s => `<div class="line st ${s.done ? 'on' : ''}"><button class="ck" data-act="stepDone" data-id="${g.id}" data-s="${s.id}" aria-pressed="${s.done}" aria-label="完成 ${h(s.title)}">${s.done ? I('check') : ''}</button><span>${h(s.title)}</span>${s.done ? `<small>${s.doneAt ? L.fmt(s.doneAt, t) : ''}</small>` : dueInput(g, s)}</div>`).join('')}
<div class="addline">${I('plus')}<input id="newstep" data-bindv="newStep" data-enter="quickStep" maxlength="60" placeholder="再加一步，回车保存" autocomplete="off" enterkeyhint="done" aria-label="新步骤"><button data-act="quickStep">添加</button></div></div>`;
    }
  };
  const dueInput = (g, s) => { const t = L.today(); return `<label class="due has ${s.due && s.due < t ? 'late' : ''}"><span>${s.due ? L.fmt(s.due, t) : '定日期'}</span><input type="date" data-ch="stepDue" data-id="${g.id}" data-s="${s.id}" value="${h(s.due)}" aria-label="${h(s.title)}的日期"></label>`; };
  const dur = s => { s = Math.round(s); return s < 60 ? `${s} 秒` : s < 3600 ? `${Math.floor(s / 60)} 分${s % 60 ? ` ${s % 60} 秒` : '钟'}` : `${Math.floor(s / 3600)} 小时 ${Math.floor(s % 3600 / 60)} 分`; };

  function monthGrid(y, m, cell) {
    const first = `${y}-${String(m).padStart(2, '0')}-01`, pad = (L.dow(first) + 6) % 7, n = L.monthDays(y, m);
    return `<div class="mgrid">${['一', '二', '三', '四', '五', '六', '日'].map(x => `<small>${x}</small>`).join('')}${'<span></span>'.repeat(pad)}${Array.from({ length: n }, (_, i) => cell(L.add(first, i), i + 1)).join('')}</div>`;
  }
  function cal(g, v) {
    const t = L.today();
    const c = v.cal || (v.cal = { mode: 'month', at: L.max(L.min(t, g.end), g.start) });
    const y = L.year(c.at), m = Number(c.at.slice(5, 7));
    const cls = d => (g.done[d] ? 'on' : d < t && L.fixedDue(g, d) ? 'miss' : L.fixedDue(g, d) ? 'dd' : '') + (d === t ? ' now' : '');
    const cell = (d, n) => `<button data-act="toggleDay" data-id="${g.id}" data-d="${d}" class="${cls(d)}" ${d > t || !L.inRange(g, d) ? 'disabled' : ''} aria-label="${L.fmt(d)}${g.done[d] ? '已完成' : ''}" aria-pressed="${!!g.done[d]}">${n}</button>`;
    let body, title;
    if (c.mode === 'week') {
      const w = L.weekStart(c.at); title = `${L.fmt(w)} 至 ${L.fmt(L.add(w, 6))}`;
      body = `<div class="mgrid wk">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = L.add(w, i); return `<div><small>${L.WD[L.dow(d)]}</small>${cell(d, Number(d.slice(8)))}</div>`; }).join('')}</div>`;
    } else if (c.mode === 'year') {
      title = `${y} 年`;
      body = `<div class="ygrid">${Array.from({ length: 12 }, (_, i) => `<small>${i + 1}</small>${Array.from({ length: L.monthDays(y, i + 1) }, (_, k) => `<i class="${cls(L.add(`${y}-${String(i + 1).padStart(2, '0')}-01`, k))}"></i>`).join('')}${'<u></u>'.repeat(31 - L.monthDays(y, i + 1))}`).join('')}</div>`;
    } else { title = `${y} 年 ${m} 月`; body = monthGrid(y, m, cell); }
    return `<div class="card">${seg('calMode', [['week', '周'], ['month', '月'], ['year', '年']], c.mode)}<div class="cnav"><button data-act="calGo" data-n="-1" aria-label="往前">${I('back')}</button><b>${title}</b><button data-act="calGo" data-n="1" aria-label="往后">${I('chev')}</button></div>${body}${c.mode === 'year' ? '' : '<p class="tip">点日期可以补记或取消</p>'}</div>`;
  }
  function chart(g) {
    const s = L.series(g); if (!s.length) return '';
    const t = L.today(), a = L.min(g.start, s[0].date), b = L.max(g.end, s[s.length - 1].date), span = Math.max(1, L.diff(a, b));
    const pts = (s[0].date > g.start ? [{ date: g.start, value: g.from }] : []).concat(s);
    const vals = pts.map(p => p.value).concat(g.from, g.to), lo = Math.min(...vals), hi = Math.max(...vals), pad = (hi - lo) * .08 || 1;
    const X = d => 8 + L.diff(a, d) / span * 324, Y = v => 132 - (v - lo + pad) / (hi - lo + pad * 2) * 120;
    const P = pts.map(p => [X(p.date).toFixed(1), Y(p.value).toFixed(1)]);
    const e = P[P.length - 1];
    return `<div class="card"><div class="ch"><b>走势</b><small id="scrub">虚线是按期完成的节奏</small></div><svg class="chart" viewBox="0 0 340 154" data-pts="${h(JSON.stringify(pts.map((p, i) => [+P[i][0], +P[i][1], `${L.fmt(p.date, t)}：${L.num(p.value)} ${g.unit}`])))}" role="img" aria-label="${h(g.name)}的走势图">
<path d="M8 ${Y(g.to)}H332" stroke="#fff" stroke-opacity=".12"/><path d="M${X(g.start)} ${Y(g.from)}L${X(g.end)} ${Y(g.to)}" stroke="#8b90a0" stroke-dasharray="4 5" stroke-width="1.500"/>
<polyline points="${P.map(p => p.join()).join(' ')}" fill="none" stroke="var(--c)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle class="dot" cx="${e[0]}" cy="${e[1]}" r="5" fill="var(--c)" stroke="#fff" stroke-width="2"/>
<text x="8" y="150">${L.fmt(a)}</text><text x="332" y="150" text-anchor="end">${L.fmt(b)}</text></svg></div>`;
  }

  // ---------- 今天 ----------
  V.today = v => {
    const t = L.today(), tm = L.add(t, 1), d = v.tm ? tm : t, act = live();
    const list = S.three[d] || [], open3 = list.filter(x => !x.done).length;
    const left = v.tm ? [] : (S.three[L.add(t, -1)] || []).filter(x => !x.done);
    const due = act.filter(g => L.dueToday(g, t)).sort((a, b) => (a.type === b.type ? a.created - b.created : a.type === 'routine' ? -1 : 1));
    const steps = []; act.filter(g => g.type === 'steps').forEach(g => g.steps.forEach(s => { if (s.due && ((!s.done && s.due >= t && s.due <= L.add(t, 7)) || s.doneAt === t)) steps.push({ g, s }); }));
    steps.sort((a, b) => (a.s.due < b.s.due ? -1 : 1));
    const targets = act.filter(g => g.type === 'target' && g.start <= t && L.targetPct(g) < 1);
    const cu = L.catchup(act, t).length, rw = L.reviewWeek(t), reviewed = S.journal.some(j => j.kind === 'week' && j.week === rw);
    const started = act.some(g => g.start <= t), next = act.filter(g => g.start > t).sort((a, b) => (a.start < b.start ? -1 : 1))[0];
    return `${dayNight}<div class="scroll today"><header class="phead">${xBtn('back', 'back', '返回')}<h2>${L.fmt(t)} ${wday(t)}</h2></header>
<div class="card three"><div class="ch"><b>${v.tm ? '明日' : '今日'}三件事</b>${seg('threeDay', [['0', '今天'], ['1', '明天']], v.tm ? '1' : '0')}</div>
${list.map(x => `<div class="line ${x.done ? 'on' : ''}"><button class="ck sunny" data-act="threeDone" data-d="${d}" data-id="${x.id}" aria-pressed="${x.done}" aria-label="完成 ${h(x.text)}">${x.done ? I('check') : ''}</button><span>${h(x.text)}${goal(x.goalId) ? `<small>${h(goal(x.goalId).name)}</small>` : ''}</span><button data-act="threeDel" data-d="${d}" data-id="${x.id}" aria-label="删除">${I('close')}</button></div>`).join('')}
${open3 < 3 ? `<button class="addthree" data-act="threeAdd" data-d="${d}"><i>${I('plus')}</i>${list.length ? '再加一件' : v.tm ? '提前想好明天的三件事' : '今天最想做成哪三件事？'}</button>` : ''}
${left.length && open3 < 3 ? `<button class="more" data-act="carry">把昨天没做完的 ${Math.min(left.length, 3 - open3)} 件带到今天</button>` : ''}</div>
${cu ? `<button class="banner" data-act="catchup">${A.acorn('calm')}<span><b>有 ${cu} 件事可以补一下</b><small>补上、改期，或者直接翻篇</small></span>${I('chev')}</button>` : ''}
${due.length ? `<h3 class="sec">今天的习惯<small>${due.filter(g => g.done[t]).length}/${due.length}</small></h3><div class="cards">${due.map(goalRow).join('')}</div>` : started ? '' : next ? `<div class="ask">${A.acorn('calm')}<span>「${h(next.name)}」${L.fmt(next.start, t)}开始，今天先休息。</span></div>` : `<button class="ask" data-act="newGoal">${A.acorn('smile')}<span>还没有目标，先种下一颗种子吧。</span></button>`}
${steps.length ? `<h3 class="sec">近 7 天的步骤</h3><div class="card">${steps.map(({ g, s }) => `<div class="line st ${s.done ? 'on' : ''}"><button class="ck" data-act="stepDone" data-id="${g.id}" data-s="${s.id}" aria-pressed="${s.done}" aria-label="完成 ${h(s.title)}">${s.done ? I('check') : ''}</button><span>${h(s.title)}<small>${h(g.name)}</small></span><small>${L.fmt(s.due, t)}</small></div>`).join('')}</div>` : ''}
${targets.length ? `<h3 class="sec">记一笔</h3><div class="cards">${targets.map(goalRow).join('')}</div>` : ''}
<h3 class="sec">今天过得怎么样</h3><div class="card">${moods(0, 'moodWrite')}</div>
${started ? `<button class="banner blue" data-act="review">${A.acorn(reviewed ? 'happy' : 'smile')}<span><b>${reviewed ? '这周的复盘写好了' : '每周复盘'}</b><small>${reviewed ? '可以再补充几句' : '每个目标一个问题，写一句就行'}</small></span>${I('chev')}</button>` : ''}</div>`;
  };
  V.threeadd = v => {
    const t = L.today(), used = new Set((S.three[v.d] || []).map(x => x.text));
    const sug = [];
    for (const g of live()) {
      if (g.start > v.d) continue;
      let x = '';
      if (g.type === 'steps') { const n = g.steps.find(s => !s.done); x = n && n.title; }
      else if (L.isRepeat(g)) { if (!g.done[v.d] && L.dueToday(g, v.d)) x = g.name; }
      else if (L.targetPct(g) < 1) x = `推进「${g.name}」`;
      if (x && !used.has(x)) sug.push({ x, g });
    }
    const gs = live();
    return `<div class="sbody"><h3 class="stitle">${v.d === t ? '今天' : '明天'}要做成的一件事</h3><input class="field1" id="threein" data-bindv="text" data-enter="threeSave" maxlength="60" placeholder="写得越具体越容易做到" value="${h(v.text)}" autocomplete="off" enterkeyhint="done">
${gs.length ? `<label class="row"><b>关联目标</b><select data-bindv="goalId"><option value="">不关联</option>${gs.map(g => `<option value="${g.id}" ${v.goalId === g.id ? 'selected' : ''}>${h(g.name)}</option>`).join('')}</select></label>` : ''}
${sug.length ? `<h3 class="lab">从目标里挑</h3><div class="list ideas">${sug.slice(0, 4).map(({ x, g }) => `<button data-act="threePick" data-x="${h(x)}" data-g="${g.id}"><span style="color:${cat(g.cat).color}">${I('spark')}</span>${h(x)}</button>`).join('')}</div>` : ''}
<button class="cta" data-act="threeSave">加上</button></div>`;
  };

  // ---------- 补救 ----------
  V.catchup = () => {
    const t = L.today(), list = L.catchup(live(), t);
    return `${dayNight}<div class="scroll"><header class="phead">${xBtn('back', 'back', '返回')}<h2>补一下</h2></header>
${list.length ? say('calm', '漏掉也没关系', '补上、改个日期，或者翻篇重新开始。') : say('happy', '都处理好了', '接下来按自己的节奏走。')}
${list.map(x => {
      const c = cat(x.g.cat), hd = `<div class="ch"><b>${h(x.g.name)}</b><small>${A.typeName[x.g.type]}</small></div>`;
      if (x.kind === 'habit') return `<div class="card" style="--c:${c.color}">${hd}<p class="tip l">近 7 天没打卡的日子，做过的点一下补记：</p><div class="chips">${x.dates.map(d => `<button data-act="toggleDay" data-id="${x.g.id}" data-d="${d}">${L.fmt(d, t)} ${wday(d)}</button>`).join('')}</div><button class="more" data-act="pass" data-id="${x.g.id}">翻篇，从今天继续</button></div>`;
      if (x.kind === 'step') return `<div class="card" style="--c:${c.color}">${hd}<div class="line"><button class="ck" data-act="stepDone" data-id="${x.g.id}" data-s="${x.s.id}" aria-label="完成 ${h(x.s.title)}"></button><span>${h(x.s.title)}<small class="late">过期 ${L.diff(x.s.due, t)} 天</small></span></div><div class="chips"><button data-act="postpone" data-id="${x.g.id}" data-s="${x.s.id}" data-n="1">改到明天</button><button data-act="postpone" data-id="${x.g.id}" data-s="${x.s.id}" data-n="7">推迟一周</button><label class="due has"><span>选日期</span><input type="date" data-ch="stepDue" data-id="${x.g.id}" data-s="${x.s.id}" value="${h(x.s.due)}" aria-label="选新日期"></label></div></div>`;
      return `<div class="card" style="--c:${c.color}">${hd}<p class="tip l">${x.n} 天没有更新了，现在是 ${L.num(L.value(x.g))} ${h(x.g.unit)}</p><div class="chips"><button data-act="logOpen" data-id="${x.g.id}">记一笔</button><button data-act="pass" data-id="${x.g.id}">没有变化</button></div></div>`;
    }).join('')}</div>${list.length ? '' : '<footer class="foot"><button class="cta pill" data-act="back">完成</button></footer>'}`;
  };

  // ---------- 日记与复盘 ----------
  function jcard(j, inGoal) {
    const g = goal(j.goalId);
    return `<button class="jcard" data-act="jopen" data-id="${j.id}">${inGoal ? `<small>${L.fmt(j.date, L.today())}</small>` : ''}${j.q ? `<em>${h(j.q)}</em>` : ''}${j.text ? `<p>${h(j.text)}</p>` : ''}<span>${j.mood ? `<i class="md">${moodSvg(j.mood)}</i>${moodName[j.mood]}` : ''}${!inGoal && g ? `<i style="color:${cat(g.cat).color}">${I(cat(g.cat).icon)}</i>${h(g.name)}` : ''}${j.kind === 'week' ? '<u>周复盘</u>' : ''}</span></button>`;
  }
  function jlist(v) {
    const t = L.today(), q = (v.q || '').trim().toLowerCase();
    const hit = S.journal.filter(j => (!v.day || j.date === v.day) && (!v.mood || j.mood === v.mood) && (!v.g || j.goalId === v.g) && (!q || (j.text + ' ' + j.q + ' ' + (goal(j.goalId) || { name: '' }).name).toLowerCase().includes(q)));
    const plain = !q && !v.mood && !v.g;
    const ds = new Set(hit.map(j => j.date));
    if (plain) Object.keys(S.three).forEach(d => { if (d <= t && (!v.day || d === v.day)) ds.add(d); });
    const days = [...ds].sort().reverse();
    if (!days.length) return `<div class="ask">${A.acorn('calm')}<span>${v.day && plain ? '这天还没有记录。' : S.journal.length ? '没有找到符合条件的日记。' : '还没有日记，写下第一句吧。'}</span></div>`;
    return days.slice(0, v.lim || 40).map(d => {
      const three = plain ? S.three[d] || [] : [];
      return `<h3 class="sec">${L.fmt(d, t)}<small>${wday(d)}</small></h3>${three.length ? `<p class="t3">${I('sun')}${three.map(x => `<span class="${x.done ? 'on' : ''}">${h(x.text)}</span>`).join('')}</p>` : ''}<div class="jl">${hit.filter(j => j.date === d).sort((a, b) => b.ts - a.ts).map(j => jcard(j)).join('')}</div>`;
    }).join('') + (days.length > (v.lim || 40) ? '<button class="more" data-act="jmore">查看更早的</button>' : '');
  }
  V.journal = v => {
    const t = L.today(); if (!v.at) v.at = t;
    const y = L.year(v.at), m = Number(v.at.slice(5, 7)), wrote = new Set(S.journal.map(j => j.date));
    const used = [...new Set(S.journal.map(j => j.goalId))].map(goal).filter(Boolean);
    return `${dayNight}<div class="scroll"><header class="phead">${xBtn('back', 'back', '返回')}<h2>日记</h2>${xBtn('review', 'leaf', '每周复盘')}</header>
<div class="card"><div class="cnav"><button data-act="jgo" data-n="-1" aria-label="上个月">${I('back')}</button><b>${y} 年 ${m} 月</b><button data-act="jgo" data-n="1" aria-label="下个月">${I('chev')}</button></div>${monthGrid(y, m, (d, n) => `<button class="leafy ${wrote.has(d) ? 'has' : ''} ${d === t ? 'now' : ''} ${v.day === d ? 'sel' : ''}" data-act="jday" data-d="${d}" ${d > t ? 'disabled' : ''} aria-label="${L.fmt(d)}${wrote.has(d) ? '有日记' : ''}">${wrote.has(d) ? I('leaf') : ''}<span>${n}</span></button>`)}</div>
<div class="find">${I('search')}<input id="jq" data-search="1" placeholder="搜索日记" value="${h(v.q)}" autocomplete="off" type="search" aria-label="搜索日记"></div>
<div class="filters"><select data-ch="jgoal" aria-label="按目标筛选"><option value="">全部目标</option>${used.map(g => `<option value="${g.id}" ${v.g === g.id ? 'selected' : ''}>${h(g.name)}</option>`).join('')}</select><select data-ch="jmood" aria-label="按心情筛选"><option value="0">全部心情</option>${[5, 4, 3, 2, 1].map(n => `<option value="${n}" ${v.mood === n ? 'selected' : ''}>${moodName[n]}</option>`).join('')}</select>${v.day ? `<button data-act="jday" data-d="${v.day}">${L.fmt(v.day, t)}${I('close')}</button>` : ''}</div>
<div id="jlist">${jlist(v)}</div></div><footer class="foot fade"><button class="cta" data-act="write" ${v.day ? `data-d="${v.day}"` : ''}>${I('pencil')}${v.day && v.day !== t ? `补写 ${L.fmt(v.day, t)}` : '写日记'}</button></footer>`;
  };
  V.write = v => {
    const t = L.today(), gs = S.goals.filter(g => g.status !== 'archived' || g.id === v.goalId);
    return `<div class="sbody"><h3 class="stitle">${v.id ? '修改日记' : '写日记'}</h3>${v.q ? `<p class="qline">${h(v.q)}</p>` : ''}<textarea class="area" id="wtext" data-bindv="text" maxlength="5000" rows="5" placeholder="${v.q ? '写一句就行' : '今天发生了什么？有什么想记住的？'}">${h(v.text)}</textarea>${moods(v.mood, 'wmood')}
<div class="list form"><label>日期<input type="date" data-bindv="date" max="${t}" value="${h(v.date)}"></label><label>目标<select data-bindv="goalId"><option value="">不关联</option>${gs.map(g => `<option value="${g.id}" ${v.goalId === g.id ? 'selected' : ''}>${h(g.name)}</option>`).join('')}</select></label></div>
<button class="cta" data-act="wsave">保存</button>${v.id ? '<button class="txt red" data-act="wdel">删除这条日记</button>' : ''}</div>`;
  };
  V.review = v => {
    const t = L.today(), w = v.week, e = L.add(w, 6), end = L.min(e, t);
    const gs = live().filter(g => g.start <= e);
    const sum = g => {
      if (L.isRepeat(g)) return `这周做了 ${L.weekCount(g, w)} 次`;
      if (g.type === 'target') { const n = g.entries.filter(x => x.date >= w && x.date <= e).length; return `${n ? `这周记了 ${n} 笔，` : '这周没有记录，'}现在 ${L.num(L.value(g))} ${h(g.unit)}`; }
      const n = g.steps.filter(s => s.doneAt && s.doneAt >= w && s.doneAt <= e).length; return n ? `这周完成 ${n} 步` : '这周没有完成步骤';
    };
    return `${dayNight}<div class="scroll"><header class="phead">${xBtn('reviewBack', 'back', '返回')}<h2>每周复盘</h2></header>${say('smile', `${L.fmt(w)} 至 ${L.fmt(e)}`, '挑想写的写，空着也可以。')}
<div class="card"><div class="ch"><b>这一周整体感觉</b></div>${moods(v.mood, 'rmood')}<textarea class="area in" data-bindv="a.all" maxlength="2000" rows="2" placeholder="这周最满意的一件事是？">${h(v.a.all)}</textarea></div>
${gs.map(g => `<div class="card" style="--c:${cat(g.cat).color}"><div class="ch"><b>${h(g.name)}</b><small>${sum(g)}</small></div><p class="qline">${h(L.question(g, end))}</p><textarea class="area in" data-bindv="a.${g.id}" maxlength="2000" rows="2" placeholder="写一句就行">${h(v.a[g.id])}</textarea></div>`).join('')}</div>
<footer class="foot fade"><button class="cta" data-act="rsave">保存复盘</button></footer>`;
  };

  // ---------- 日常流程计时 ----------
  const runSecs = () => { const r = S.run; return (r.acc + (r.at ? Date.now() - r.at : 0)) / 1000; };
  const clock = s => { const a = Math.floor(Math.abs(s)); return `${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`; };
  V.run = v => {
    if (v.sum) {
      const g = goal(v.id), n = v.sum.filter(r => !r.skip).length, all = v.sum.reduce((a, r) => a + r.secs, 0);
      return `${night}<div class="scroll wiz"><header class="whead">${xBtn('back', 'close', '关闭')}</header>${say(n ? 'happy' : 'calm', n ? '这一轮完成了' : '这次都跳过了', n ? `完成 ${n} 个习惯，用时 ${dur(all)}` : '没关系，下次再来。')}<div class="card">${v.sum.map(r => { const x = g && g.items.find(i => i.id === r.id); return `<div class="line"><span>${h(x ? x.name : '习惯')}</span><small>${r.skip ? '跳过' : dur(r.secs)}${x && !r.skip ? ` / 计划 ${x.mins} 分钟` : ''}</small></div>`; }).join('')}</div></div><footer class="foot"><button class="cta pill" data-act="back">完成</button></footer>`;
    }
    const r = S.run, g = r && goal(r.goalId); if (!g) return '';
    const x = g.items[r.idx], nx = g.items[r.idx + 1];
    return `${night}<div class="scroll runner"><header class="whead">${xBtn('back', 'down', '收起')}<span class="dots">${g.items.map((_, i) => `<i class="${i === r.idx ? 'on' : i < r.idx ? 'past' : ''}"></i>`).join('')}</span></header>
<h2>${h(x.name)}</h2><p>${h(g.name)} · ${r.idx + 1}/${g.items.length}</p>
<div class="dial"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="90"/><circle id="arc" cx="100" cy="100" r="90" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/></svg><div><b id="clock">--:--</b><small id="clockn"></small></div></div>
<div class="rbtn"><button data-act="runSkip" aria-label="跳过">${I('skip')}<span>跳过</span></button><button class="main" data-act="runNext">${I('check')}<span>完成</span></button><button data-act="runPause" aria-label="${r.at ? '暂停' : '继续'}">${I(r.at ? 'pause' : 'play')}<span>${r.at ? '暂停' : '继续'}</span></button></div>
<p class="nx">${nx ? `接下来：${h(nx.name)}，${nx.mins} 分钟` : '这是最后一个'}</p><button class="txt" data-act="runQuit">结束这次流程</button></div>`;
  };
  let lock = null, buzzed = '';
  async function wake(on) {
    try {
      if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
      if (!on && lock) { await lock.release(); lock = null; }
    } catch (e) { lock = null; }
  }
  function tick() {
    const v = top(); if (v.k !== 'run' || v.sum || !S.run) return;
    const g = goal(S.run.goalId), el = document.getElementById('clock'); if (!g || !el) return;
    const total = g.items[S.run.idx].mins * 60, s = runSecs(), left = total - s;
    el.textContent = (left < 0 ? '+' : '') + clock(left < 0 ? left : Math.ceil(left));
    document.getElementById('clockn').textContent = left < 0 ? '超过计划时间，不着急' : S.run.at ? `计划 ${total / 60} 分钟` : '已暂停';
    document.getElementById('arc').setAttribute('stroke-dashoffset', Math.min(100, s / total * 100).toFixed(2));
    const key = S.run.date + S.run.idx + S.run.goalId;
    if (left <= 0 && buzzed !== key) { buzzed = key; if (left > -3 && navigator.vibrate) navigator.vibrate([180, 90, 180]); }
  }
  setInterval(tick, 500);

  // ---------- 设置与其他弹层 ----------
  V.settings = () => {
    const arch = S.goals.filter(g => g.status === 'archived');
    return `${dayNight}<div class="scroll"><header class="phead">${xBtn('back', 'back', '返回')}<h2>设置</h2></header>
<h3 class="sec">习惯怎么计数</h3><div class="card">${seg('counter', [['momentum', '动量'], ['streak', '连续']], S.settings.counter)}<p class="tip l">${S.settings.counter === 'momentum' ? '做一次加 1，漏一次只减 1，不会清零。' : '数连续做到的次数，漏一次就重新开始。'}</p></div>
<h3 class="sec">数据</h3><div class="list acts"><button data-act="exportData">${I('down')}导出备份</button><button data-act="importData">${I('down', 'flip')}从备份恢复</button></div><p class="tip l pad">数据只存在这台手机的浏览器里，不会上传。换手机或清理浏览器前，记得先导出备份。</p>
${arch.length ? `<h3 class="sec">已归档<small>${arch.length}</small></h3><div class="cards">${arch.map(goalRow).join('')}</div>` : ''}
<h3 class="sec">放到手机桌面</h3><div class="card"><p class="tip l">在 Safari 里点分享按钮，选「添加到主屏幕」；安卓在浏览器菜单里选「添加到主屏幕」。之后像应用一样打开，数据也更不容易被浏览器清理。</p></div>
<button class="txt red" data-act="wipe">清空全部数据</button></div>`;
  };
  V.layout = () => `<div class="sbody"><h3 class="stitle">布局</h3><h3 class="lab">分组</h3>${seg('group', [['none', '不分组'], ['cat', '类别'], ['type', '类型'], ['month', '截止月']], S.settings.group)}<h3 class="lab">排序</h3>${seg('sort', [['created', '添加顺序'], ['progress', '进度'], ['end', '截止日期']], S.settings.sort)}<button class="cta" data-act="back">完成</button></div>`;
  V.years = () => {
    const cy = L.year(L.today()), ys = [...new Set([...S.goals.map(g => g.year), cy, cy + 1])].sort();
    return `<div class="sbody"><h3 class="stitle">选择年份</h3><div class="list pick">${ys.map(y => `<button data-act="yearPick" data-v="${y}" class="${y === year ? 'on' : ''}"><i>${y === year ? I('check') : ''}</i>${y} 年<small>${yearGoals(y).length} 个目标</small></button>`).join('')}</div></div>`;
  };
  V.month = v => {
    const y = L.year(v.at), m = Number(v.at.slice(5, 7)), t = L.today(), pre = v.at.slice(0, 7);
    let n = 0, days = 0;
    const g = monthGrid(y, m, (d, k) => { const a = d > t ? 0 : activity(d); n += a; if (a) days++; return `<span class="heat h${Math.min(4, a)} ${d === t ? 'now' : ''}">${k}</span>`; });
    return `<div class="sbody"><div class="cnav"><button data-act="mgo" data-n="-1" aria-label="上个月">${I('back')}</button><b>${y} 年 ${m} 月</b><button data-act="mgo" data-n="1" aria-label="下个月">${I('chev')}</button></div><div class="stats">${stat(days, '行动天数')}${stat(n, '行动次数')}${stat(S.journal.filter(j => j.date.startsWith(pre)).length, '日记')}</div>${g}</div>`;
  };
  V.log = v => {
    const g = goal(v.id); if (!g) return '';
    return `<div class="sbody"><h3 class="stitle">${h(g.name)}</h3><p class="qline c">${g.mode === 'sum' ? '这次增加了多少？' : '现在是多少？'}</p><div class="lognum"><button data-act="logStep" data-n="-1" aria-label="减少">${I('minus')}</button><label><input id="logv" data-bindv="value" data-enter="logSave" inputmode="decimal" value="${h(v.value)}" autocomplete="off" aria-label="数值"><span>${h(g.unit)}</span></label><button data-act="logStep" data-n="1" aria-label="增加">${I('plus')}</button></div>
<div class="list form"><label>日期<input type="date" data-bindv="date" max="${L.today()}" value="${h(v.date)}"></label></div><button class="cta" data-act="logSave">记下</button></div>`;
  };
  V.gmenu = v => { const g = goal(v.id); if (!g) return ''; return `<div class="sbody"><h3 class="stitle">${h(g.name)}</h3><div class="list acts"><button data-act="editGoal">${I('pencil')}编辑</button>${g.status === 'active' ? `<button data-act="finish">${I('check')}标记为已完成</button><button data-act="setStatus" data-v="archived">${I('tray')}归档，不再显示</button>` : `<button data-act="setStatus" data-v="active">${I('leaf')}${g.status === 'done' ? '恢复为进行中' : '取消归档'}</button>`}<button class="red" data-act="delGoal">${I('trash')}删除</button></div></div>`; };
  V.confirm = v => `<div class="sbody cf"><div class="cico ${v.good ? 'good' : ''}">${v.good ? A.acorn('happy') : I(v.icon || 'trash')}</div><h3>${h(v.title)}</h3><p>${h(v.text)}</p><button class="cta pill ${v.good ? '' : 'danger'}" data-act="cfOk">${h(v.ok)}</button><button class="txt" data-act="back">${h(v.no)}</button></div>`;
  V.intro = () => `${A.stars(110, 7, 430, 600)}<div class="ihill">${A.hills()}${A.stars(80, 31, 430, 500, ['#55629a', '#55629a', '#c79f45'])}</div><button class="tapall" data-act="introDone"><span class="logo xl">${A.acorn('happy')}<svg viewBox="0 0 190 56" role="img" aria-label="新年目标"><text x="95" y="43" text-anchor="middle">新年目标</text></svg></span><em>把一年的目标，种成一棵树</em><small>轻点继续</small></button>`;

  // ================= 交互 =================
  const say1 = g => { const t = L.today(), m = S.settings.counter === 'streak' ? L.streak(g, t) : L.momentum(g, t); toast(S.settings.counter === 'streak' ? `做到了，已连续 ${m} ${g.sched.type === 'weekly' ? '周' : '次'}` : `做到了，动量 ${m}`, 'happy'); };
  const askDone = g => confirmSheet({ good: 1, title: '目标达成！', text: `要把「${g.name}」标记为已完成吗？`, ok: '标记为已完成', no: '先不标记', fn: () => { g.status = 'done'; g.doneAt = L.today(); save(); } });
  const wizTop = () => [...stack].reverse().find(v => v.k === 'wizard' || v.k === 'edit');
  const shiftMonth = (s, n) => { const [y, m] = s.split('-').map(Number); return L.ds(new Date(y, m - 1 + n, 1, 12)); };
  const focus = id => setTimeout(() => { const e = document.getElementById(id); if (e) e.focus(); }, 60);
  const dirty = v => JSON.stringify(v.d) !== v.orig;

  function finalize(d) { // 草稿 → 正式目标
    const o = clone(d);
    o.name = o.name.trim(); o.from = Number(o.from); o.to = Number(o.to);
    if (o.type !== 'target') { delete o.from; delete o.to; }
    return L.normGoal(o);
  }

  const ACT = {
    back: goBack,
    introDone() { S.settings.intro = true; save(); close(); },
    today: () => open('today', { tm: false }), journal: () => open('journal', { q: '', mood: 0, g: '', day: '' }), settings: () => open('settings'),
    layout: () => sheet('layout'), years: () => sheet('years'), plot: () => open('plot'), catchup: () => open('catchup'),
    month() { const t = L.today(), cy = L.year(t); sheet('month', { at: year === cy ? t : year > cy ? `${year}-01-01` : `${year}-12-01` }); },
    mgo(d) { top().at = shiftMonth(top().at, +d.n); render(); },
    yearPick(d) { year = +d.v; close(); },
    group(d) { S.settings.group = d.v; commit(); }, sort(d) { S.settings.sort = d.v; commit(); }, counter(d) { S.settings.counter = d.v; commit(); },
    goal: d => open('goal', { id: d.id }),
    cfOk() { const v = top(); stack.pop(); v.fn(); render(); },

    // 新建 / 编辑
    newGoal() { const d = newDraft(); open('wizard', { d, i: 0, orig: JSON.stringify(d) }, 'cardpage'); },
    pickType(x) {
      const v = top(), d = v.d;
      if (d.type !== x.v) { const n = newDraft(); Object.assign(d, n, { type: x.v }); }
      v.i = 1; v.idea = 0; v.top0 = true; render();
    },
    pickTpl(x) {
      const d = top().d; d.tpl = x.v;
      if (x.v === 'blank') Object.assign(d, { name: '', cat: 'none', time: '', items: [{ id: L.uid(), name: '', mins: 5, link: '' }] });
      else { const r = D.routines[+x.v.slice(1)]; Object.assign(d, { name: r.name, cat: r.cat, time: r.time, items: r.items.map(i => ({ id: L.uid(), name: i.name, mins: i.mins, link: '' })) }); d.sched = Object.assign(newDraft().sched, clone(r.sched || { type: 'daily' })); }
      render();
    },
    wizNext() {
      const v = top(), steps = flow(v.d), p = problem(v.d, steps[v.i]);
      if (p) return toast(p);
      if (v.i < steps.length - 1) { v.i++; v.top0 = true; if (document.activeElement) document.activeElement.blur(); return render(); }
      const g = finalize(v.d); if (!g) return toast('还有内容没填好，请往前检查一下');
      g.id = L.uid(); g.created = Date.now(); S.goals.push(g); save();
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      stack.pop(); if (!stack.some(x => x.k === 'plot')) stack.push({ k: 'plot', t: 'page' });
      render(); toast(`「${g.name}」种下了`, 'happy');
    },
    wizBack() {
      const v = top();
      if (v.k === 'wizard' && v.i > 0) { v.i--; v.top0 = true; return render(); }
      if (!dirty(v)) return close();
      confirmSheet({ title: v.k === 'edit' ? '放弃修改？' : '放弃这个目标？', text: v.k === 'edit' ? '刚才改动的内容不会保存。' : '你输入的所有信息都将丢失。', ok: '不保存', no: '继续编辑', fn: () => { stack.pop(); } });
    },
    moreIdeas() { const v = top(); v.idea = ((v.idea || 0) + 1) % D.ideas[v.d.type].length; render(); },
    pickIdea(x) {
      const v = top(), d = v.d, i = clone(D.ideas[d.type][v.idea || 0][+x.n]);
      d.name = i.name; d.cat = i.cat;
      if (i.sched) d.sched = Object.assign(newDraft().sched, i.sched);
      if (i.mode) Object.assign(d, { mode: i.mode, unit: i.unit, from: String(i.from), to: String(i.to) });
      if (i.steps) d.steps = i.steps.map(title => ({ id: L.uid(), title, due: '' }));
      v.top0 = true; render();
    },
    catOpen: () => sheet('cats', { cur: wizTop().d.cat }),
    catPick(x) { wizTop().d.cat = x.id; close(); },
    catNew() { sheet('catnew', { name: '', icon: A.catIcons[0], color: D.colors[1] }); },
    catColor(x) { top().color = x.v; render(); }, catIcon(x) { top().icon = x.v; render(); },
    catSave() { const v = top(), n = v.name.trim(); if (!n) return toast('给类别起个名字'); const c = { id: L.uid(), name: n, icon: v.icon, color: v.color }; S.cats.push(c); wizTop().d.cat = c.id; save(); close(2); },
    schedType(x) { top().d.sched.type = x.v; render(); },
    schedDay(x) { const s = top().d.sched, n = +x.n; s.days = s.days.includes(n) ? s.days.filter(i => i !== n) : s.days.concat(n); render(); },
    schedTimes(x) { const s = top().d.sched; s.times = Math.max(1, Math.min(7, s.times + +x.n)); render(); },
    schedEvery(x) { const s = top().d.sched; s.every = Math.max(2, Math.min(90, s.every + +x.n)); render(); },
    mode(x) { top().d.mode = x.v; render(); },
    addStep() { const d = top().d, s = { id: L.uid(), title: '', due: '' }; d.steps.push(s); render(); focus('st-' + s.id); },
    delStep(x) { const d = top().d; d.steps.splice(+x.n, 1); render(); },
    addItem() { const d = top().d, s = { id: L.uid(), name: '', mins: 5, link: '' }; d.items.push(s); render(); focus('it-' + s.id); },
    delItem(x) { top().d.items.splice(+x.n, 1); render(); },
    upItem(x) { const a = top().d.items, i = +x.n; if (i) { [a[i - 1], a[i]] = [a[i], a[i - 1]]; render(); } },
    itemMins(x) { const i = top().d.items[+x.i], n = +x.n; i.mins = Math.max(1, Math.min(180, i.mins + (n > 0 ? (i.mins >= 10 ? 5 : 1) : (i.mins > 10 ? -5 : -1)))); render(); },
    editGoal() { const g = goal(top().id); stack.pop(); const d = clone(g); if (d.type === 'target') { d.from = String(d.from); d.to = String(d.to); } open('edit', { d, orig: JSON.stringify(d) }, 'cardpage'); },
    editSave() {
      const v = top(), p = flow(v.d).filter(x => x !== 'type' && x !== 'tpl').map(x => problem(v.d, x)).find(Boolean);
      if (p) return toast(p);
      const g = finalize(v.d); if (!g) return toast('还有内容没填好');
      if (S.run && S.run.goalId === g.id) S.run = null; // 流程内容可能变了，未完成的计时作废
      S.goals[S.goals.findIndex(x => x.id === g.id)] = g; save();
      stack.forEach(x => { if (x.k === 'goal' && x.id === g.id) x.cal = null; });
      close(); toast('已保存');
    },

    // 目标操作
    goalMenu() { sheet('gmenu', { id: top().id }); },
    finish() {
      const v = top(), g = goal(v.id); if (v.k === 'gmenu') stack.pop();
      g.status = 'done'; g.doneAt = L.today(); commit(); toast('恭喜，长成了一棵大树', 'happy');
    },
    setStatus(x) { const g = goal(top().id); g.status = x.v; g.doneAt = null; if (x.v === 'archived' && S.run && S.run.goalId === g.id) S.run = null; save(); close(); toast(x.v === 'archived' ? '已归档，可以在设置里找回' : '已恢复'); },
    delGoal() {
      const g = goal(top().id); stack.pop();
      confirmSheet({ title: '删除这个目标？', text: `「${g.name}」的打卡和记录会一起删除，无法恢复。日记会保留。`, ok: '删除', no: '取消', fn: () => { S.goals = S.goals.filter(x => x.id !== g.id); if (S.run && S.run.goalId === g.id) S.run = null; stack = stack.filter(x => !(x.k === 'goal' && x.id === g.id)); save(); toast('已删除'); } });
    },
    toggleDay(x) {
      const g = goal(x.id), on = !g.done[x.d];
      if (on) g.done[x.d] = 1; else delete g.done[x.d];
      commit(); if (on) say1(g);
    },
    calMode(x) { top().cal.mode = x.v; render(); },
    calGo(x) { const c = top().cal, n = +x.n; c.at = c.mode === 'week' ? L.add(c.at, 7 * n) : shiftMonth(c.at, c.mode === 'year' ? 12 * n : n); render(); },
    stepDone(x) {
      const g = goal(x.id), s = g.steps.find(i => i.id === x.s);
      s.done = !s.done; s.doneAt = s.done ? L.today() : null; commit();
      if (s.done) { if (g.steps.every(i => i.done) && g.status === 'active') askDone(g); else toast('又往前一步', 'happy'); }
    },
    quickStep() { const v = top(), g = goal(v.id), n = (v.newStep || '').trim(); if (!n) return toast('先写下这一步'); g.steps.push({ id: L.uid(), title: n, due: '', done: false, doneAt: null }); v.newStep = ''; commit(); },
    postpone(x) { const s = goal(x.id).steps.find(i => i.id === x.s); s.due = L.add(L.today(), +x.n); commit(); toast(`改到 ${L.fmt(s.due, L.today())}`); },
    pass(x) { const g = goal(x.id), t = L.today(); g.passed = L.isRepeat(g) ? L.add(t, -1) : t; commit(); },
    logOpen(x) { const g = goal(x.id); sheet('log', { id: g.id, value: g.mode === 'sum' ? '1' : String(L.value(g)), date: L.today() }); },
    logStep(x) { const v = top(), n = Number(v.value) || 0, k = Math.abs(n) >= 1000 ? 100 : Math.abs(n) >= 200 ? 10 : goal(v.id).mode === 'latest' && Math.abs(n) < 200 ? .1 : 1; v.value = String(Math.round((n + k * +x.n) * 100) / 100); render(); },
    logSave() {
      const v = top(), g = goal(v.id);
      if (!numOk(v.value)) return toast('请填一个数字');
      if (g.mode === 'sum' && Number(v.value) === 0) return toast('增加的数不能是 0');
      if (!L.isDate(v.date) || v.date > L.today()) return toast('日期要在今天或之前');
      const was = L.targetPct(g); g.entries.push({ id: L.uid(), date: v.date, value: Number(v.value) }); g.passed = null; save(); close();
      if (was < 1 && L.targetPct(g) >= 1 && g.status === 'active') askDone(g); else toast('记下了', 'happy');
    },
    delEntry(x) { const g = goal(top().id), e = g.entries.find(i => i.id === x.id); confirmSheet({ title: '删除这条记录？', text: `${L.fmt(e.date, L.today())}：${L.num(e.value)} ${g.unit}`, ok: '删除', no: '取消', fn: () => { g.entries = g.entries.filter(i => i.id !== x.id); save(); } }); },
    allEntries() { top().all = true; render(); },

    // 三件事
    threeDay(x) { top().tm = x.v === '1'; render(); },
    threeAdd: x => { sheet('threeadd', { d: x.d, text: '', goalId: '' }); },
    threePick(x) { const v = top(); v.text = x.x; v.goalId = x.g; ACT.threeSave(); },
    threeSave() { const v = top(), n = (v.text || '').trim(); if (!n) return toast('先写下这件事'); (S.three[v.d] = S.three[v.d] || []).push({ id: L.uid(), text: n, goalId: v.goalId, done: false }); save(); close(); },
    threeDone(x) { const a = S.three[x.d], i = a.find(k => k.id === x.id); i.done = !i.done; commit(); if (i.done) toast(a.length >= 3 && a.every(k => k.done) ? '三件事都做到了' : '完成一件', 'happy'); },
    threeDel(x) { S.three[x.d] = S.three[x.d].filter(k => k.id !== x.id); if (!S.three[x.d].length) delete S.three[x.d]; commit(); },
    carry() {
      const t = L.today(), y = L.add(t, -1), list = S.three[t] = S.three[t] || [];
      const mv = S.three[y].filter(k => !k.done).slice(0, 3 - list.filter(k => !k.done).length);
      S.three[y] = S.three[y].filter(k => !mv.includes(k)); if (!S.three[y].length) delete S.three[y];
      list.push(...mv); commit();
    },

    // 日记
    moodWrite: x => { sheet('write', { text: '', mood: +x.n, goalId: '', date: L.today(), q: '', kind: 'day' }); },
    write(x) { const g = goal(x.goal); sheet('write', { text: '', mood: 0, goalId: g ? g.id : '', date: x.d || L.today(), q: g && x.q ? L.question(g, L.today()) : '', kind: g ? 'goal' : 'day' }); focus('wtext'); },
    jopen(x) { sheet('write', clone(S.journal.find(j => j.id === x.id))); },
    wmood(x) { const v = top(); v.mood = v.mood === +x.n ? 0 : +x.n; render(); },
    wsave() {
      const v = top(), text = (v.text || '').trim();
      if (!text && !v.mood) return toast('写一句，或者选个心情');
      if (!L.isDate(v.date) || v.date > L.today()) return toast('日期要在今天或之前');
      const j = { id: v.id || L.uid(), date: v.date, text, mood: v.mood, goalId: v.goalId || '', kind: v.kind, q: v.q || '', week: v.week || '', ts: v.ts || Date.now() };
      const i = S.journal.findIndex(k => k.id === j.id); if (i >= 0) S.journal[i] = j; else S.journal.push(j);
      save(); close(); toast('写好了，长出一片叶子', 'happy');
    },
    wdel() { const id = top().id; stack.pop(); confirmSheet({ title: '删除这条日记？', text: '删除后无法恢复。', ok: '删除', no: '取消', fn: () => { S.journal = S.journal.filter(j => j.id !== id); save(); } }); },
    jgo(x) { const v = top(); v.at = shiftMonth(v.at, +x.n); render(); },
    jday(x) { const v = top(); v.day = v.day === x.d ? '' : x.d; render(); },
    jmore() { const v = top(); v.lim = (v.lim || 40) + 60; render(); },
    review: () => open('review', { week: L.reviewWeek(L.today()), mood: 0, a: {} }),
    reviewBack() { const v = top(); if (!v.mood && !Object.values(v.a).some(x => x && x.trim())) return close(); confirmSheet({ icon: 'leaf', title: '不保存这次复盘？', text: '已经写下的内容会丢失。', ok: '不保存', no: '继续写', fn: () => { stack.pop(); } }); },
    rmood(x) { const v = top(); v.mood = v.mood === +x.n ? 0 : +x.n; render(); },
    rsave() {
      const v = top(), date = L.min(L.add(v.week, 6), L.today()); let n = 0;
      const put = (text, goalId, q, mood) => { if (!text && !mood) return; n++; S.journal.push({ id: L.uid(), date, text, mood, goalId, kind: 'week', q, week: v.week, ts: Date.now() + n }); };
      Object.keys(v.a).forEach(k => { const x = (v.a[k] || '').trim(); if (k !== 'all' && x && goal(k)) put(x, k, L.question(goal(k), date), 0); });
      put((v.a.all || '').trim(), '', '这一周整体感觉', v.mood);
      if (!n) return toast('写一句，或者选个心情');
      save(); close(); toast('复盘写好了', 'happy');
    },

    // 日常流程
    runStart(x) {
      const go = () => { const g = goal(x.id); S.run = { goalId: g.id, date: L.today(), idx: 0, at: Date.now(), acc: 0, log: [] }; save(); open('run', { id: g.id }); wake(true); tick(); };
      if (S.run && S.run.goalId === x.id) { open('run', { id: x.id }); wake(true); return tick(); }
      if (S.run) return confirmSheet({ icon: 'clock', title: '换一套流程？', text: `「${goal(S.run.goalId).name}」还没做完，换了就不再继续。`, ok: '开始新的', no: '取消', fn: go });
      go();
    },
    runPause() { const r = S.run; if (r.at) { r.acc += Date.now() - r.at; r.at = 0; wake(false); } else { r.at = Date.now(); wake(true); } commit(); tick(); },
    runNext: () => runStep(false), runSkip: () => runStep(true),
    runQuit() { confirmSheet({ icon: 'clock', title: '结束这次流程？', text: S.run.log.some(r => !r.skip) ? '已完成的部分会记下来。' : '还没有完成的部分，这次不会记录。', ok: '结束', no: '继续做', fn: () => { runEnd(true); } }); },

    // 数据
    exportData() {
      const name = `新年目标备份-${L.today()}.json`, blob = new Blob([JSON.stringify(S)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000); toast('备份文件已生成');
    },
    importData() {
      const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
      i.onchange = async () => {
        let n; try { const raw = JSON.parse(await i.files[0].text()); if (!raw || !Array.isArray(raw.goals)) throw 0; n = norm(raw); } catch (e) { return toast('这不是新年目标的备份文件'); }
        confirmSheet({ icon: 'tray', title: '用备份替换现有数据？', text: `备份里有 ${n.goals.length} 个目标、${n.journal.length} 条日记。手机上现有的 ${S.goals.length} 个目标会被替换。`, ok: '替换', no: '取消', fn: () => { n.settings.intro = true; S = n; year = defaultYear(); stack = []; save(); toast('已恢复', 'happy'); } });
      };
      i.click();
    },
    wipe() { confirmSheet({ title: '清空全部数据？', text: `${S.goals.length} 个目标和 ${S.journal.length} 条日记会被永久删除，无法恢复。`, ok: '清空', no: '取消', fn: () => { S = L.empty(); S.settings.intro = true; year = defaultYear(); stack = []; save(); toast('已清空'); } }); }
  };
  function runStep(skip) {
    const r = S.run, g = goal(r.goalId), x = g.items[r.idx];
    r.log.push({ id: x.id, secs: Math.round(runSecs()), skip });
    if (!skip && x.link) { const k = goal(x.link); if (k && k.type === 'habit' && k.status === 'active' && L.inRange(k, r.date)) k.done[r.date] = 1; }
    if (r.idx >= g.items.length - 1) { runEnd(false); return render(); }
    r.idx++; r.acc = 0; r.at = Date.now(); wake(true); commit(); tick();
  }
  function runEnd(quit) {
    const r = S.run, g = goal(r.goalId), v = [...stack].reverse().find(x => x.k === 'run');
    const ok = r.log.some(x => !x.skip);
    if (ok) { g.runs[r.date] = r.log; if (L.inRange(g, r.date)) g.done[r.date] = 1; }
    S.run = null; save(); wake(false);
    if (quit && !ok) stack = stack.filter(x => x !== v); else if (v) v.sum = r.log;
  }

  // ================= 事件 =================
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (b) { if (!b.disabled && ACT[b.dataset.act]) ACT[b.dataset.act](b.dataset); return; }
    const v = top(); // 点弹层外面关闭
    if (v.t === 'sheet' && e.target === v.el) goBack();
  });
  const setPath = (o, p, val) => { const k = p.split('.'); while (k.length > 1) o = o[k.shift()]; o[k[0]] = val; };
  function syncCta() { // 输入时只更新按钮状态，不重画页面
    const v = top(), b = v.el && v.el.querySelector('.foot .cta'); if (!b || !v.d) return;
    const list = v.k === 'edit' ? flow(v.d).filter(x => x !== 'type' && x !== 'tpl') : [flow(v.d)[v.i]];
    b.classList.toggle('off', list.some(s => problem(v.d, s)));
  }
  document.addEventListener('input', e => {
    const x = e.target, v = top();
    if (x.dataset.bind) { setPath(v.d, x.dataset.bind, x.value); if (x.dataset.re) render(); else syncCta(); }
    else if (x.dataset.bindv) setPath(v, x.dataset.bindv, x.value);
    else if (x.dataset.search) { v.q = x.value; document.getElementById('jlist').innerHTML = jlist(v); }
  });
  document.addEventListener('change', e => {
    const x = e.target, v = top(), k = x.dataset.ch; if (!k) return;
    if (k === 'jgoal') { v.g = x.value; render(); }
    if (k === 'jmood') { v.mood = +x.value; render(); }
    if (k === 'stepDue') { const s = goal(x.dataset.id).steps.find(i => i.id === x.dataset.s); s.due = L.isDate(x.value) ? x.value : ''; commit(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && stack.length) return goBack();
    if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;
    const a = e.target.dataset && e.target.dataset.enter;
    if (a) { e.preventDefault(); ACT[a](e.target.dataset); } else if (e.target.id === 'gname') e.target.blur();
  });
  // 走势图：按住滑动看每个点
  function scrub(e) {
    const c = e.target.closest && e.target.closest('.chart'); if (!c || (e.type === 'pointermove' && e.pointerType === 'mouse' && !e.buttons)) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 340, pts = JSON.parse(c.dataset.pts);
    const p = pts.reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a)), dot = c.querySelector('.dot');
    dot.setAttribute('cx', p[0]); dot.setAttribute('cy', p[1]); document.getElementById('scrub').textContent = p[2];
  }
  document.addEventListener('pointerdown', scrub); document.addEventListener('pointermove', scrub);
  // 弹层顶部横条可以下拉关闭
  let drag = null;
  document.addEventListener('pointerdown', e => { const v = top(), b = v.t === 'sheet' && v.el.querySelector('.sbody'); if (b && b.contains(e.target) && e.clientY - b.getBoundingClientRect().top < 34) drag = { y: e.clientY, b }; });
  document.addEventListener('pointermove', e => { if (drag) drag.b.style.transform = `translateY(${Math.max(0, e.clientY - drag.y)}px)`; });
  const drop = e => { if (!drag) return; const d = drag; drag = null; if (e.type === 'pointerup' && e.clientY - d.y > 70) goBack(); else d.b.style.transform = ''; };
  document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop);

  // 跨天、切回前台、其他标签页改了数据
  let day = L.today();
  const fresh = () => { if (L.today() !== day) { const wasDefault = year === defYear; day = L.today(); defYear = defaultYear(); if (wasDefault) year = defYear; render(); } };
  let defYear = year;
  setInterval(fresh, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { fresh(); tick(); if (top().k === 'run' && S.run && S.run.at) wake(true); } });
  addEventListener('storage', e => { if (e.key === KEY) { S = load(); stack = stack.filter(v => !v.id || goal(v.id) || v.k === 'write').filter(v => v.k !== 'run' || v.sum || S.run); render(); } });

  render();
  if (!S.settings.intro) open('intro');
  if (loadFailed) toast('之前的数据读取失败，已留存一份原始副本');
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
