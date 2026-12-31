/* 우주네 2027 — 장식은 공지 및 양식과 독립적으로 동작 */
(() => {
  const find = s => document.querySelector(s);
  const root = document.documentElement;
  const still = () => root.classList.contains('still');
  function decor(parent, name, markup = '') {
    const el = document.createElement('div');
    el.className = name;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = markup;
    parent.append(el);
    return el;
  }
  const star = '<path d="M0-24Q2-3 16 0Q2 3 0 24Q-2 3-16 0Q-2-3 0-24" fill="currentColor"/>';
  const gem = `<svg viewBox="-60 -60 120 120" fill="none">
    <defs>
      <linearGradient id="metal" x2=".35" y2="1"><stop stop-color="#ffefa4"/><stop offset=".28" stop-color="#fff6df"/><stop offset=".56" stop-color="#d49a60"/><stop offset=".82" stop-color="#ffebbb"/><stop offset="1" stop-color="#ab6842"/></linearGradient>
      <linearGradient id="amethyst" x2="1" y2=".8"><stop stop-color="#a4edff"/><stop offset=".5" stop-color="#7553fb"/><stop offset="1" stop-color="#ff98f0"/></linearGradient>
    </defs>
    <g stroke="url(#metal)"><circle r="33" fill="#241952" stroke-width="2"/><circle r="29"/>
    <g class="wheel"><circle r="40" stroke-dasharray="1 6.85" stroke-width="3"/><circle r="37" stroke-dasharray="41 17"/>
    <path d="M-27-27 0-17 27-27 17 0 27 27 0 17-27 27-17 0Z" fill="#544092"/></g>
    <path d="M0-54 10-10 48 0 10 10 0 54-10 10-48 0-10-10Z" fill="url(#metal)"/>
    <path d="M0-31 17 0 0 31-17 0Z" fill="url(#amethyst)" stroke-width="2"/></g>
    <path d="M0-28V0H-15Z M0 28V0H15Z" fill="#fff" opacity=".38"/>
    <g color="white" transform="scale(.54)">${star}</g></svg>`;
  const year = decor(find('.copy'),'year',`<svg viewBox="0 0 66 48" fill="none">
    <circle cx="33" cy="24" r="17" fill="url(#amethyst)" stroke="#ffe0af"/>
    <path d="M43 10C82-5 57 20 35 30S-10 43 16 25" stroke="url(#metal)" stroke-width="3"/>
    <g color="#fff2bf" transform="translate(12 10) scale(.38)">${star}</g></svg>
    <b>2027</b> HAPPY NEW YEAR`);
  find('.copy').prepend(year);
  const frame = find('#key>div');
  const edge = `<svg viewBox="0 0 92 92" fill="none" stroke="url(#metal)">
    <path d="M2 87V29L29 2H87M9 65V36L36 9H65" stroke-width="1.6"/>
    <path d="M2 10 10 2 18 10 10 18Z" fill="#895bd6"/>
    <path d="M6 54 18 42 20 20 42 18 54 6 31 13 13 13 13 31Z" fill="url(#metal)"/>
    <g color="#ffebb8" transform="translate(29 29) scale(.56)">${star}</g></svg>`;
  decor(frame,'trim',edge.repeat(4));
  decor(frame,'compass',gem);
  decor(find('#acceptBox'),'compass',gem.replace(/<defs>[\s\S]*?<\/defs>/,''));
  const titles = ['GAMES','JOIN','RULES','PARTY','SUPPORT','FAQ'];
  document.querySelectorAll('.sec h2').forEach((h,i) => {
    h.prepend(decor(h,'chapter',`<i></i> 0${i+1} &nbsp; ${titles[i]}`));
  });
  const line = decor(find('#topbar'),'readline');
  function progress() {
    const range = root.scrollHeight - innerHeight;
    line.style.transform = 'scaleX(' + Math.min(1, Math.max(0,scrollY / (range || 1))) + ')';
  }
  addEventListener('scroll',progress,{passive:true});
  new ResizeObserver(progress).observe(document.body);
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'skySwitch';
  toggle.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
  const sync = () => {
    toggle.title = find('#motion').textContent;
    toggle.setAttribute('aria-label',toggle.title);
    toggle.querySelector('path').setAttribute('d',still()?'M6 4l14 8-14 8Z':'M6 5h4v14H6zm8 0h4v14h-4z');
    if(still()) document.querySelectorAll('.celebrate').forEach(e=>e.remove());
  };
  toggle.onclick = () => find('#motion').click();
  find('#burger').before(toggle);
  new MutationObserver(sync).observe(find('#motion'),{childList:true});
  sync();

  // 장식이 화면을 벗어나면 반복 재생 중지
  const visibility = new IntersectionObserver(entries => entries.forEach(e =>
    e.target.classList.toggle('sleep',!e.isIntersecting)));
  const leaf = '<svg viewBox="0 0 32 32"><path fill="currentColor" d="M16 0l4 8 4-3-2 10 5-5 1 4 4-1-3 6 2 1-10 6 1 2-6-1 1 5h-2v-5l-6 1 1-3-10-6 3-1-3-6 5 2 1-4 5 5L9 5l4 3z"/></svg>';
  for(const [sel,count,shape] of [['.hero',36,''],['.game:not(.maple) .art',16,''],['.maple .art',9,leaf],['.end',24,'']]) {
    const area = find(sel);
    const layer = decor(area,'drift');
    visibility.observe(area);
    for(let i=0;i<count;i++) {
      const p = document.createElement('i');
      p.innerHTML = shape;
      p.style.cssText = `left:${(i*61.8)%100}%;--speed:${(shape?6:9)+i%8}s;animation-delay:-${i*2.79}s;--size:${shape?10+i%9:2+i%4}px`;
      layer.append(p);
    }
  }
  // 완료 상태에서만 한 번 축하
  find('#acceptForm').addEventListener('submit',()=>{
    if(still() || find('#done').hidden) return;
    const area = decor(find('#acceptBox'),'celebrate');
    for(let i=0;i<42;i++){
      const angle = i*2.4, radius = 110 + i%7*34;
      const bit = decor(area,'glint',`<svg viewBox="-18 -24 36 48">${star}</svg>`);
      bit.style.cssText = `--dx:${Math.cos(angle)*radius}px;--dy:${Math.sin(angle)*radius-60}px;animation-delay:${i%6*.06}s`;
    }
    setTimeout(()=>area.remove(),2100);
  });
})();
