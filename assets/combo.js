// 積木組合引擎：時段以「每週小時」計，四段合計 168 小時
window.CGCombo = (() => {
  const SLOTS = [['day', '平日白天', 40], ['eve', '平日傍晚', 30], ['night', '夜間', 70], ['wkd', '週末白天與傍晚', 28]];
  const EVENTS = [['leave', '看護或服務員請假 2 週'], ['sick', '家裡照顧者病倒 2 週'], ['late', '服務晚 2 週到位'], ['fall', '病人跌倒再住院']];

  // 服務先填，剩下的由可以顧該時段的家人補
  function cover(blocks, fam, need) {
    let famHours = 0; const gaps = [];
    for (const [k, name, h] of SLOTS) {
      if (!need[k]) continue;
      const rest = Math.max(0, h - blocks.reduce((a, b) => a + (b.hours[k] || 0), 0));
      if (!rest) continue;
      if (fam.slots[k]) famHours += rest; else gaps.push({slot: name, hours: rest});
    }
    return {famHours, gaps, gapHours: gaps.reduce((a, g) => a + g.hours, 0)};
  }

  // 意外發生兩週：家人接不住的時數用錢買
  function extra(id, blocks, env) {
    if (id === 'fall') return env.fallCost;
    const now = cover(blocks, env.fam, env.need);
    let left = blocks, cap = env.fam.cap;
    if (id === 'leave') { const out = blocks.find(b => b.person); if (!out) return 0; left = blocks.filter(b => b !== out); }
    if (id === 'late') left = [];
    if (id === 'sick') cap = 0;
    if (blocks.some(b => b.solo) && id !== 'late') return 0;
    const then = cover(left, env.fam, env.need);
    const buy = id === 'sick' ? then.famHours + then.gapHours - now.gapHours
      : Math.max(0, then.famHours - Math.max(cap, now.famHours)) + then.gapHours - now.gapHours;
    return Math.round(Math.max(0, buy) * 2 * env.rate);
  }

  function evaluate(blocks, env) {
    const c = cover(blocks, env.fam, env.need), solo = blocks.some(b => b.solo);
    const once = blocks.reduce((a, b) => a + b.once, 0) + (solo ? 0 : env.homeOnce);
    const monthly = blocks.reduce((a, b) => a + b.monthly, 0) + env.supply;
    const why = [];
    c.gaps.forEach(g => why.push(`${g.slot}有 ${g.hours} 小時沒人`));
    if (c.famHours > env.fam.cap) why.push(`家人每週要顧 ${c.famHours} 小時，超過上限 ${env.fam.cap}`);
    if (once > env.save) why.push(`第一個月差 ${CG.fmt(once - env.save)} 元`);
    const base = CG.runway(env.save, once, env.income, monthly);
    const events = EVENTS.map(([id, name]) => {
      const cost = extra(id, blocks, env), r = CG.runway(env.save, once + cost, env.income, monthly);
      return {id, name, cost, text: r.text, holds: r.months >= 12};
    });
    return {blocks, ...c, once, monthly, why, ok: !why.length, base, events,
      year: once + 12 * monthly, shock: events.reduce((a, e) => a + e.cost, 0)};
  }

  // 所有組合：一般積木任意搭配；標記 solo 的（機構）只能單獨用
  function all(blocks, env) {
    const mix = blocks.filter(b => !b.solo);
    const sets = Array.from({length: 1 << mix.length}, (_, m) => mix.filter((_, i) => m >> i & 1));
    return sets.concat(blocks.filter(b => b.solo).map(b => [b])).map(s => evaluate(s, env));
  }

  function pick(results) {
    const ok = results.filter(r => r.ok), out = [];
    const add = (title, key, list = ok) => {
      if (!list.length) return;
      const best = list.slice().sort((a, b) => key(a) - key(b) || a.year - b.year)[0];
      const same = out.find(o => o.r === best);
      same ? same.titles.push(title) : out.push({titles: [title], r: best});
    };
    add('最省錢', r => r.year); add('家人最輕鬆', r => r.famHours); add('最禁得起意外', r => r.shock);
    add('留在家裡照顧中最省錢', r => r.year, ok.filter(r => !r.blocks.some(b => b.solo)));
    return {ok, picks: out, nearest: results.slice().sort((a, b) => a.why.length - b.why.length || a.gapHours - b.gapHours || a.famHours - b.famHours)[0]};
  }
  return {SLOTS, EVENTS, cover, evaluate, all, pick};
})();
