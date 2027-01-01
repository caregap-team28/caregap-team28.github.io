// 故事頁改用繪本素材
(() => {
  const MAP = {hosp:'hosp', sick:'hosp', home:'living', bath:'bath', day:'day', absent:'day', night:'night', back:'night', stairs:'stairs', bills:'bills', family:'family'};
  window.scene = (kind, st, money, o = {}) =>
    `<img class="story-art${o.shake ? ' shake' : ''}" src="assets/art/scene-${MAP[kind] || 'living'}-anim.svg" alt=""><p class="mood">${st < 35 ? '😮‍💨 你快撐不住了' : st < 65 ? '你有點累了' : '你還撐得住'}</p>`;
})();
