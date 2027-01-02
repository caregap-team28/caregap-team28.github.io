// CareGap 共用邏輯。不儲存、不上傳任何資料。
window.CG = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const fmt = n => (n < 0 ? '−' : '') + Math.round(Math.abs(n)).toLocaleString('en-US');

  // 「26,000」「2.6萬」「18萬5千」「NT$180,000元整」→ 數字；空白 → null；看不懂 → NaN
  function parseMoney(t) {
    t = String(t).normalize('NFKC').replace(/NTD?\$?|\$|[,\s元圓整]/gi, '').replace(/万/g, '萬');
    if (t === '') return null;
    const m = t.match(/^(?:(\d+(?:\.\d+)?)萬)?(?:(\d+(?:\.\d+)?)千)?(\d+(?:\.\d+)?)?$/);
    // 「18萬5」可能是 18 萬 5 千，不猜
    if (!m || ((m[1] || m[2]) && m[3] && m[3].length < 3)) return NaN;
    return Math.round((+m[1] || 0) * 10000 + (+m[2] || 0) * 1000 + (+m[3] || 0));
  }

  // 每月服務費：(已用服務時數 + 花錢補的缺口時數) × 每小時自付；服務中斷的月份不付（改由該事件的費用支應）
  function serviceCost({service = 0, rate = 0}, gaps = [], events = [], months = 12) {
    return Array.from({length: months}, (_, i) => {
      const off = events.some(e => e.serviceOff && i + 1 >= e.month && i + 1 < e.month + (e.months || 0));
      return {month: i + 1, once: Math.round(((off ? 0 : service) + (gaps[i] || 0)) * rate * 52 / 12)};
    });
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

  const PAGES = [['index.html','首頁'],['play.html','CareGap'],['stress.html','財務試算'],['kit.html','資源包']];
  const PAC = [
    {id:'stroke', name:'腦中風', who:['急性發作一個月內（部分特殊情況 40 天內）','醫療穩定，中度至中重度功能障礙（mRS 3–4）','團隊判斷有積極復健潛能'], days:'3–6 週為原則，展延一次，最多 12 週'},
    {id:'burn', name:'燒燙傷', who:['急性期治療後，日常生活無法自理（巴氏量表 80 分以下），或傷口超過兩個月復原不良','醫療穩定，有復健意願與潛能'], days:'住院模式最長 3 個月（有重建手術可再延 1 個月）；日間模式 3 個月，可申請延長'},
    {id:'nerve', name:'創傷性神經損傷', who:['年滿 18 歲，發病 60 天內','中度功能障礙（巴氏量表 40–70 分），醫療穩定','有排除條件，例如脊髓損傷、長期呼吸器依賴、末期疾病'], days:'3–6 週為原則，展延一次，最多 12 週'},
    {id:'fracture', name:'脆弱性骨折（髖、脊椎、膝、骨盆）', who:['年滿 18 歲，發病或術後一個月內','住院手術後功能下降（巴氏量表 40–70 分）','醫療穩定、有復健潛能、本人同意'], days:'1–2 週為原則，展延一次，最多 3 週'},
    {id:'heart', name:'心臟衰竭', who:['年滿 18 歲，因急性惡化住院','左心室射出分率 40% 以下且 Stage C–D（高於 40% 由心臟科認定）','醫療穩定，經評估可出院'], days:'門診個案管理模式，期滿 6 個月'},
    {id:'frail', name:'衰弱高齡', who:['75 歲以上，且有帕金森氏症、失智症、慢性阻塞性肺病或第三期以上慢性腎臟病','住院超過 72 小時，治療完成一個月內仍功能下降','臨床衰弱量表 5–7 分、能配合治療、本人同意'], days:'2–3 週為原則，展延一次，最多 4 週'}
  ];
  function nav() {
    const here = location.pathname.split('/').pop() || 'index.html';
    document.head.insertAdjacentHTML('beforeend', '<style>.cg-nav{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-start;padding:8px;background:#fff;border-bottom:1px solid #d8d5cc;font:14px system-ui,"PingFang TC",sans-serif}.cg-nav a{color:#174a7c;text-decoration:none;padding:4px 10px;border-radius:14px}.cg-nav a[aria-current]{background:#174a7c;color:#fff}@media print{.cg-nav{display:none!important}}</style>');
    document.body.insertAdjacentHTML('afterbegin', `<nav class="cg-nav" aria-label="工具">${PAGES.map(([u,n]) => `<a href="${u}" ${u === here ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`);
    theme();
  }
  function theme() {
    const here = location.pathname.split('/').pop() || 'index.html';
    document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="assets/theme.css"><link rel="stylesheet" href="assets/motion.css">');
    if (here === 'stress.html') document.querySelector('.cg-nav').insertAdjacentHTML('afterend', '<img class="cg-banner" src="assets/story/bills.jpg" alt="一家人圍著餐桌看帳單">');
  }
  function download(name, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], {type}));
    a.download = name; a.click(); URL.revokeObjectURL(a.href);
  }
  const copy = t => navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject();
  return {esc, fmt, parseMoney, widthCm, runway, simulate, hours, serviceCost, PAC, split, nav, download, copy, CHECKED: '2027-01-01'};
})();
