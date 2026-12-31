/* 固定内容：类别、目标点子、日常流程模板 */
(function () {
  'use strict';
  const D = {};
  D.cats = [
    { id: 'health', name: '健康', icon: 'heart', color: '#d2604f' },
    { id: 'work', name: '事业', icon: 'work', color: '#4577d1' },
    { id: 'self', name: '个人', icon: 'star', color: '#8f5fd0' },
    { id: 'study', name: '学习', icon: 'book', color: '#2f9a8d' },
    { id: 'people', name: '人际关系', icon: 'people', color: '#d2568b' },
    { id: 'money', name: '财务', icon: 'cash', color: '#43965a' },
    { id: 'none', name: '未分类', icon: 'tray', color: '#868b95' }
  ];
  D.colors = ['#d2604f', '#d98a2b', '#b79a2e', '#43965a', '#2f9a8d', '#4577d1', '#8f5fd0', '#d2568b'];

  const every = { type: 'daily' }, on = (...d) => ({ type: 'days', days: d }), week = n => ({ type: 'weekly', times: n });
  D.ideas = {
    habit: [
      [
        { name: '每天早上拉伸', cat: 'health', sched: every },
        { name: '下班前写好明天的计划', cat: 'work', sched: on(1, 2, 3, 4, 5) },
        { name: '睡前一小时不看手机', cat: 'self', sched: every },
        { name: '每天背 20 个单词', cat: 'study', sched: every },
        { name: '每周给家人打个电话', cat: 'people', sched: week(1) },
        { name: '每周日看一次账单', cat: 'money', sched: on(0) }
      ], [
        { name: '每周跑步 3 次', cat: 'health', sched: week(3) },
        { name: '每天先做最难的一件事', cat: 'work', sched: on(1, 2, 3, 4, 5) },
        { name: '每天冥想 10 分钟', cat: 'self', sched: every },
        { name: '每天读书 30 分钟', cat: 'study', sched: every },
        { name: '每周约一位朋友', cat: 'people', sched: week(1) },
        { name: '每天记账', cat: 'money', sched: every }
      ]
    ],
    target: [
      [
        { name: '体重降到 65 公斤', cat: 'health', mode: 'latest', from: 72, to: 65, unit: '公斤' },
        { name: '写 24 篇工作复盘', cat: 'work', mode: 'sum', from: 0, to: 24, unit: '篇' },
        { name: '看 30 部好电影', cat: 'self', mode: 'sum', from: 0, to: 30, unit: '部' },
        { name: '读完 24 本书', cat: 'study', mode: 'sum', from: 0, to: 24, unit: '本' },
        { name: '在家请朋友吃饭 6 次', cat: 'people', mode: 'sum', from: 0, to: 6, unit: '次' },
        { name: '存下 5 万元', cat: 'money', mode: 'sum', from: 0, to: 50000, unit: '元' }
      ], [
        { name: '跑满 500 公里', cat: 'health', mode: 'sum', from: 0, to: 500, unit: '公里' },
        { name: '做 12 次分享', cat: 'work', mode: 'sum', from: 0, to: 12, unit: '次' },
        { name: '去 5 座新城市', cat: 'self', mode: 'sum', from: 0, to: 5, unit: '座' },
        { name: '学习 200 小时外语', cat: 'study', mode: 'sum', from: 0, to: 200, unit: '小时' },
        { name: '陪爸妈出门 10 次', cat: 'people', mode: 'sum', from: 0, to: 10, unit: '次' },
        { name: '还清 2 万元欠款', cat: 'money', mode: 'latest', from: 20000, to: 0, unit: '元' }
      ]
    ],
    steps: [
      [
        { name: '学会游泳', cat: 'health', steps: ['找好泳馆和教练', '学会换气', '不停歇游 25 米', '不停歇游 200 米'] },
        { name: '考下一个证书', cat: 'work', steps: ['确定考试并报名', '过完第一遍教材', '做 3 套真题', '参加考试'] },
        { name: '写完一篇短篇小说', cat: 'self', steps: ['写一页大纲', '完成初稿', '请两个人看', '改完定稿'] },
        { name: '学会编程做个小工具', cat: 'study', steps: ['选定语言和教程', '学完基础部分', '做出第一版', '给别人用一次'] },
        { name: '和朋友完成一次旅行', cat: 'people', steps: ['定下人和时间', '选好目的地', '订票订住宿', '出发'] },
        { name: '做一份全年预算', cat: 'money', steps: ['整理过去 3 个月支出', '分出固定和弹性支出', '定每月上限', '第一次月末对账'] }
      ], [
        { name: '跑完一次半程马拉松', cat: 'health', steps: ['跑完 5 公里', '跑完 10 公里', '跑完 15 公里', '完成比赛'] },
        { name: '换到更想做的岗位', cat: 'work', steps: ['写清楚想要什么', '更新简历', '聊 5 个相关的人', '完成面试'] },
        { name: '把家里彻底整理一遍', cat: 'self', steps: ['整理衣柜', '整理书桌', '整理厨房', '处理闲置物品'] },
        { name: '学会一首钢琴曲', cat: 'study', steps: ['选好曲子', '右手练熟', '左手练熟', '完整弹给别人听'] },
        { name: '拍一套全家福', cat: 'people', steps: ['约好全家时间', '选定摄影师', '拍摄', '洗出来送给家人'] },
        { name: '备好 6 个月应急金', cat: 'money', steps: ['算出每月必要支出', '存够 1 个月', '存够 3 个月', '存够 6 个月'] }
      ]
    ]
  };
  const it = (...a) => a.map(([name, mins]) => ({ name, mins }));
  D.routines = [
    { name: '简单早晨', icon: 'sunrise', text: '开启一天的六件小事。', cat: 'self', time: '07:00', items: it(['整理床铺', 2], ['喝一杯水', 1], ['洗漱', 8], ['拉伸', 5], ['吃早餐', 10], ['看一眼今日三件事', 2]) },
    { name: '动起来的早晨', icon: 'bright', text: '先见光、喝水、动一动，再打开手机。', cat: 'health', time: '06:30', items: it(['拉开窗帘', 1], ['喝一杯水', 1], ['快走或慢跑', 20], ['洗澡', 10], ['吃早餐', 10]) },
    { name: '睡前放松', icon: 'moon', text: '结束这一天，为明天做好准备。', cat: 'self', time: '22:00', items: it(['手机放到一边', 1], ['准备明天的东西', 5], ['设定明天三件事', 3], ['洗漱', 10], ['读几页书', 15]) },
    { name: '专注开工', icon: 'work', text: '上班后先进入状态，再看消息。', cat: 'work', time: '09:30', sched: on(1, 2, 3, 4, 5), items: it(['清理桌面', 2], ['写下今天最重要的事', 3], ['专注做第一件事', 45], ['起身活动', 5]) }
  ];
  window.D = D;
})();
