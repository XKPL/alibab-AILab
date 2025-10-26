(function(){
  const root = document.documentElement;
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedTheme = localStorage.getItem('theme');
  function applyTheme(theme){
    if(theme === 'light'){
      root.setAttribute('data-theme','light');
    }else{
      root.removeAttribute('data-theme');
    }
  }
  applyTheme(savedTheme || (prefersDark ? 'dark' : 'dark'));

  const themeToggle = document.getElementById('themeToggle');
  if(themeToggle){
    themeToggle.addEventListener('click',()=>{
      const isLight = root.getAttribute('data-theme') === 'light';
      const next = isLight ? 'dark' : 'light';
      applyTheme(next);
      localStorage.setItem('theme', next);
    });
  }

  // Scroll progress bar
  let progressBar = document.querySelector('.scroll-progress');
  if(!progressBar){
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.appendChild(progressBar);
  }
  function updateProgress(){
    const h = document.documentElement;
    const scrolled = (h.scrollTop || document.body.scrollTop);
    const height = (h.scrollHeight - h.clientHeight) || 1;
    const w = Math.min(100, Math.max(0, (scrolled / height) * 100));
    progressBar.style.width = w + '%';
    const header = document.querySelector('.site-header');
    if(header){ header.classList.toggle('scrolled', scrolled > 10); }
  }
  window.addEventListener('scroll', updateProgress, {passive:true});
  window.addEventListener('load', updateProgress);

  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  let navOverlay = document.querySelector('.nav-overlay');
  if(!navOverlay){
    navOverlay = document.createElement('div');
    navOverlay.className = 'nav-overlay';
    document.body.appendChild(navOverlay);
  }
  function closeMenu(){
    if(navMenu){ navMenu.classList.remove('open'); }
    if(navToggle){ navToggle.setAttribute('aria-expanded','false'); }
    if(navOverlay){ navOverlay.classList.remove('show'); }
    document.body.classList.remove('no-scroll');
  }
  if(navToggle && navMenu){
    navToggle.addEventListener('click',()=>{
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      navMenu.classList.toggle('open');
      navOverlay.classList.toggle('show');
      const nowOpen = navMenu.classList.contains('open');
      document.body.classList.toggle('no-scroll', nowOpen);
      if(nowOpen){
        const firstLink = navMenu.querySelector('a');
        if(firstLink){ firstLink.focus(); }
      }
    });
    navMenu.addEventListener('click',(e)=>{
      if(e.target.closest('a')){ closeMenu(); }
    });
    navOverlay.addEventListener('click', closeMenu);
    document.addEventListener('keydown',(e)=>{
      if(e.key === 'Escape'){ closeMenu(); }
    });
  }

  const backToTop = document.getElementById('backToTop');
  if(backToTop){
    backToTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
    window.addEventListener('scroll',()=>{
      if(window.scrollY > 400){
        backToTop.classList.add('show');
      }else{
        backToTop.classList.remove('show');
      }
    });
  }

  const anchors = Array.from(document.querySelectorAll('.nav-menu a[href^="#"]'));
  const sections = anchors.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  function onScrollSpy(){
    const y = window.scrollY + 120;
    let activeIndex = -1;
    for(let i=0;i<sections.length;i++){
      const el = sections[i];
      if(el && el.offsetTop <= y){ activeIndex = i; }
    }
    anchors.forEach((a,i)=>a.classList.toggle('active', i===activeIndex));
  }
  window.addEventListener('scroll', onScrollSpy, {passive:true});
  window.addEventListener('load', onScrollSpy);

  // Smooth anchor with offset
  anchors.forEach(a=>{
    a.addEventListener('click', (e)=>{
      const href = a.getAttribute('href');
      if(href && href.startsWith('#')){
        e.preventDefault();
        const target = document.querySelector(href);
        if(target){
          const header = document.querySelector('.site-header');
          const offset = (header ? header.offsetHeight : 64) + 12;
          const top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({top, behavior:'smooth'});
        }
      }
    });
  });

  // Breadcrumbs injection (simple heuristic from document.title)
  (function(){
    const main = document.getElementById('main');
    if(!main){return;}
    const h2 = main.querySelector('h2.section-title');
    const onHome = !!document.getElementById('home');
    if(h2 && !onHome && !main.querySelector('.breadcrumbs')){
      const trail = document.createElement('nav');
      trail.className = 'breadcrumbs';
      trail.setAttribute('aria-label','面包屑');
      const home = '<a href="index.html">首页</a>';
      const current = `<span class="sep">/</span><span class="current">${h2.textContent.trim()}</span>`;
      trail.innerHTML = home + current;
      const container = main.querySelector('.container') || main;
      container.insertBefore(trail, container.firstElementChild);

      // Add BreadcrumbList structured data
      const ld = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          {"@type":"ListItem","position":1,"name":"首页","item": location.origin + location.pathname.replace(/[^/]*$/, 'index.html')},
          {"@type":"ListItem","position":2,"name": h2.textContent.trim(),"item": location.href}
        ]
      };
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(ld);
      document.head.appendChild(script);
    }
    // Activate current nav visually if aria-current not present
    const navLinks = document.querySelectorAll('.nav-menu a[href]');
    const path = location.pathname.split('/').pop() || 'index.html';
    navLinks.forEach(a=>{
      const href = a.getAttribute('href');
      if(href === path){ a.setAttribute('aria-current','page'); }
    });
  })();

  // Head meta/title unifier
  (function(){
    const isHome = !!document.getElementById('home');
    const siteSuffix = '｜形式化科学竞赛 2025';
    const head = document.head;
    function ensureMeta(selector, attrs){
      let el = head.querySelector(selector);
      if(!el){
        el = document.createElement('meta');
        Object.keys(attrs).forEach(k=>{ if(k!=='selector'){ el.setAttribute(k, attrs[k]); }});
        head.appendChild(el);
      }else{
        Object.keys(attrs).forEach(k=>{ if(k!=='selector' && !el.getAttribute(k)){ el.setAttribute(k, attrs[k]); }});
      }
      return el;
    }
    // Title template: keep explicit titles, otherwise derive from h2
    if(!isHome){
      const h2 = document.querySelector('main h2.section-title');
      const base = (document.title || '').replace(siteSuffix,'').trim();
      const wantBase = base && base !== '' ? base : (h2 ? h2.textContent.trim() : '页面');
      document.title = wantBase.endsWith('形式化科学竞赛 2025') ? wantBase : (wantBase + siteSuffix);
    }
    // Description fallback
    const descExisting = head.querySelector('meta[name="description"]');
    if(!descExisting){
      ensureMeta('meta[name="description"]', { name:'description', content:'阿里巴巴与上海人工智能实验室联合主办的形式化科学竞赛 2025。' });
    }
    // OpenGraph & Twitter defaults
    const titleForOg = document.title;
    const descForOg = (head.querySelector('meta[name="description"]')||{}).content || '';
    const og = (p,v)=>ensureMeta(`meta[property="${p}"]`, { property:p, content:v });
    og('og:type','website');
    og('og:title', titleForOg);
    og('og:description', descForOg);
    og('og:image','assets/img/og-cover.svg');
    ensureMeta('meta[name="twitter:card"]', { name:'twitter:card', content:'summary_large_image' });
    // Canonical fallback (relative)
    if(!head.querySelector('link[rel="canonical"]')){
      const link = document.createElement('link');
      link.setAttribute('rel','canonical');
      link.setAttribute('href', location.origin + location.pathname);
      head.appendChild(link);
    }
  })();

  // Page TOC generation for long-form pages
  (function(){
    const main = document.getElementById('main');
    if(!main){return;}
    const headings = Array.from(main.querySelectorAll('h2, h3')).filter(h=>h.id || (h.textContent || '').trim().length > 0);
    // Only generate TOC when there are multiple headings and not on home
    if(headings.length < 3 || document.getElementById('home')){ return; }
    // Assign ids when missing
    headings.forEach(h=>{
      if(!h.id){
        h.id = 'h-' + h.textContent.trim().toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/gi,'-').replace(/^-+|-+$/g,'');
      }
    });
    const container = main.querySelector('.container');
    if(!container){return;}
    // Create TOC box and place it before the first section-title sibling content
    const toc = document.createElement('aside');
    toc.className = 'page-toc';
    toc.setAttribute('aria-label','页面目录');
    toc.innerHTML = '<h4>目录</h4><button class="btn small" type="button" data-toc-toggle aria-expanded="false" aria-controls="toc-list">展开目录</button><ul id="toc-list" hidden></ul>';
    const list = toc.querySelector('ul');
    headings.forEach(h=>{
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent.trim();
      li.appendChild(a);
      list.appendChild(li);
    });
    // Insert TOC: if layout has grid, mount into first column; else prepend after breadcrumbs
    const firstSection = main.querySelector('.section .container') || container;
    const breadcrumbs = container.querySelector('.breadcrumbs');
    if(breadcrumbs){
      breadcrumbs.after(toc);
    }else{
      container.insertBefore(toc, container.firstElementChild);
    }
    // TOC toggle and default state by viewport
    const toggle = toc.querySelector('[data-toc-toggle]');
    function setToc(open){
      toggle.setAttribute('aria-expanded', String(open));
      if(open){ list.hidden = false; toggle.textContent = '收起目录'; }
      else { list.hidden = true; toggle.textContent = '展开目录'; }
    }
    // Open by default on large screens, collapsed on small
    const mql = window.matchMedia('(min-width: 1024px)');
    function applyPreferred(){ setToc(mql.matches); }
    applyPreferred();
    if(typeof mql.addEventListener === 'function'){
      mql.addEventListener('change', e => setToc(e.matches));
    }else if(typeof mql.addListener === 'function'){
      // Safari/older browsers
      mql.addListener(e => setToc(e.matches));
    }
    toggle.addEventListener('click',()=>{
      const open = toggle.getAttribute('aria-expanded') === 'true';
      setToc(!open);
    });

    // Scroll spy for TOC
    const tocLinks = Array.from(toc.querySelectorAll('a'));
    function updateToc(){
      const y = window.scrollY + 120;
      let activeIdx = -1;
      for(let i=0;i<headings.length;i++){
        const el = headings[i];
        if(el.offsetTop <= y) activeIdx = i;
      }
      tocLinks.forEach((a,i)=>a.classList.toggle('active', i===activeIdx));
    }
    window.addEventListener('scroll', updateToc, {passive:true});
    window.addEventListener('load', updateToc);
  })();

  const countdownEl = document.querySelector('.countdown');
  if(countdownEl){
    const deadline = new Date(countdownEl.dataset.deadline || '').getTime();
    if(!isNaN(deadline)){
      function updateCountdown(){
        const now = Date.now();
        let diff = Math.max(0, deadline - now);
        const days = Math.floor(diff / (24*3600*1000)); diff -= days*24*3600*1000;
        const hours = Math.floor(diff / (3600*1000)); diff -= hours*3600*1000;
        const minutes = Math.floor(diff / (60*1000)); diff -= minutes*60*1000;
        const seconds = Math.floor(diff / 1000);
        const dEl = countdownEl.querySelector('[data-days]');
        const hEl = countdownEl.querySelector('[data-hours]');
        const mEl = countdownEl.querySelector('[data-minutes]');
        if(dEl) dEl.textContent = String(days);
        if(hEl) hEl.textContent = String(hours).padStart(2,'0');
        if(mEl) mEl.textContent = String(minutes).padStart(2,'0');
        let sEl = countdownEl.querySelector('[data-seconds]');
        if(!sEl){
          sEl = document.createElement('span');
          sEl.setAttribute('data-seconds','');
          sEl.style.marginLeft = '2px';
          countdownEl.querySelector('strong').append(' ', sEl);
        }
        sEl.textContent = String(seconds).padStart(2,'0') + '秒';
      }
      updateCountdown();
      setInterval(updateCountdown, 1000);
    }
  }

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!prefersReduced && 'IntersectionObserver' in window){
    const io = new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting){
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      }
    },{threshold:0.12});
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  }else{
    document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in'));
  }

  const subscribeForm = document.querySelector('form.subscribe');
  if(subscribeForm){
    const input = subscribeForm.querySelector('input[type="email"]');
    const hint = subscribeForm.querySelector('[data-subscribe-msg]');
    
    // 实时验证 - 输入时反馈
    let validationTimeout;
    input?.addEventListener('input', (e) => {
      clearTimeout(validationTimeout);
      const value = e.target.value.trim();
      
      // 移除之前的状态
      input.classList.remove('valid', 'invalid');
      
      if(!value) {
        hint.textContent = '获取通告与进展';
        hint.style.color = 'var(--muted)';
        return;
      }
      
      validationTimeout = setTimeout(() => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const isValid = emailRegex.test(value);
        
        if(isValid) {
          input.classList.add('valid');
          hint.textContent = '✓ 邮箱格式正确';
          hint.style.color = 'var(--success)';
        } else {
          input.classList.add('invalid');
          hint.textContent = '⚠ 请检查邮箱格式';
          hint.style.color = 'var(--warning)';
        }
      }, 400); // 防抖 400ms
    });
    
    // 提交处理
    subscribeForm.addEventListener('submit',(e)=>{
      e.preventDefault();
      if(!input || !input.value){return;}
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const ok = emailRegex.test(input.value.trim());
      if(ok){
        hint.textContent = '✓ 订阅成功！通告发布时将邮件通知你。';
        hint.style.color = 'var(--success)';
        input.value = '';
        input.classList.remove('valid', 'invalid');
        // 3秒后恢复提示
        setTimeout(() => {
          hint.textContent = '获取通告与进展';
          hint.style.color = 'var(--muted)';
        }, 3000);
      }else{
        hint.textContent = '✗ 请输入有效邮箱地址';
        hint.style.color = 'var(--danger)';
      }
    });
  }
})();
