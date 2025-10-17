document.addEventListener("DOMContentLoaded", () => {
  const q = sel => document.querySelector(sel);
  const qa = sel => Array.from(document.querySelectorAll(sel));

  const algos = [
  { id:'linear', title:'Linear Search', sub:'O(n) search', icon:'<i class="fa fa-search"></i>', topics:['searching'] },
  { id:'binary', title:'Binary Search', sub:'O(log n) search', icon:'<i class="fa fa-magnifying-glass"></i>', topics:['searching'] },
  { id:'exponential', title:'Exponential Search', sub:'Logarithmic search', icon:'<i class="fa fa-binoculars"></i>', topics:['searching'] },

  { id:'selection', title:'Selection Sort', sub:'Simple sort', icon:'<i class="fa fa-list-ol"></i>', topics:['sorting'] },
  { id:'quick', title:'Quick Sort', sub:'Partitioning', icon:'<i class="fa fa-bolt"></i>', topics:['sorting'] },
  { id:'merge', title:'Merge Sort', sub:'Divide & conquer', icon:'<i class="fa fa-arrows-up-down-left-right"></i>', topics:['sorting'] },
  { id:'insertion', title:'Insertion Sort', sub:'Comparison sort', icon:'<i class="fa fa-arrow-down-short-wide"></i>', topics:['sorting'] },
  { id:'bubble', title:'Bubble Sort', sub:'Comparison sort', icon:'<i class="fa fa-water"></i>', topics:['sorting'] },
  { id:'radix', title:'Radix Sort', sub:'Non-comparison', icon:'<i class="fa fa-sort-numeric-down"></i>', topics:['sorting'] },
  { id:'bucket', title:'Bucket Sort', sub:'Distribution', icon:'<i class="fa fa-boxes-stacked"></i>', topics:['sorting'] },

  { id:'inorder', title:'In-order', sub:'Left-root-right', icon:'<i class="fa fa-code-branch"></i>', topics:['tree'] },
  { id:'preorder', title:'Pre-order', sub:'Root-left-right', icon:'<i class="fa fa-diagram-project"></i>', topics:['tree'] },
  { id:'postorder', title:'Post-order', sub:'Left-right-root', icon:'<i class="fa fa-diagram-next"></i>', topics:['tree'] },

  { id:'singly', title:'Singly', sub:'Single pointer', icon:'<i class="fa fa-link"></i>', topics:['linkedlist'] },
  { id:'doubly', title:'Doubly', sub:'Two pointers', icon:'<i class="fa fa-link-slash"></i>', topics:['linkedlist'] },
  { id:'circular', title:'Circular', sub:'Looped list', icon:'<i class="fa fa-circle-notch"></i>', topics:['linkedlist'] },

  { id:'dfs', title:'DFS', sub:'Graph traversal', icon:'<i class="fa fa-project-diagram"></i>', topics:['graph'] },
  { id:'bfs', title:'BFS', sub:'Graph traversal', icon:'<i class="fa fa-network-wired"></i>', topics:['graph'] },
  { id:'bellman', title:'Bellman-Ford', sub:'Dynamic search', icon:'<i class="fa fa-route"></i>', topics:['graph'] },
  { id:'kruskal', title:'Kruskal\'s', sub:'Dynamic MST', icon:'<i class="fa fa-tree-city"></i>', topics:['graph'] },
  { id:'prim', title:'Prim\'s', sub:'Greedy MST', icon:'<i class="fa fa-city"></i>', topics:['graph'] },
  { id:'floyd', title:'Floyd-Warshall', sub:'Matrix search', icon:'<i class="fa fa-th-large"></i>', topics:['graph'] },
];

  const honey = q('#honeycomb');
  if (!honey) return;

  const colsPerRow = 4;
  buildHoneycomb(algos);

  function buildHoneycomb(list) {
    honey.innerHTML = '';
    let idx = 0;
    while (idx < list.length) {
      const row = document.createElement('div'); row.className = 'honeycomb-row';
      for (let c = 0; c < colsPerRow && idx < list.length; c++, idx++) row.appendChild(makeHex(list[idx]));
      honey.appendChild(row);
      if (idx < list.length) {
        const row2 = document.createElement('div'); row2.className = 'honeycomb-row row-offset';
        for (let c = 0; c < colsPerRow && idx < list.length; c++, idx++) row2.appendChild(makeHex(list[idx]));
        honey.appendChild(row2);
      }
    }
    const inners = qa('.hex .hex-inner');
    if (inners.length && window.gsap) {
      gsap.set(inners, { y: 18, opacity: 0, scale: 0.98 });
      gsap.to(inners, { y:0, opacity:1, scale:1, duration:0.65, stagger:0.03, ease:'power3.out' });
    }
    bindPointerTilt();
    bindKeyboardFocus();
  }

  function makeHex(item){
  const hex = document.createElement('button');
  hex.className = 'hex';
  hex.type = 'button';
  hex.dataset.algo = item.id;

  item.topics.forEach(topic => hex.classList.add(`topic-${topic}`));

  hex.innerHTML = `<div class="hex-inner" role="group" aria-label="${item.title} tile">
    <div class="icon">${item.icon}</div>
    <div class="label">${item.title}</div>
    <div class="sub">${item.sub}</div>
  </div>`;

  hex.addEventListener('click', () => selectHex(hex, item.id));
  hex.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectHex(hex, item.id); }
    if (e.key === 'ArrowRight') focusNextHex(hex, 1);
    if (e.key === 'ArrowLeft') focusNextHex(hex, -1);
    if (e.key === 'ArrowDown') focusNextHex(hex, 4);
    if (e.key === 'ArrowUp') focusNextHex(hex, -4);
  });

  return hex;
}


  function selectHex(hex, id){
    qa('.hex').forEach(h => h.dataset.active = 'false');
    hex.dataset.active = 'true';
    hex.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
    loadAlgorithm(id);
    if (window.gsap) gsap.fromTo(hex.querySelector('.hex-inner'), { scale: 1.02 }, { scale: 1.12, duration: 0.5, ease: 'elastic.out(1,0.6)' });
  }

  function focusNextHex(current, step){
    const list = qa('.hex').filter(h => h.style.display !== 'none');
    const idx = list.indexOf(current);
    if (idx === -1) return;
    const next = list[Math.max(0, Math.min(list.length - 1, idx + step))];
    if (next) next.focus();
  }

  qa('.quick-load').forEach(btn => btn.addEventListener('click', () => {
    const id = btn.dataset.algo;
    const hex = q(`.hex[data-algo="${id}"]`);
    if (hex) selectHex(hex, id);
  }));

 qa('.problems li').forEach(li => {
  li.addEventListener('click', () => {
    const selectedTopic = (li.dataset.topic || '').toLowerCase();

    const already = li.classList.contains('selected');
    qa('.problems li').forEach(x => x.classList.remove('selected'));

    if (already) {
      restoreAllHexes();
      return;
    }

    li.classList.add('selected');

    buildHoneycomb(algos);

    const hexes = qa('.hex');
    const toRemove = [];
    const toKeep = [];

    hexes.forEach(h => {
      const aid = h.dataset.algo;
      const meta = algos.find(a => a.id === aid);
      const matches = meta && Array.isArray(meta.topics) && meta.topics.includes(selectedTopic);
      if (matches) toKeep.push(h);
      else toRemove.push(h);
    });

    if (toRemove.length && window.gsap) {
      gsap.to(toRemove, {
        y: -18, opacity: 0, scale: 0.92, duration: 0.36, stagger: 0.03, ease: 'power2.in',
        onComplete: () => toRemove.forEach(el => el.remove())
      });
    } else {
      toRemove.forEach(el => el.remove());
    }

    if (toKeep.length && window.gsap) {
      gsap.fromTo(toKeep, { scale: 0.96, opacity: 0.9 }, {
        scale: 1, opacity: 1, duration: 0.42, stagger: 0.02, ease: 'power3.out'
      });
    }
  });
});

  function restoreAllHexes() {
    qa('.problems li').forEach(x => x.classList.remove('selected'));
    buildHoneycomb(algos);
  }

  const search = q('#globalSearch');
  if (search) {
    let debounce;
    q('#searchBtn')?.addEventListener('click', () => search.focus());
    search.addEventListener('input', (e) => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        const term = (e.target.value || '').trim().toLowerCase();
        qa('.hex').forEach(h => {
          const label = h.querySelector('.label').textContent.toLowerCase();
          const sub = h.querySelector('.sub').textContent.toLowerCase();
          const show = !term || label.includes(term) || sub.includes(term);
          h.style.display = show ? 'inline-block' : 'none';
        });
      }, 180);
    });
  }

  function bindPointerTilt(){
    qa('.hex').forEach(hex => {
      const inner = hex.querySelector('.hex-inner');
      if (!inner) return;
      hex.onpointermove = null;
      hex.onpointerleave = null;
      hex.addEventListener('pointermove', (e) => {
        if (!window.gsap) return;
        const rect = hex.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / rect.width;
        const dy = (e.clientY - cy) / rect.height;
        gsap.to(inner, { rotationY: dx * 6, rotationX: -dy * 6, transformPerspective: 800, duration: 0.35, ease: 'power3.out' });
      });
      hex.addEventListener('pointerleave', () => {
        if (!window.gsap) return;
        gsap.to(inner, { rotationY: 0, rotationX: 0, duration: 0.45, ease: 'elastic.out(1,0.6)' });
      });
    });
  }

  const calendarGrid = q('#calendarGrid');
  if (calendarGrid) {
    const days = 35;
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today); d.setDate(today.getDate() - i);
      const cell = document.createElement('div'); cell.className = 'calendar-cell';
      const seed = (d.getDate() * 7 + d.getMonth() + d.getFullYear()) % 10 / 10;
      const level = seed > 0.85 ? 3 : seed > 0.6 ? 2 : seed > 0.3 ? 1 : 0;
      cell.dataset.level = level;
      const inner = document.createElement('span');
      inner.title = `${d.toDateString()} — ${level === 0 ? 'No activity' : level === 1 ? 'Low' : level === 2 ? 'Medium' : 'High'}`;
      cell.appendChild(inner);
      calendarGrid.appendChild(cell);
    }
    if (window.gsap) gsap.from('.calendar-cell > span', { scale: 0.65, opacity: 0, stagger: 0.02, duration: 0.45, ease: 'back.out(1.1)' });
  }

  const savedProgress = Number(localStorage.getItem('ag-progress')) || 42;
  const arc = q('#progressArc');
  const needle = q('#needle');
  const gaugePercent = q('#gaugePercent');
  if (arc && needle && gaugePercent && window.gsap) {
    const fullLength = 251;
    const offset = fullLength - (savedProgress / 100) * fullLength;
    gsap.to(arc, { strokeDashoffset: offset, duration: 1.2, ease: 'power3.out' });
    const angle = -90 + (savedProgress * 1.8);
    gsap.to(needle, { rotate: angle, transformOrigin: '50% 50%', duration: 1.2, ease: 'expo.out' });
    gsap.to(gaugePercent, { innerText: savedProgress, duration: 1.2, snap: { innerText: 1 }, ease: 'power1.out' });
  }

  q('#syncProgress')?.addEventListener('click', () => {
    const cur = Number(localStorage.getItem('ag-progress')) || savedProgress;
    const next = Math.min(100, cur + 5);
    localStorage.setItem('ag-progress', String(next));
    animateGauge(next);
    showToast('Progress synced');
  });
  q('#resetProgress')?.addEventListener('click', () => {
    localStorage.removeItem('ag-progress');
    animateGauge(0);
    showToast('Progress reset');
  });

  function animateGauge(value) {
    const arc = q('#progressArc'), needle = q('#needle'), gaugePercent = q('#gaugePercent');
    if (!arc || !needle || !gaugePercent || !window.gsap) return;
    const full = 251;
    const off = full - (value / 100) * full;
    gsap.to(arc, { strokeDashoffset: off, duration: 0.9, ease: 'power2.out' });
    const angle = -90 + (value * 1.8);
    gsap.to(needle, { rotate: angle, duration: 0.9, ease: 'expo.out', transformOrigin: '50% 50%' });
    gsap.to(gaugePercent, { innerText: value, duration: 0.9, snap: { innerText: 1 }, ease: 'power1.out' });
  }

  function loadAlgorithm(id){
    showToast(`Loading visualizer: ${id}`, 900);
    const placeholder = q('#visualizerPlaceholder');
    if (!placeholder) return;
    placeholder.innerHTML = `
      <div class="viz-mounted">
        <h3 style="margin:0 0 8px">${toTitle(id)} Visualizer</h3>
        <div class="viz-controls" style="display:flex;gap:8px;margin-bottom:10px">
          <button class="btn outline" data-action="play">Play</button>
          <button class="btn outline" data-action="step">Step</button>
          <button class="btn outline" data-action="reset">Reset</button>
        </div>
        <div class="viz-canvas" id="vizCanvas" style="min-height:220px;border-radius:10px;border:1px dashed rgba(255,255,255,0.03);display:flex;align-items:center;justify-content:center;color:var(--muted)">
          [Canvas area for ${id}]
        </div>
      </div>
    `;
  }
  function toTitle(id){ return (id || '').replace(/[-_]/g,' ').replace(/\b\w/g, c => c.toUpperCase()); }

  function showToast(text, ms = 900){
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = text;
    document.body.appendChild(t);
    if (window.gsap) {
      gsap.fromTo(t, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.26, ease: 'power2.out' });
      setTimeout(() => gsap.to(t, { y: -20, opacity: 0, duration: 0.36, onComplete: () => t.remove() }), ms);
    } else {
      setTimeout(() => t.remove(), ms);
    }
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (search) { search.focus(); showToast('Search focused', 600); }
    }
  });

  const firstHex = q('.hex');
  if (firstHex) firstHex.tabIndex = 0;

  bindPointerTilt();
  bindKeyboardFocus();

  function bindKeyboardFocus(){
    const all = qa('.hex');
    all.forEach(h => { h.tabIndex = 0; });
  }
});