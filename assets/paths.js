CG.nav();
const $ = s => document.querySelector(s);
const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const src = (u, t) => `<span class="tag src">來源：${link(u, t)}</span>`;
const guess = t => `<span class="tag guess">假設${t ? '：' + t : ''}</span>`;
const unv = t => `<span class="tag unv">未核實：${t}</span>`;
const QUOTA = {2:10020, 3:15460, 4:18580, 5:24100, 6:28070, 7:32090, 8:36180};
const QUOTA_SRC = 'https://1966.gov.tw/LTC/cp-6533-70777-207.html';
const LAW = 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0070059';
const SLOTS = ['平日白天', '平日傍晚', '夜間', '週末與休假日'];
const WHO = {svc: '服務涵蓋', fam: '家人顧', none: '沒人'};
// 每個欄位：[id, 名稱, 預設值, 標籤]
const PATHS = [
  {id: 'fc', name: '外籍看護', once: [
    ['recruit', '仲介與招募等', 20000, guess()], ['gap', '人到之前的短期看護', 20000, guess('到位天數查不到官方數字')], ['home', '改造與輔具', 90000, guess()]
  ], month: [
    ['wage', '看護月薪', 20000, src('https://www.cna.com.tw/news/ahel/202612210276.aspx', '中央社 2026-12-21')],
    ['fee', '就業安定費', 2000, unv('新聞搜尋摘要')], ['nhi', '雇主負擔健保費', 1384, unv('2025 年數字')],
    ['extra', '加班費、食宿', 4000, guess()], ['supply', '耗材、營養品、交通', 4000, guess()]
  ], slots: ['svc', 'svc', 'fam', 'none'], note: '看護也需要睡眠和休假，夜間與休假日要先排好接手的人。聘看護家庭仍可能使用部分長照服務與喘息，本欄沒有扣除。'},
  {id: 'home', name: '居服＋日照', once: [
    ['gap', '服務開始前的短期看護', 20000, guess()], ['home', '改造與輔具', 90000, guess()]
  ], month: [
    ['over', '超出額度、自費加請的時數', 12000, guess()], ['day', '日照餐費、接送等', 3000, guess()], ['supply', '耗材、營養品、交通', 4000, guess()]
  ], slots: ['svc', 'fam', 'fam', 'fam'], note: '日照通常只涵蓋平日白天。服務時段和內容依照顧計畫。'},
  {id: 'inst', name: '住宿機構', once: [
    ['deposit', '保證金與入住費用', 30000, guess()]
  ], month: [
    ['fee', '機構月費', 50000, guess('示範值，非官方價格，請向機構詢價')], ['supply', '耗材、就醫交通等', 4000, guess()],
    ['aid', '住宿補助（核定才填）', 0, src('https://www.mohw.gov.tw/cp-16-87895-1.html', '衛福部 2026-09-10，每月最高 15,000，有等級與居住天數條件')]
  ], slots: ['svc', 'svc', 'svc', 'svc'], note: '家人仍需探視、處理就醫與費用。補助核定前不要當作收入。'}
];
const field = (p, [id, label, v, tag]) => `<label for="${p}_${id}">${label}${tag}</label><input id="${p}_${id}" inputmode="decimal" value="${v}">`;
$('#paths').innerHTML = PATHS.map(p => `<details class="card" id="d_${p.id}"><summary>${p.name}：改金額與時段</summary>
  ${p.id === 'home' ? `<label for="level">長照需要等級${guess('還沒評估先用 4 級')}</label><select id="level">${Object.entries(QUOTA).map(([k, q]) => `<option value="${k}" ${k === '4' ? 'selected' : ''}>${k} 級（每月額度 ${CG.fmt(q)}）</option>`).join('')}</select><p class="note">${src(QUOTA_SRC, '衛福部 1966 專區')}</p>
  <label for="copay">部分負擔${unv('附表五原文未能讀到，依項目不同')}</label><select id="copay"><option value="16">第三類（一般戶）16%</option><option value="5">第二類 5%</option><option value="0">第一類 0%</option></select><p class="note">身分別見${link(LAW, '給付辦法第 14 條')}</p>
  <label for="use">額度使用比例（%）${guess()}</label><input id="use" inputmode="decimal" value="100">` : ''}
  <h2>第一個月一次性</h2>${p.once.map(f => field(p.id, f)).join('')}
  <h2>每個月</h2>${p.month.map(f => field(p.id, f)).join('')}
  <h2>誰在顧</h2>${SLOTS.map((s, i) => `<div class="slot"><label for="${p.id}_s${i}">${s}</label><select id="${p.id}_s${i}">${Object.entries(WHO).map(([k, t]) => `<option value="${k}" ${p.slots[i] === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`).join('')}
  <p class="note">${p.note}</p></details>`).join('');

function calc(p) {
  let bad = false;
  const val = id => { const n = CG.parseMoney($('#' + id).value); if (Number.isNaN(n)) bad = true; return n || 0; };
  const once = p.once.reduce((a, f) => a + val(`${p.id}_${f[0]}`), 0);
  let cost = p.month.reduce((a, f) => a + (f[0] === 'aid' ? -Math.min(val(`${p.id}_aid`), 15000) : val(`${p.id}_${f[0]}`)), 0);
  if (p.id === 'home') {
    const use = Math.min(Math.max(parseFloat($('#use').value) || 0, 0), 100);
    cost += Math.round(QUOTA[$('#level').value] * use / 100 * $('#copay').value / 100);
  }
  const slots = SLOTS.map((s, i) => [s, $(`#${p.id}_s${i}`).value]);
  return {bad, once, cost, slots};
}
function run() {
  const save = CG.parseMoney($('#save').value), income = CG.parseMoney($('#income').value);
  const res = PATHS.map(calc);
  if (save === null || income === null || Number.isNaN(save) || Number.isNaN(income) || res.some(r => r.bad)) {
    $('#summary').innerHTML = '<p class="warn">有金額看不懂，或存款、每月能拿出還沒填。請改成數字。</p>'; return;
  }
  const row = (title, f) => `<tr><th>${title}</th>${res.map(r => `<td>${f(r)}</td>`).join('')}</tr>`;
  $('#summary').innerHTML = `<table><tr><th style="width:22%"></th>${PATHS.map(p => `<th>${p.name}</th>`).join('')}</tr>
    ${row('每月付', r => `<b>${CG.fmt(r.cost)}</b>`)}
    ${row('第一個月另付', r => CG.fmt(r.once))}
    ${row('存款撐多久', r => { const w = CG.runway(save, r.once, income, r.cost); return `<b>${w.text}</b>`; })}
    ${row('撐一年每月還差', r => CG.fmt(CG.runway(save, r.once, income, r.cost).need12))}
    ${row('沒人的時段', r => { const n = r.slots.filter(s => s[1] === 'none').map(s => s[0]); return n.length ? `<span style="color:#b3261e">${n.join('、')}</span>` : '無'; })}
    ${row('要家人顧', r => r.slots.filter(s => s[1] === 'fam').map(s => s[0]).join('、') || '無')}</table>
    <p class="note">預設值是示範，不是你家的結果。不排名；錢撐得久的那一條，可能要家人出更多力。</p>`;
}
$('main').addEventListener('input', run);
addEventListener('beforeprint', () => document.querySelectorAll('details').forEach(d => d.open = true));
run();
