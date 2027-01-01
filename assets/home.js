CG.nav();
const $ = s => document.querySelector(s);
const AREAS = ['出入口', '客廳', '客廳到廚房', '廁所浴室'];
// [名稱, 燈號, 下一步, 是否通常要花錢改]
const HAZ = {
  step: ['門檻／高低差', '紅', '問照管專員能否申請斜坡或順平；完成前過門要有人扶。', true],
  wet: ['地面濕滑', '紅', '鋪止滑措施，地上保持乾燥；可問照管專員補助。', true],
  rail: ['該扶的地方沒扶手', '紅', '請治療師指定扶手位置和高度，不要自行黏貼毛巾架代替。', true],
  clutter: ['雜物／電線／地墊', '黃', '今天就能收掉或固定，不用花錢。', false],
  dark: ['照明不足', '黃', '夜間動線加感應燈。', true],
  narrow: ['太窄過不去', '紅', '請治療師看能否改門、換輔具或改動線。', true]
};
const REF = {a4: ['A4 紙長邊', 29.7], card: ['健保卡／信用卡長邊', 8.56]};
const S = AREAS.map(() => ({img: null, mode: null, pts: [], ref: 'a4', width: null, items: []}));
const num = v => { const n = parseFloat(v); return n > 0 ? n : null; };

function fit(w) {  // 和輔具比寬度
  const d = num($('#device').value), m = parseFloat($('#margin').value) || 0;
  if (!d) return {light: '黃', text: `約 ${w} 公分。填上面的輔具寬度才能比對。`};
  const spare = Math.round(w - d);
  return spare < 0 ? {light: '紅', text: `約 ${w} 公分，比輔具窄 ${-spare} 公分，過不去。`}
    : spare < m ? {light: '紅', text: `約 ${w} 公分，只多 ${spare} 公分，很勉強。`}
    : {light: '綠', text: `約 ${w} 公分，多 ${spare} 公分。`};
}

$('#areas').innerHTML = AREAS.map((a, i) => `<section class="card area" data-i="${i}"><h2>${a}</h2>
  <label for="f${i}">拍照或選照片</label><input type="file" id="f${i}" accept="image/*">
  <div class="chips">${Object.entries(HAZ).map(([k, h]) => `<button class="sub" data-mode="${k}" aria-pressed="false">${h[0]}</button>`).join('')}<button class="sub" data-mode="measure" aria-pressed="false">📏 量門寬</button></div>
  <div class="tools"><label for="r${i}">量門寬用的比例尺（貼在門框上，正面拍）</label><select id="r${i}">${Object.entries(REF).map(([k, r]) => `<option value="${k}">${r[0]}</option>`).join('')}</select></div>
  <p class="note hint" role="status"></p><canvas hidden aria-label="${a}照片，點一下加上標記"></canvas></section>`).join('');

const sec = i => $(`.area[data-i="${i}"]`);
function hint(i) {
  const s = S[i];
  sec(i).querySelector('.hint').textContent = !s.img ? '沒有照片也可以直接按上面的項目加入清單。'
    : !s.mode ? '先按上面的項目，再點照片上的位置。'
    : s.mode === 'measure' ? ['點比例尺的一端', '點比例尺的另一端', '點門框左內側', '點門框右內側'][s.pts.length % 4]
    : `在照片上點出「${HAZ[s.mode][0]}」的位置`;
}
function draw(i) {
  const s = S[i], c = sec(i).querySelector('canvas');
  if (!s.img) return;
  const g = c.getContext('2d'), u = c.width / 100;
  g.drawImage(s.img, 0, 0, c.width, c.height);
  g.lineWidth = u * .8; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${u * 3.6}px system-ui`;
  s.pts.forEach((p, k) => {
    g.strokeStyle = g.fillStyle = k < 2 ? '#257de0' : '#f47230';
    g.beginPath(); g.arc(p.x, p.y, u * 1.2, 0, 7); g.fill();
    if (k % 2) { g.beginPath(); g.moveTo(s.pts[k - 1].x, s.pts[k - 1].y); g.lineTo(p.x, p.y); g.stroke(); }
  });
  s.items.forEach((it, n) => { if (!it.pt) return;
    g.fillStyle = HAZ[it.k][1] === '紅' ? '#b3261e' : '#a86b00'; g.strokeStyle = '#fff';
    g.beginPath(); g.arc(it.pt.x, it.pt.y, u * 3, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillText(n + 1, it.pt.x, it.pt.y);
  });
}
function load(i, src) {
  const img = new Image();
  img.onload = () => {
    const c = sec(i).querySelector('canvas'), k = Math.min(1, 1200 / Math.max(img.width, img.height));
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.hidden = false;
    Object.assign(S[i], {img, pts: [], width: null}); S[i].items.forEach(t => delete t.pt); draw(i); hint(i); report();
  };
  img.onerror = () => sec(i).querySelector('.hint').textContent = '這個檔案打不開，請換一張 JPG 或 PNG。';
  img.src = src;
}
function tap(i, x, y) {
  const s = S[i];
  if (!s.mode) return;
  if (s.mode !== 'measure') s.items.push({k: s.mode, pt: {x, y}, cost: ''});
  else {
    if (s.pts.length === 4) { s.pts = []; s.width = null; }
    s.pts.push({x, y});
    if (s.pts.length === 4) {
      const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      s.width = CG.widthCm(REF[s.ref][1], d(s.pts[0], s.pts[1]), d(s.pts[2], s.pts[3]));
    }
  }
  draw(i); hint(i); report();
}

function report() {
  let total = 0, bad = 0, red = 0;
  const body = AREAS.map((a, i) => {
    const s = S[i], rows = [];
    if (s.width) { const f = fit(s.width); if (f.light === '紅') red++; rows.push(`<tr><td>${a}</td><td>${f.light}｜門寬</td><td>${f.text}照片估算，請用捲尺確認。</td><td>—</td><td></td></tr>`); }
    s.items.forEach((it, n) => {
      const h = HAZ[it.k], v = CG.parseMoney(it.cost); if (h[1] === '紅') red++;
      if (Number.isNaN(v)) bad++; else total += v || 0;
      rows.push(`<tr><td>${a}${it.pt ? ` #${n + 1}` : ''}</td><td>${h[1]}｜${h[0]}</td><td>${h[2]}</td><td>${h[3] ? `<input data-cost="${i}_${n}" value="${CG.esc(it.cost)}" aria-label="${a}${h[0]}預估費用" placeholder="估價" style="min-width:80px">` : '0'}</td><td><button class="sub" data-del="${i}_${n}" aria-label="刪除${a}${h[0]}">刪</button></td></tr>`);
    });
    return rows.join('');
  }).join('');
  const done = AREAS.filter((a, i) => S[i].img || S[i].items.length), todo = AREAS.filter(a => !done.includes(a));
  $('#report').innerHTML = `${todo.length ? `<p class="warn">還沒看過：${todo.join('、')}</p>` : ''}
    ${body ? `<p><b>${red} 個紅燈</b></p><div class="scroll"><table><tr><th>位置</th><th>燈｜問題</th><th>下一步</th><th>預估費用</th><th></th></tr>${body}</table></div>` : '<p>還沒有任何標記。沒有標記不代表安全。</p>'}
    <p id="sum"></p><p class="note">費用請填廠商估價。長照居家無障礙改善有給付額度、部分負擔與單項價格上限，核定前不要當作已有補助；請先問照管專員或打 1966，再施工。</p>
    <button id="tostress">帶費用去壓力測試 →</button><button class="sub" onclick="print()">列印這份清單</button>`;
  sum(total, bad);
}
function sum() {
  let total = 0, bad = 0;
  S.forEach(s => s.items.forEach(t => { const v = CG.parseMoney(t.cost); Number.isNaN(v) ? bad++ : total += v || 0; }));
  $('#sum').innerHTML = `改造費用合計（未扣補助）：<b>${CG.fmt(total)}</b> 元${bad ? `<br><span class="warn">有 ${bad} 格看不懂，請填數字。</span>` : ''}`;
  $('#tostress').disabled = !total;
  $('#tostress').onclick = () => { leaving = true; location.href = 'stress.html#home=' + total; };
}

$('#areas').addEventListener('click', e => {
  const box = e.target.closest('.area'); if (!box) return;
  const i = +box.dataset.i, s = S[i];
  const b = e.target.closest('[data-mode]');
  if (b) {
    const k = b.dataset.mode;
    if (k === 'measure' && !s.img) { box.querySelector('.hint').textContent = '量門寬要先放照片。'; return; }
    s.mode = k; box.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b));
    if (!s.img) { s.items.push({k, cost: ''}); report(); }
    hint(i);
  } else if (e.target.tagName === 'CANVAS') {
    const c = e.target, r = c.getBoundingClientRect();
    tap(i, (e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height);
  }
});
$('#areas').addEventListener('change', e => {
  const i = +e.target.closest('.area').dataset.i;
  if (e.target.type === 'file' && e.target.files[0]) load(i, URL.createObjectURL(e.target.files[0]));
  if (e.target.tagName === 'SELECT') { S[i].ref = e.target.value; S[i].pts = []; S[i].width = null; draw(i); hint(i); report(); }
});
$('#report').addEventListener('input', e => { if (!e.target.dataset.cost) return; const [i, n] = e.target.dataset.cost.split('_'); S[i].items[n].cost = e.target.value; sum(); });
$('#report').addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; const [i, n] = b.dataset.del.split('_'); S[i].items.splice(+n, 1); draw(+i); report(); });
['device', 'margin'].forEach(id => $('#' + id).addEventListener('input', report));
let leaving = false;
addEventListener('beforeunload', e => { if (!leaving && S.some(s => s.img || s.items.length)) e.preventDefault(); });
AREAS.forEach((a, i) => hint(i)); report();
