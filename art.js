/* 图形：图标、夜景、吉祥物「小橡果」、植物。全部是原创内联 SVG。 */
(function () {
  'use strict';
  const A = {};

  // ---------- 图标（24×24，f = 填充，s = 描边） ----------
  const f = d => `<path fill="currentColor" d="${d}"/>`;
  const s = (d, w) => `<path fill="none" stroke="currentColor" stroke-width="${w || 2.2}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const petals = (r, rx, ry) => Array.from({ length: 9 }, (_, i) => `<ellipse cx="12" cy="${12 - r}" rx="${rx}" ry="${ry}" fill="currentColor" transform="rotate(${i * 40} 12 12)"/>`).join('');
  const IC = {
    heart: f('M12 21C5 15.6 2 12.2 2 8.3 2 5.300 4.300 3 7.200 3 9.200 3 11 4.100 12 5.800 13 4.100 14.800 3 16.800 3 19.700 3 22 5.300 22 8.300 22 12.200 19 15.600 12 21Z'),
    work: f('M9 3h6a2 2 0 0 1 2 2v1h3a2 2 0 0 1 2 2v3.200c-6 2.700-14 2.700-20 0V8a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2Zm0 3h6V5H9ZM2 13.200c2.800 1.200 5.900 1.800 9 1.900V17h2v-1.900c3.100-.1 6.200-.7 9-1.900V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z'),
    star: `<path fill="currentColor" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round" d="m12 3 2.700 5.900 6.300.8-4.700 4.400 1.300 6.400L12 17.300l-5.600 3.200 1.300-6.400L3 9.700l6.300-.8Z"/>`,
    book: f('M11.200 5.200C9 3.500 5.500 3 2.600 3.500A.8.8 0 0 0 2 4.300v14.500c0 .5.400.8.9.8 2.900-.4 6 0 8.300 1.400ZM12.800 5.200C15 3.500 18.500 3 21.400 3.500a.8.8 0 0 1 .6.8v14.500c0 .5-.4.8-.9.8-2.900-.4-6 0-8.300 1.400Z'),
    people: f('M15.500 11a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400ZM6.500 11.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.500 19.500c0-3.700 3-6.500 7-6.500s7 2.800 7 6.500c0 .6-.5 1-1 1H9.500a1 1 0 0 1-1-1ZM1 18.500C1 15.300 3.400 13 6.500 13c.9 0 1.700.2 2.500.5-1.500 1.500-2.300 3.500-2.300 6H2a1 1 0 0 1-1-1Z'),
    cash: `<path fill="currentColor" fill-rule="evenodd" d="M3 5h18a1.500 1.500 0 0 1 1.500 1.500v11A1.500 1.500 0 0 1 21 19H3a1.500 1.500 0 0 1-1.500-1.500v-11A1.500 1.500 0 0 1 3 5Zm9 10.800a3.800 3.800 0 1 0 0-7.600 3.800 3.800 0 0 0 0 7.600ZM5 13.200a1.200 1.200 0 1 0 0-2.400 1.200 1.200 0 0 0 0 2.400Zm14 0a1.200 1.200 0 1 0 0-2.400 1.200 1.200 0 0 0 0 2.400Z"/>`,
    tray: `<path fill="currentColor" fill-rule="evenodd" d="M7 4h10c.7 0 1.300.3 1.700.9L22.500 11v6.500A2.500 2.500 0 0 1 20 20H4a2.500 2.500 0 0 1-2.500-2.500V11l3.800-6.100C5.700 4.300 6.300 4 7 4Zm.4 2L4.200 11.200H8c.6 0 1 .4 1 1a3 3 0 0 0 6 0c0-.6.4-1 1-1h3.800L16.600 6Z"/>`,
    home: f('M12 2.800 2.500 11c-.6.6-.2 1.500.6 1.500H4.500V20c0 .6.4 1 1 1H10v-5.500h4V21h4.500c.6 0 1-.4 1-1v-7.500h1.400c.8 0 1.200-.9.6-1.500Z'),
    music: f('M20 3v12.500a3.300 3.300 0 1 1-2-3V7.200l-8 1.600v9a3.300 3.300 0 1 1-2-3V6.200c0-.5.300-.9.800-1l10-2.200c.6-.1 1.200 0 1.200 0Z'),
    plane: f('M21.500 3.200c.9 0 1.200.9.8 1.600L14 20.600c-.4.8-1.600.7-1.800-.2l-1.700-6.900-6.900-1.700c-.9-.2-1-1.400-.2-1.800Z'),
    camera: `<path fill="currentColor" fill-rule="evenodd" d="M8.500 4h7l1.500 2.500h3A2.500 2.500 0 0 1 22.500 9v9A2.500 2.500 0 0 1 20 20.500H4A2.500 2.500 0 0 1 1.500 18V9A2.500 2.500 0 0 1 4 6.500h3Zm3.500 13.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9Z"/>`,
    brush: f('M20.700 3.300c-1-1-2.600-.8-3.600.4L9.500 12.500l2 2 8.800-7.600c1.200-1 1.400-2.600.4-3.600ZM8.200 14c-2.200 0-3.700 1.600-3.700 3.700 0 1-.8 1.800-1.700 2.100-.4.1-.4.700 0 .9 3.500 1.300 8.400.4 8.400-3.700Z'),
    leaf: f('M20.800 3.200C11 2.500 4 6.500 4 13.500c0 1.600.5 3 1.300 4.100C8 13 11.500 10.500 15.500 9c-4 2.500-7 6-9 11.200-.2.800 1.200 1.200 1.500.4l.8-1.800c1 .4 2 .6 3.200.6 7 0 9.700-7.400 8.800-16.200Z'),
    flame: f('M12.800 1.800c.6 4-5.800 6.700-5.800 12.700A6.800 6.800 0 0 0 13.500 22c4 0 6.500-3 6.500-6.500 0-3.600-2-5.500-3-7.500-.8 1-1 2-1.200 3-1.500-2-1-6-3-9.200Z'),
    drop: f('M12 2.500c4 5 7 8.500 7 12a7 7 0 0 1-14 0c0-3.500 3-7 7-12Z'),
    plus: s('M12 5v14M5 12h14', 2.8), minus: s('M5 12h14', 2.8), check: s('m5 12.500 4.500 4.500L19 7.500', 3),
    close: s('M5.500 5.500l13 13M18.500 5.500l-13 13', 2.4), back: s('M15.500 4 7.500 12l8 8', 2.6), chev: s('m9 5 7 7-7 7', 2.4), down: s('m5 9 7 7 7-7', 2.4),
    grid: s('M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z', 2),
    gear: `<path fill="currentColor" fill-rule="evenodd" d="M10 1.800h4l.6 2.900 1.700.7 2.500-1.600 2.800 2.800-1.600 2.500.7 1.700 2.900.6v4l-2.900.6-.7 1.700 1.600 2.500-2.800 2.800-2.500-1.600-1.700.7-.6 2.900h-4l-.6-2.900-1.700-.7-2.500 1.600-2.800-2.800L4 17.700 3.300 16l-2.900-.6v-4l2.900-.6L4 9.100 2.400 6.600l2.800-2.800 2.500 1.600 1.700-.7ZM12 16.800a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400Z" transform="translate(.4 -.3) scale(.97)"/>`,
    sun: `<circle cx="12" cy="12" r="4.700" fill="currentColor"/>${petals(9, 1.600, 2.300)}`,
    dots: '<circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/>',
    trash: `<path fill="currentColor" fill-rule="evenodd" d="M9 2h6a1.500 1.500 0 0 1 1.500 1.500V5H21a1 1 0 1 1 0 2h-1l-.9 13a2 2 0 0 1-2 2H6.900a2 2 0 0 1-2-2L4 7H3a1 1 0 0 1 0-2h4.500V3.500A1.500 1.500 0 0 1 9 2Zm.5 3h5V4h-5ZM8 9.500l.4 9h1.400l-.4-9Zm3.300 0v9h1.400v-9Zm3.300 0-.4 9h1.400l.4-9Z"/>`,
    play: f('M7 4.200v15.600c0 .9 1 1.400 1.700.9l11.600-7.800c.7-.4.7-1.400 0-1.800L8.700 3.300C8 2.800 7 3.300 7 4.200Z'),
    pause: f('M6 4h4v16H6ZM14 4h4v16h-4Z'), skip: f('M4 5v14c0 .8.9 1.200 1.500.8L15 13v6h3V5h-3v6L5.500 4.200C4.900 3.800 4 4.200 4 5Z'),
    pencil: f('m16.500 3 4.500 4.500L8.500 20 3 21l1-5.500Z'), search: s('M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.500 15.500 21 21'),
    clock: s('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.500 2'), cal: s('M4 6h16v14H4ZM4 10.500h16M8 3v4M16 3v4', 2),
    sunrise: `<path fill="currentColor" d="M6.500 17a5.500 5.500 0 0 1 11 0Z"/>${s('M2 20.500h20M2.500 16h1M20.500 16h1M5 9.700l.7.700M19 9.700l-.7.700M12 8V2.500M9.500 5 12 2.500 14.500 5', 2)}`,
    bright: `<circle cx="12" cy="12" r="4.700" fill="currentColor"/>${s('M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M19 5l-1.400 1.400M6.400 17.600 5 19', 2.2)}`,
    moon: f('M20.500 14.500A9 9 0 1 1 10 3.300a7.200 7.200 0 0 0 10.500 11.200ZM17 2l.8 2.200L20 5l-2.200.8L17 8l-.8-2.200L14 5l2.200-.8Z'),
    spark: f('M12 2c.8 6 3.500 9 10 10-6.500 1-9.200 4-10 10-.8-6-3.500-9-10-10 6.500-1 9.200-4 10-10Z')
  };
  A.catIcons = ['home', 'music', 'plane', 'camera', 'brush', 'leaf', 'flame', 'drop', 'moon', 'star', 'heart', 'book'];
  A.icon = (n, cls) => `<svg class="i ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || IC.tray}</svg>`;

  // ---------- 类型小图 ----------
  const ok = (x, on) => `<circle cx="${x}" cy="34" r="7.500" fill="${on ? '#7fd6a0' : '#fff'}" stroke="#2f7b58" stroke-width="3"/>${on ? `<path d="m${x - 3.300} 34 2.400 2.400 4.300-4.600" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`;
  A.type = {
    habit: `<svg viewBox="0 0 64 54">${ok(12, 1)}${ok(32, 1)}${ok(52, 0)}<path d="M33 21c1-12 16-13 19-3m1-6-1 7-6-3" fill="none" stroke="#2f7b58" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    routine: `<svg viewBox="0 0 64 54"><rect x="12" y="4" width="6" height="5" rx="2" fill="#3c82f6"/><circle cx="15" cy="23" r="12" fill="#fff" stroke="#3c82f6" stroke-width="3"/><path d="M15 23V12.500a10.500 10.500 0 0 1 9 15.800Z" fill="#a9ccff"/><path d="m15 23-6 4" stroke="#3c82f6" stroke-width="2.600" stroke-linecap="round"/><g stroke="#3c82f6" stroke-width="2.600"><rect x="35" y="3" width="27" height="10" rx="5" fill="#8dbbff"/><rect x="35" y="21" width="17" height="10" rx="5" fill="#8dbbff"/><rect x="35" y="39" width="22" height="10" rx="5" fill="#fff"/></g></svg>`,
    target: `<svg viewBox="0 0 64 54"><path d="m5 46 14-10 9 4 14-18 9-9" fill="none" stroke="#a96532" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><circle cx="53" cy="11" r="6" fill="#ffab57" stroke="#a96532" stroke-width="3.500"/></svg>`,
    steps: `<svg viewBox="0 0 64 54"><g fill="#a9bfd6" stroke="#3b6ea5" stroke-width="3"><ellipse cx="14" cy="47" rx="11" ry="4.500"/><ellipse cx="32" cy="33" rx="9.500" ry="4"/><ellipse cx="46" cy="19" rx="8.500" ry="3.500"/></g><path d="M54 20V2" stroke="#9a7a55" stroke-width="2.600" stroke-linecap="round"/><path d="m55 3 9 4-9 4Z" fill="#ffa345"/><circle cx="44" cy="13" r="4.500" fill="#7dc1ff" stroke="#2f7df8" stroke-width="2.500"/></svg>`
  };
  A.typeName = { habit: '习惯', routine: '日常流程', target: '目标值', steps: '步骤' };

  // ---------- 吉祥物：小橡果 ----------
  const face = {
    smile: '<g fill="#5b3413"><ellipse cx="38" cy="78" rx="4.200" ry="5.600"/><ellipse cx="62" cy="78" rx="4.200" ry="5.600"/></g><circle cx="39.500" cy="75.800" r="1.500" fill="#fff"/><circle cx="63.500" cy="75.800" r="1.500" fill="#fff"/><path d="M44 88c3 4 9 4 12 0" class="mo"/>',
    wow: '<g fill="#5b3413"><ellipse cx="38" cy="78" rx="4.200" ry="5.600"/><ellipse cx="62" cy="78" rx="4.200" ry="5.600"/><ellipse cx="50" cy="90" rx="3" ry="3.600"/></g><circle cx="39.500" cy="75.800" r="1.500" fill="#fff"/><circle cx="63.500" cy="75.800" r="1.500" fill="#fff"/>',
    happy: '<path d="M33 79c2-5 8-5 10 0M57 79c2-5 8-5 10 0" class="mo"/><path d="M42 86h16c-1 9-15 9-16 0Z" fill="#8a3b1f"/>',
    calm: '<path d="M33 77c2 4 8 4 10 0M57 77c2 4 8 4 10 0M44 88c3 3 9 3 12 0" class="mo"/>'
  };
  const arms = {
    smile: 'M21 88c-7 1-10 5-11 10M79 88c7 1 10 5 11 10', wow: 'M21 90c-6 2-8 6-8 11M80 86c7-1 9-6 9-12',
    happy: 'M20 86c-8-3-10-9-10-16M80 86c8-3 10-9 10-16', calm: 'M21 90c-6 1-9 4-10 8M79 90c6 1 9 4 10 8'
  };
  A.acorn = (mood, cls) => {
    mood = face[mood] ? mood : 'smile';
    return `<svg class="acorn ${cls || ''}" viewBox="0 0 100 132" aria-hidden="true">
<path d="${arms[mood]}" fill="none" stroke="#c97a22" stroke-width="6" stroke-linecap="round"/>
<path d="M50 34c-1-8 0-13 2-18" fill="none" stroke="#6e4426" stroke-width="6" stroke-linecap="round"/>
<path d="M52 18C58 3 75-1 88 5 85 19 69 27 52 18Z" fill="#79c267" stroke="#3b7d47" stroke-width="3.500" stroke-linejoin="round"/><path d="M57 16c8-4 15-7 23-8" fill="none" stroke="#3b7d47" stroke-width="2.400" stroke-linecap="round"/>
<path d="M17 58c-4 27 4 47 20 58 6 4 9 7 13 11 4-4 7-7 13-11 16-11 24-31 20-58Z" fill="#ffc766" stroke="#d98a2b" stroke-width="4" stroke-linejoin="round"/>
<path d="M26 74c0 14 4 24 11 32" fill="none" stroke="#ffe0a3" stroke-width="4" stroke-linecap="round" opacity=".8"/>
<path d="M11 58c0-18 17-28 39-28s39 10 39 28c0 6-5 9-10 8-18-4-40-4-58 0-5 1-10-2-10-8Z" fill="#a2683c" stroke="#6e4426" stroke-width="4" stroke-linejoin="round"/>
<path d="M24 48c5 5 10 5 14 0 4 5 9 5 13 0 4 5 9 5 13 0 4 5 8 5 12 1M34 38c4 4 8 4 12 0 4 4 9 4 13 0" fill="none" stroke="#7f4f2c" stroke-width="2.600" stroke-linecap="round"/>
<g fill="none" stroke="#5b3413" stroke-width="3" stroke-linecap="round">${face[mood].replace(/class="mo"/g, '')}</g>
<ellipse cx="30" cy="87" rx="4.500" ry="2.800" fill="#ff9b7a" opacity=".75"/><ellipse cx="70" cy="87" rx="4.500" ry="2.800" fill="#ff9b7a" opacity=".75"/></svg>`;
  };

  // ---------- 植物：0 土堆 → 1 冒芽 → 2 小苗 → 3 小树 → 4 大树 ----------
  A.plant = (stage, color, cls) => {
    const leaf = (x, y, r, k) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${k})" d="M0 0C3-9 13-12 21-8 19 1 9 6 0 0Z" fill="#7fcf74" stroke="#3b7d47" stroke-width="2.200" stroke-linejoin="round"/>`;
    const trunk = (h, w) => `<path d="M${40 - w} 92c2-${h / 2} 1-${h * .7} 1-${h}h${w * 2 - 2}c0 ${h * .3} 0 ${h / 2} 2 ${h}Z" fill="#8a5a34"/>`;
    const blob = (list, c) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
    const fruit = list => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.600" fill="${color}" stroke="#fff" stroke-opacity=".55" stroke-width="1.200"/>`).join('');
    const art = [
      `<circle cx="40" cy="82" r="4" fill="${color}"/>`,
      `<path d="M40 92c0-8 0-12 1-18" stroke="#4d9950" stroke-width="3.500" fill="none" stroke-linecap="round"/>${leaf(41, 75, 0, .85)}<g transform="matrix(-1 0 0 1 82 0)">${leaf(41, 75, 0, .85)}</g>`,
      `<path d="M40 92c-1-16 0-26 1-40" stroke="#4d9950" stroke-width="4" fill="none" stroke-linecap="round"/>${leaf(41, 53, -14, 1)}<g transform="matrix(-1 0 0 1 82 0)">${leaf(41, 54, -14, 1)}</g>${leaf(40, 73, 4, .85)}<g transform="matrix(-1 0 0 1 80 0)">${leaf(40, 77, 4, .85)}</g>`,
      `${trunk(34, 4)}${blob([[28, 50, 13], [52, 50, 13], [40, 40, 17]], '#4c9a55')}${blob([[34, 40, 9], [46, 37, 8]], '#6cbd6a')}${fruit([[30, 52], [50, 47]])}`,
      `${trunk(40, 6)}${blob([[20, 48, 15], [60, 48, 15], [30, 32, 18], [51, 32, 18], [40, 24, 17], [40, 48, 15]], '#4c9a55')}${blob([[28, 30, 10], [46, 22, 11], [57, 42, 8]], '#6cbd6a')}${fruit([[20, 48], [36, 38], [52, 30], [60, 50], [42, 53]])}`
    ][stage];
    return `<svg class="plant ${cls || ''}" viewBox="0 0 80 100" aria-hidden="true">${art}<path d="M20 95c4-9 12-11 20-11s16 2 20 11Z" fill="#7d6348"/><path d="M30 95c3-5 8-7 14-7 8 0 13 2 16 7Z" fill="#66503a"/></svg>`;
  };

  // ---------- 夜景 ----------
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  A.stars = (n, seed, w, h, cols) => {
    const r = rnd(seed); let o = '';
    for (let i = 0; i < n; i++) {
      const c = cols ? cols[Math.floor(r() * cols.length)] : '#cfd6ff';
      o += `<circle cx="${(r() * w).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${(.4 + r() * .9).toFixed(2)}" fill="${c}" opacity="${(.3 + r() * .65).toFixed(2)}"/>`;
    }
    return `<svg class="stars" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${o}</svg>`;
  };
  const trees = (seed, base) => {
    const r = rnd(seed); let d = `M0 ${base + 30}V${base}`;
    for (let x = 0; x < 430;) { const w = 4 + r() * 5, h = 5 + r() * 13, b = base + Math.sin(x / 60) * 3; d += `L${x.toFixed(1)} ${b.toFixed(1)}L${(x + w / 2).toFixed(1)} ${(b - h).toFixed(1)}L${(x + w).toFixed(1)} ${b.toFixed(1)}`; x += w; }
    return d + `L430 ${base}V${base + 30}Z`;
  };
  // 地平线以上高 130，草地从 y=150 往下铺
  A.hills = cls => `<svg class="hills ${cls || ''}" viewBox="0 0 430 200" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
<path d="M0 78 30 62l38 14 48-28 46 24 40-16 38 18 62-30 34-34 40 28 26-14 28 20v110H0Z" fill="#1e2437"/>
<path d="m116 48-23 13 12 3 9-7 10 8 8-6 16 5ZM336 10l-30 30 14 4 10-11 14 15 10-12 18 8ZM402 24l-20 11 13 2 8-5 12 7 10-3Z" fill="#3a4260"/>
<path d="M0 104l44-12 56 14 52-18 60 14 58-14 58-8 50 16 52 6v70H0Z" fill="#191e31"/>
<path d="${trees(77, 134)}" fill="#0e1714"/>
<path d="M0 133c60-6 110 8 200 6s150-14 230-4v65H0Z" fill="#161e24"/><path d="M0 146c80-6 150 8 230 6s130-12 200-4v52H0Z" fill="#17201d"/></svg>`;
  A.cloud = `<svg viewBox="0 0 240 64" preserveAspectRatio="none" aria-hidden="true"><path d="M20 50C6 52-2 42 6 36c4-6 12-6 16-4 4-12 24-18 44-12v32Z" fill="#335f9f"/><path d="M220 50c14 2 22-8 14-14-4-6-12-6-16-4-4-12-24-18-44-12v32Z" fill="#335f9f"/><path d="M52 40c0-13 10-20 22-20C80 6 104 0 120 9c16-9 40-3 46 11 12 0 22 7 22 20 0 14-14 19-24 16-8 8-24 8-30 3-6 6-22 6-28 0-8 5-24 4-30-3-10 3-24-2-24-16Z" fill="#3e6fb8" stroke="#05070c" stroke-width="3"/></svg>`;
  A.kite = m => `<svg class="kite" viewBox="0 0 64 126" aria-hidden="true"><defs><linearGradient id="kg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd38a"/><stop offset="1" stop-color="#e0794a"/></linearGradient></defs><path d="M36 76C32 96 28 110 22 126" stroke="#a08c78" fill="none"/><path d="M36 76c10 12-6 18 4 28s0 14 2 20" stroke="#e9a45f" stroke-width="2.400" fill="none"/><path d="M26 2 60 28 36 76 2 36Z" fill="url(#kg)"/><path d="M26 2 36 76M2 36 60 28" stroke="#fff" stroke-opacity=".35"/><g transform="rotate(-8 31 33)"><rect x="13" y="24" width="36" height="17" rx="8.500" fill="#fff2dc"/><text x="31" y="37" text-anchor="middle" font-size="12" font-weight="700" fill="#6b4526">${m}月</text></g></svg>`;
  // 菜地
  A.soil = `<svg class="soil" viewBox="0 0 320 92" preserveAspectRatio="none" aria-hidden="true"><path d="M8 50C6 22 50 12 100 10c70-7 150-6 186 8 40 16 34 58-6 66-70 10-190 10-236-2C20 76 8 66 8 50Z" fill="#101613" transform="translate(2 5)"/><path d="M6 48C6 20 50 12 100 9c70-7 150-6 186 8 40 16 32 56-8 64-70 10-190 10-236-2C18 73 6 64 6 48Z" fill="#4a3a30"/><path d="M26 38c-2-14 10-18 30-17 70-4 150-3 216 0 18 0 24 6 24 17-80 5-190 5-270 0Z" fill="#5d4b3e"/><path d="M16 74c0-14 10-18 30-17 80-4 160-3 226 0 18 0 28 6 30 17-90 7-200 7-286 0Z" fill="#5d4b3e"/><path d="M26 38c80 5 190 5 270 0v5c-80 5-190 5-270 0ZM16 74c86 7 196 7 286 0v4c-90 7-200 7-286 0Z" fill="#3c2e29"/><g stroke="#2c4a36" stroke-width="2" stroke-linecap="round">${[12, 60, 120, 176, 236, 296].map((x, i) => `<path d="m${x} ${84 + (i % 2) * 3}-3-8m3 8v-10m0 10 4-7"/>`).join('')}</g></svg>`;

  window.A = A;
})();
