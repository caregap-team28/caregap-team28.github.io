// 金額改變時滾動到新數字；系統開啟「減少動態」時不做
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const app = document.getElementById('app');
  if (!app) return;
  let last = [];
  const num = t => Number(t.replace(/−/g, '-').replace(/[^\d-]/g, ''));
  new MutationObserver(() => {
    const els = [...app.querySelectorAll('.hud .stat b')];
    if (!els.length) { last = []; return; }
    els.forEach((el, i) => {
      if (el.dataset.rolled) return;
      el.dataset.rolled = 1;
      const text = el.textContent, to = num(text), from = last[i];
      last[i] = to;
      if (from === undefined || from === to) return;
      const plus = text.startsWith('+'), start = performance.now();
      const step = now => {
        const k = Math.min(1, (now - start) / 600), v = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
        el.textContent = k === 1 ? text : (v < 0 ? '−' : plus ? '+' : '') + Math.abs(v).toLocaleString('en-US');
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }).observe(app, {childList: true});
})();
