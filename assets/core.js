// CareGap 共用邏輯。不儲存、不上傳任何資料。
window.CG = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const fmt = n => (n < 0 ? '−' : '') + Math.round(Math.abs(n)).toLocaleString('en-US');

  // 「26,000」「2.6萬」→ 數字；空白 → null；看不懂 → NaN
  function parseMoney(t) {
    t = String(t).replace(/[,，\s元]/g, '');
    if (t === '') return null;
    const m = t.match(/^(\d+(?:\.\d+)?)(萬?)$/);
    return m ? Math.round(+m[1] * (m[2] ? 10000 : 1)) : NaN;
  }

  // 12 個月人力（每週時數）。events: {month, months, need 需求增減, family 家人增減, familyCut 家人少掉的比例, serviceOff 服務中斷}
  function hours({need = 0, family = 0, service = 0}, events = [], months = 12) {
    const series = [];
    for (let m = 1; m <= months; m++) {
      let n = need, f = family, s = service;
      for (const e of events) {
        if (!(m >= e.month && m < e.month + (e.months || 0))) continue;
        n += e.need || 0; f = f * (1 - (e.familyCut || 0)) + (e.family || 0); if (e.serviceOff) s = 0;
      }
      series.push(Math.max(0, Math.round(n - f - s)));
    }
    const i = series.findIndex(g => g > 0);
    return {series, firstGap: i < 0 ? null : i + 1, maxGap: Math.max(...series)};
  }

  // 12 個月現金流。events: {month 起始月, once 一次性支出, monthly 每月多支出, months 持續月數, incomeLoss 每月少收入}
  function simulate({save = 0, income = 0, cost = 0, once = 0}, events = [], months = 12) {
    let bal = save - once, short = bal < 0 ? 1 : 0;
    const series = [];
    for (let m = 1; m <= months; m++) {
      let net = income - cost;
      for (const e of events) {
        if (m === e.month) net -= e.once || 0;
        if (m >= e.month && m < e.month + (e.months || 0)) net -= (e.monthly || 0) + (e.incomeLoss || 0);
      }
      bal += net;
      if (bal < 0 && !short) short = m;
      series.push(bal);
    }
    return {series, firstShort: short || null, min: Math.min(...series), end: series[series.length - 1]};
  }

  // 家人分擔。members: {name, cap 每月最多出多少, hours 每月出力時數}
  function split(gap, members, mode = 'equal', rate = 0) {
    const n = members.length;
    if (!n || gap <= 0) return {pay: members.map(() => 0), short: Math.max(0, gap)};
    let want;
    if (mode === 'capacity') {
      const total = members.reduce((a, m) => a + m.cap, 0);
      want = members.map(m => total ? gap * m.cap / total : 0);
    } else {
      // 平均分：大家出一樣多，超過上限的由其他人補
      // 出力折算：大家的「錢＋力」盡量相同
      const work = members.map(m => mode === 'hours' ? m.hours * rate : 0);
      const at = level => members.map((m, i) => Math.min(m.cap, Math.max(0, level - work[i])));
      let lo = 0, hi = gap + Math.max(...work);
      for (let i = 0; i < 60; i++) {
        const level = (lo + hi) / 2;
        at(level).reduce((a, b) => a + b, 0) > gap ? hi = level : lo = level;
      }
      want = at(hi);
    }
    const pay = want.map((w, i) => Math.round(Math.min(w, members[i].cap)));
    const left = gap - pay.reduce((a, b) => a + b, 0);
    return {pay, short: left > n ? Math.round(left) : 0};
  }

  // 用照片裡已知長度的物件換算寬度（兩者需在同一平面、正面拍攝）
  const widthCm = (refCm, refPx, targetPx) => refPx > 5 ? Math.round(refCm * targetPx / refPx) : null;

  // 存款撐幾個月；need12 = 要撐滿 12 個月每月還差多少
  function runway(save, once, income, cost) {
    const left = save - once, gap = cost - income;
    const need12 = Math.max(0, Math.ceil(gap - left / 12));
    const months = left < 0 ? 0 : gap <= 0 ? Infinity : Math.floor(left / gap);
    const text = left < 0 ? '第一個月就不夠' : months === Infinity ? '收支打得平' : months > 120 ? '超過 10 年' : `約 ${months} 個月`;
    return {months, need12, text};
  }

  const PAGES = [['index.html','首頁'],['ask.html','問問題'],['year.html','撐住這一年'],['kit.html','教材包'],['decide.html','出院決定單'],['home.html','拍照檢核'],['paths.html','三條路比較'],['blocks.html','積木組合'],['stress.html','壓力測試'],['share.html','家人分擔'],['week.html','一週排班'],['story.html','情境故事'],['resources.html','資源'],['review.html','審查清單']];
  const MAIN = ['index.html','year.html','stress.html','kit.html'];   // 主線；其他收在首頁「更多工具」
  function nav() {
    const here = location.pathname.split('/').pop() || 'index.html';
    document.head.insertAdjacentHTML('beforeend', '<style>.cg-nav{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding:8px;background:#fff;border-bottom:1px solid #d8d5cc;font:14px system-ui,"PingFang TC",sans-serif}.cg-nav a{color:#174a7c;text-decoration:none;padding:4px 10px;border-radius:14px}.cg-nav a[aria-current]{background:#174a7c;color:#fff}@media print{.cg-nav{display:none!important}}</style>');
    document.body.insertAdjacentHTML('afterbegin', `<nav class="cg-nav" aria-label="工具">${PAGES.filter(([u]) => MAIN.includes(u) || u === here).map(([u,n]) => `<a href="${u}" ${u === here ? 'aria-current="page"' : ''}>${n}</a>`).join('')}<a href="index.html#more">更多工具</a></nav>`);
    theme();
  }
  // 每頁的主視覺插圖
  const BANNER = {'blocks.html':['family','圓桌上的家庭會議'],'paths.html':['living','客廳裡討論照顧方式'],'home.html':['bath','浴室裡扶著助行器的阿嬤'],'decide.html':['hosp','病房裡討論出院'],'stress.html':['bills','一家人看著帳單'],'share.html':['family','圓桌上的家庭會議'],'week.html':['night','深夜的照顧'],'resources.html':['day','出門走走'],'ask.html':['hosp','向醫療團隊提問'],'review.html':['hosp','請護理師看看']};
  function theme() {
    const here = location.pathname.split('/').pop() || 'index.html';
    document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="assets/theme.css"><link rel="stylesheet" href="assets/motion.css">');
    const b = BANNER[here];
    if (b) document.querySelector('.cg-nav').insertAdjacentHTML('afterend', `<img class="cg-banner" src="${here === 'stress.html' ? 'assets/story/bills.jpg' : `assets/art/scene-${b[0]}.svg`}" alt="${b[1]}">`);
  }
  function download(name, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], {type}));
    a.download = name; a.click(); URL.revokeObjectURL(a.href);
  }
  const copy = t => navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject();
  return {esc, fmt, parseMoney, widthCm, runway, simulate, hours, split, nav, download, copy, CHECKED: '2027-01-01'};
})();
