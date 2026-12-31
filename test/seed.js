// 开发时用：在浏览器控制台运行，把日期拨到 2027-07-14 并灌入示例数据（会覆盖当前数据）
(function () {
  L.now = () => new Date(2027, 6, 14, 20);
  const T = L.today(), done = (s, f) => { const o = {}; let i = 0; for (let d = s; d < T; d = L.add(d, 1), i++) if (f(d, i)) o[d] = 1; return o; };
  const base = { year: 2027, start: '2027-01-01', end: '2027-12-31' };
  const goals = [
    { id: 'h1', type: 'habit', name: '每天早上拉伸', cat: 'health', why: '腰好了，坐一天也不难受', sched: { type: 'daily' }, done: done('2027-01-01', (d, i) => i % 7 !== 3 && i % 11 !== 0) },
    { id: 'h2', type: 'habit', name: '每周跑步 3 次', cat: 'health', sched: { type: 'weekly', times: 3 }, done: done('2027-01-01', d => [1, 3, 6].includes(L.dow(d))) },
    { id: 'r1', type: 'routine', name: '简单早晨', cat: 'self', time: '07:00', sched: { type: 'days', days: [1, 2, 3, 4, 5] }, done: done('2027-06-01', (d, i) => L.dow(d) % 6 && i % 5), items: [{ id: 'a', name: '整理床铺', mins: 2 }, { id: 'b', name: '拉伸', mins: 5, link: 'h1' }, { id: 'c', name: '吃早餐', mins: 10 }], runs: { '2027-07-13': [{ id: 'a', secs: 95 }, { id: 'b', secs: 320 }, { id: 'c', secs: 0, skip: true }] } },
    { id: 't1', type: 'target', name: '读完 24 本书', cat: 'study', mode: 'sum', from: 0, to: 24, unit: '本', entries: ['01-20', '02-11', '03-02', '03-30', '04-22', '05-15', '06-01', '06-28'].map((d, i) => ({ id: 'e' + i, date: '2027-' + d, value: 1 })) },
    { id: 't2', type: 'target', name: '体重降到 65 公斤', cat: 'health', mode: 'latest', from: 72, to: 65, unit: '公斤', entries: [['01-05', 72.4], ['02-10', 71.2], ['04-01', 69.5], ['06-10', 67.8], ['07-12', 66.9]].map(([d, v], i) => ({ id: 'w' + i, date: '2027-' + d, value: v })) },
    { id: 's1', type: 'steps', name: '学会游泳', cat: 'health', steps: [{ id: 'p1', title: '找好泳馆和教练', due: '2027-03-01', done: true, doneAt: '2027-02-20' }, { id: 'p2', title: '学会换气', due: '2027-07-01' }, { id: 'p3', title: '不停歇游 25 米', due: '2027-07-18' }] },
    { id: 's2', type: 'steps', name: '做一份全年预算', cat: 'money', status: 'done', doneAt: '2027-02-03', steps: [{ id: 'q1', title: '定每月上限', done: true, doneAt: '2027-02-03' }] }
  ].map((g, i) => Object.assign({}, base, { created: i }, g));
  localStorage.setItem('xinnianmubiao.v1', JSON.stringify({ v: 1, goals, settings: { intro: true }, three: { '2027-07-14': [{ id: 'x1', text: '把方案初稿发出去', done: true }, { id: 'x2', text: '约泳馆教练', goalId: 's1' }], '2027-07-13': [{ id: 'x3', text: '整理旅行照片' }] }, journal: [{ id: 'j1', date: '2027-07-12', text: '今天跑了 6 公里，状态不错。', mood: 5, goalId: 'h2', kind: 'goal', ts: 2 }, { id: 'j2', date: '2027-07-05', text: '这两周出差多，早上起不来。', mood: 2, goalId: 'h1', kind: 'week', week: '2027-06-28', q: '没做到的那几天，有什么共同点？', ts: 1 }] }));
  dispatchEvent(new StorageEvent('storage', { key: 'xinnianmubiao.v1' }));
  document.dispatchEvent(new Event('visibilitychange'));
})();
