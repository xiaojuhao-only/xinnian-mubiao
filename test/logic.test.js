// 运行：node test/logic.test.js
const assert = require('assert');
const path = require('path');
const L = require(path.join(__dirname, '..', 'logic.js'));
L.now = () => new Date(2027, 2, 10, 9); // 2027-03-10 周三
const T = L.today();
const mk = o => L.normGoal(Object.assign({ type: 'habit', name: 'x', start: '2027-03-01', end: '2027-12-31', sched: { type: 'daily' } }, o));
const days = (...a) => Object.fromEntries(a.map(d => ['2027-03-' + String(d).padStart(2, '0'), 1]));
let n = 0;
const t = (name, fn) => { fn(); n++; };

t('日期', () => {
  assert.equal(T, '2027-03-10');
  assert.equal(L.add('2026-12-31', 1), '2027-01-01');
  assert.equal(L.diff('2027-01-01', '2028-01-01'), 365);
  assert.equal(L.weekStart('2027-03-14'), '2027-03-08'); // 周日归到前一个周一
  assert.equal(L.isDate('2027-02-30'), false);
  assert.equal(L.fmt('2026-12-31', T), '2026 年 12 月 31 日');
});
t('动量：漏一天只减 1，且今天没做不扣', () => {
  // 1~5 做了 = 5，6 漏 = 4，7~9 做 = 7，今天 10 未做 = 7
  assert.equal(L.momentum(mk({ done: days(1, 2, 3, 4, 5, 7, 8, 9) }), T), 7);
  assert.equal(L.momentum(mk({ done: days(1, 2, 3, 4, 5, 7, 8, 9, 10) }), T), 8);
  assert.equal(L.momentum(mk({ done: {} }), T), 0);
  assert.equal(L.momentum(mk({ done: days(9) }), T), 1); // 前面全漏不会变负
});
t('连续和坚持率', () => {
  const g = mk({ done: days(1, 2, 3, 4, 5, 7, 8, 9) });
  assert.equal(L.streak(g, T), 3);
  assert.equal(L.consistency(g, T), 8 / 9);
  assert.equal(L.consistency(mk({ start: '2027-04-01' }), T), null);
});
t('指定星期', () => {
  const g = mk({ sched: { type: 'days', days: [1, 3, 5] }, done: days(1, 3, 5) }); // 8 日周一漏
  assert.equal(L.momentum(g, T), 2);
  assert.equal(L.dueToday(g, T), true);
  assert.equal(L.dueToday(g, '2027-03-11'), false);
  assert.equal(L.schedText(g.sched), '每周一、三、五');
  assert.equal(L.schedText({ type: 'days', days: [0, 6] }), '周末');
});
t('每周 N 次', () => {
  const g = mk({ sched: { type: 'weekly', times: 3 }, done: days(1, 2, 9) }); // 首周 2/3，本周 1/3 进行中
  assert.equal(L.momentum(g, T), 2); // 2 - 1 + 1
  assert.equal(L.consistency(g, T), 3 / 4);
  assert.equal(L.streak(g, T), 0);
  assert.equal(L.dueToday(g, T), true);
  const h = mk({ sched: { type: 'weekly', times: 3 }, done: days(1, 2, 3, 8, 9, 10) });
  assert.equal(L.streak(h, T), 2);
  assert.equal(L.dueToday(h, '2027-03-11'), false);
  assert.equal(L.dueToday(h, T), true); // 今天已做，仍显示为已完成
  const p = mk({ start: '2027-03-06', sched: { type: 'weekly', times: 5 }, done: days(6, 7) }); // 首周只剩 2 天
  assert.equal(L.momentum(p, T), 2);
});
t('每隔 N 天', () => {
  const g = mk({ sched: { type: 'interval', every: 3 }, done: days(1, 4) }); // 应做 1、4、7、10
  assert.equal(L.momentum(g, T), 1);
  assert.equal(L.dueToday(g, T), true);
});
t('目标值：累加和最新值，含往下降', () => {
  const s = mk({ type: 'target', mode: 'sum', from: 0, to: 24, unit: '本', start: '2027-01-01', entries: [{ date: '2027-02-01', value: 2 }, { date: '2027-01-10', value: 3 }] });
  assert.equal(L.value(s), 5);
  assert.equal(L.pace(s, T).k, 'on');
  const w = mk({ type: 'target', mode: 'latest', from: 75, to: 65, unit: '公斤', start: '2027-01-01', entries: [{ date: '2027-03-01', value: 70 }] });
  assert.equal(L.targetPct(w), 0.5);
  assert.equal(L.pace(w, T).k, 'ahead');
  assert.equal(L.targetPct(Object.assign({}, w, { entries: [{ date: T, value: 80 }] })), 0);
  assert.equal(L.pace(Object.assign({}, w, { entries: [] }), T).k, 'behind');
  assert.equal(mk({ type: 'target', from: 5, to: 5 }), null);
});
t('补救清单', () => {
  const h = mk({ done: days(3, 4, 5, 6, 7) }); // 近 7 天漏 8、9
  const s = mk({ type: 'steps', steps: [{ title: 'a', due: '2027-03-09' }, { title: 'b', due: T }, { title: 'c', due: '2027-03-01', done: true }] });
  const v = mk({ type: 'target', from: 0, to: 10 });
  const c = L.catchup([h, s, v], T);
  assert.deepEqual(c.map(x => x.kind), ['habit', 'step', 'target']);
  assert.deepEqual(c[0].dates, ['2027-03-08', '2027-03-09']);
  h.passed = '2027-03-09'; v.passed = '2027-03-10';
  assert.deepEqual(L.catchup([h, v], T), []);
});
t('复盘周', () => {
  assert.equal(L.reviewWeek('2027-03-14'), '2027-03-08');
  assert.equal(L.reviewWeek('2027-03-15'), '2027-03-08');
});
t('校验：脏数据不会混进来', () => {
  const s = L.normalize({
    goals: [{ type: 'habit', name: 'ok', id: '"><img>', done: { '2027-01-01': 1, bad: 1 } }, { type: '???', name: 'x' }, null],
    cats: [{ name: '自定', icon: '<script>', color: 'red;}' }], three: { bad: [], '2027-01-01': [{ text: 'a' }] },
    journal: [{ date: 'x', text: 'a' }, { date: '2027-01-01', text: 'b' }], run: { goalId: 'none' }
  }, ['home'], ['#fff']);
  assert.equal(s.goals.length, 1);
  assert.ok(/^[\w-]+$/.test(s.goals[0].id));
  assert.deepEqual(Object.keys(s.goals[0].done), ['2027-01-01']);
  assert.deepEqual([s.cats[0].icon, s.cats[0].color], ['home', '#fff']);
  assert.equal(s.journal.length, 1);
  assert.equal(s.run, null);
  assert.deepEqual(L.normalize(JSON.parse(JSON.stringify(s)), ['home'], ['#fff']), s); // 往返不变
});
console.log(`通过 ${n} 组`);
