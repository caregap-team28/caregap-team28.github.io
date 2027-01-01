CG.nav();
const $ = s => document.querySelector(s);
const {SLOTS} = CGCombo;
// [代號, 名稱, 一次性, 每月, {時段: 每週時數}, 旗標]；家人是第 7 塊積木，負責補位
const DEF = [
  ['fc', '外籍看護', 40000, 27384, {day: 40, eve: 30}, {person: true}],
  ['hc', '居家服務', 0, 8000, {day: 10, eve: 5}, {person: true}],
  ['dc', '日照／家托', 0, 9000, {day: 40}, {}],
  ['nr', '夜間短期看護', 0, 32000, {night: 30}, {}],
  ['wr', '週末喘息／短期看護', 0, 15000, {wkd: 14}, {}],
  ['in', '住宿機構', 30000, 50000, {day: 40, eve: 30, night: 70, wkd: 28}, {solo: true}]
];
const checks = (el, prefix, on) => $(el).innerHTML = SLOTS.map(([k, n]) => `<label><input type="checkbox" id="${prefix}_${k}" ${on.includes(k) ? 'checked' : ''}>${n}</label>`).join('');
checks('#need', 'need', ['day', 'eve', 'night', 'wkd']);
checks('#fam', 'fam', ['eve', 'night', 'wkd']);
$('#blocks').innerHTML = DEF.map(([id, name, once, monthly, hours]) => `<h3>${name}</h3><div class="grid">
  <div><label for="${id}_once">一次性</label><input id="${id}_once" value="${once}"></div><div><label for="${id}_monthly">每月</label><input id="${id}_monthly" value="${monthly}"></div>
  ${SLOTS.map(([k, n]) => `<div><label for="${id}_${k}">${n}時數</label><input id="${id}_${k}" inputmode="numeric" value="${hours[k] || 0}"></div>`).join('')}</div>`).join('');
$('#mine').innerHTML = DEF.map(([id, name]) => `<label><input type="checkbox" id="use_${id}" ${id === 'hc' || id === 'dc' ? 'checked' : ''}>${name}</label>`).join('') + '<label><input type="checkbox" checked disabled>家人（自動補位）</label>';

function read() {
  let bad = false;
  const v = id => { const n = CG.parseMoney($('#' + id).value); if (n === null || Number.isNaN(n)) bad = true; return n || 0; };
  const pickSlots = p => Object.fromEntries(SLOTS.map(([k]) => [k, $(`#${p}_${k}`).checked]));
  const env = {save: v('save'), income: v('income'), homeOnce: v('homeOnce'), supply: v('supply'), rate: v('rate'), fallCost: v('fallCost'), need: pickSlots('need'), fam: {cap: v('cap'), slots: pickSlots('fam')}};
  const blocks = DEF.map(([id, name, , , , flags]) => ({id, name, ...flags, once: v(id + '_once'), monthly: v(id + '_monthly'), hours: Object.fromEntries(SLOTS.map(([k]) => [k, v(`${id}_${k}`)]))}));
  return {env, blocks, bad};
}
const names = r => r.blocks.length ? r.blocks.map(b => b.name).join('＋') + (r.famHours ? '＋家人' : '') : '只靠家人';
const card = (r, title) => `<div class="card pick">${title ? `<h2>${title}</h2>` : ''}<h3>${names(r)}</h3>
  <p>每月 <b>${CG.fmt(r.monthly)}</b>｜第一個月另付 ${CG.fmt(r.once)}｜家人每週 <b>${r.famHours}</b> 小時｜存款：<b>${r.base.text}</b></p>
  ${r.why.length ? `<p class="warn">這組撐不起來：${r.why.join('；')}</p>` : ''}
  ${r.ok && r.base.months < 12 ? `<p class="warn">排得出人，但照現在的收支，${r.base.text}後存款就不夠。</p>` : ''}
  <div class="scroll"><table><tr><th>如果</th><th>多花</th><th>存款</th></tr>${r.events.map(e => `<tr><td>${e.name}</td><td>${CG.fmt(e.cost)}</td><td class="${e.holds ? '' : 'bad'}">${e.holds ? '' : '撐不滿一年：'}${e.text}</td></tr>`).join('')}</table></div></div>`;

function run() {
  const {env, blocks, bad} = read();
  if (bad) { $('#picks').innerHTML = '<p class="warn">有欄位空白或看不懂，請改成數字。</p>'; $('#custom').innerHTML = ''; return; }
  const all = CGCombo.all(blocks, env), {ok, picks, nearest} = CGCombo.pick(all);
  $('#picks').innerHTML = ok.length
    ? `<p>${all.length} 種組合裡，<b>${ok.length} 種</b>排得出人、付得出第一個月（不代表撐得久）。下面是不同取捨，不分好壞；金額是假設，換成實際報價結果會變。</p>` + picks.map(p => card(p.r, p.titles.join('・'))).join('')
    : `<div class="card"><h2>目前沒有可行的組合</h2><p class="warn">最接近的是「${names(nearest)}」，但${nearest.why.join('；')}。</p><p>下一步：帶著這句話找個管師，或打 1966；錢的缺口可問 1957，或看<a href="share.html">家人分擔</a>。</p></div>`;
  const mine = blocks.filter(b => $('#use_' + b.id).checked);
  $('#custom').innerHTML = mine.some(b => b.solo) && mine.length > 1 ? '<p class="warn">住宿機構不能和其他積木併用，請只選一邊。</p>' : card(CGCombo.evaluate(mine, env));
}
$('main').addEventListener('input', run);
addEventListener('beforeprint', () => document.querySelectorAll('details').forEach(d => d.open = true));
run();
