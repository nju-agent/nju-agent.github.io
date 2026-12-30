(function () {
  'use strict';
  const { System, dt } = window.ThreeBody;
  const one = s => document.querySelector(s);
  const root = document.documentElement;
  const pi2 = Math.PI * 2;
  const palette = [
    ['#ffd466', '#f36b1e', '#c6270e'],
    ['#62d6ff', '#1563ef', '#112eae'],
    ['#8db5ff', '#345bd0', '#071344']
  ];
  const warmPalette = [
    ['#fff7c5', '#ffb531', '#ec4604'],
    ['#ffbd75', '#f03812', '#9e1412'],
    ['#e3fbff', '#86caff', '#31599c']
  ];
  function disk(c,x,y,r,fill) {
    c.beginPath(); c.arc(x,y,r,0,pi2); c.fillStyle=fill; c.fill();
  }

  // Paint high-resolution, granular stellar photospheres once, independent of the orbit.
  function starImage([light,base,deep]) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 256;
    const g = sprite.getContext('2d');
    const corona = g.createRadialGradient(128,128,57,128,128,128);
    corona.addColorStop(0,base+'87'); corona.addColorStop(.28,base+'26'); corona.addColorStop(1,base+'00');
    disk(g,128,128,127,corona);
    const fill = g.createRadialGradient(107,103,2,128,128,61);
    fill.addColorStop(0,light); fill.addColorStop(.52,base); fill.addColorStop(.96,deep); fill.addColorStop(1,light);
    disk(g,128,128,61,fill);
    g.save(); g.clip();
    for (let i=0;i<2900;i++) {
      const x=Math.random()*124+66, y=Math.random()*124+66;
      g.globalAlpha=Math.random()*.48;
      disk(g,x,y,Math.random()*2.5+.3, Math.random()>.42?light:deep);
    }
    g.restore();
    g.globalAlpha=.32;
    for(let i=0;i<500;i++){
      const theta=Math.random()*pi2, r=60+Math.random()**4*11;
      disk(g,128+r*Math.cos(theta),128+r*Math.sin(theta),.6+Math.random()*1.5,base);
    }
    return sprite;
  }
  const coolStars = palette.map(starImage);
  const warmStars = warmPalette.map(starImage);

  // Both sites aim at Star A. Each landscape supplies its own pivot and scale.
  function redCoastAntenna(plot) {
    const pivot = plot.parentElement.querySelector('.coast-pivot');
    if (!pivot) return;
    pivot.innerHTML = `
      <defs>
        <linearGradient id="coast-bowl" x2=".3" y2="1">
          <stop stop-color="#ffe4bd"/><stop offset=".17" stop-color="var(--dish-light)"/>
          <stop offset=".55" stop-color="var(--dish-mid)"/><stop offset="1" stop-color="currentColor"/>
        </linearGradient>
        <radialGradient id="coast-light">
          <stop stop-color="#fffbd7"/><stop offset=".13" stop-color="#ffb24d"/>
          <stop offset=".35" stop-color="#ff4723" stop-opacity=".8"/><stop offset="1" stop-color="#ff2821" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="coast-glow">
          <stop stop-color="#ff341a" stop-opacity="0"/><stop offset=".5" stop-color="#ff4819" stop-opacity=".54"/>
          <stop offset="1" stop-color="#ff341a" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <g class="coast-dish">
        <g class="coast-feed">
          <g class="coast-ray" transform="scale(1 0)">
            <rect x="-5" y="-1" width="10" height="1" fill="url(#coast-glow)"/>
            <path d="M0 0V-1" stroke="#ff4729" stroke-width="1.65" vector-effect="non-scaling-stroke"/>
            <path d="M0 0V-1" stroke="#ffddac" stroke-width=".6" vector-effect="non-scaling-stroke"/>
          </g>
          <g class="coast-pulse">
            <circle r="8" fill="url(#coast-light)"/>
            <path d="M0 8V-6" stroke="#ffe4ae" stroke-width="1.6" stroke-linecap="round"/>
          </g>
        </g>
        <g class="coast-reflector">
          <path d="M-33-17Q0 21 33-17Z" fill="url(#coast-bowl)" stroke="currentColor" stroke-width="1.5"/>
          <path d="M-24-15Q-10 0 0 1M-12-15Q-5 1 0 1M12-15Q5 1 0 1M24-15Q10 0 0 1" stroke="currentColor" opacity=".75"/>
          <ellipse cy="-17" rx="33" ry="5.5" fill="var(--dish-mid)" stroke="var(--dish-light)" stroke-width="1.5"/>
          <path d="M-29-17 0-36 29-17M0-13V-37" stroke="currentColor" stroke-width="1.6"/>
          <path d="M0-33V-38" stroke="var(--dish-light)" stroke-width="3"/>
          <circle cy="-38" r="12" fill="url(#coast-light)"/>
          <circle cy="-38" r="1.75" fill="#ffeba9"/>
          <circle r="4.4" fill="currentColor" stroke="var(--dish-mid)"/>
        </g>
      </g>`;
    const dish = pivot.querySelector('.coast-dish');
    const feed = pivot.querySelector('.coast-feed');
    const reflector = pivot.querySelector('.coast-reflector');
    const ray = pivot.querySelector('.coast-ray');
    const pulse = pivot.querySelector('.coast-pulse');
    let scale, pivotX, pivotY, offset;
    return {
      horizon: pivot.closest('.coast-horizon'),
      resize() {
        // The personal night scene already has a beacon on its radio tower.
        const tower = pivot.hasAttribute('data-night-beacon') && root.dataset.sky === 'night';
        offset = tower ? 0 : 38;
        reflector.style.display = tower ? 'none' : '';
        feed.setAttribute('transform', 'translate(0 ' + -offset + ')');
        // Convert the origin from SVG units to plot pixels only on layout/theme changes.
        const matrix = pivot.getScreenCTM();
        const bounds = plot.getBoundingClientRect();
        scale = matrix && matrix.a;
        if (!scale) return;
        pivotX = matrix.e - bounds.left;
        pivotY = matrix.f - bounds.top;
      },
      aim(x, y, radius, seconds) {
        if (!scale) return;
        const dx = x - pivotX, dy = y - pivotY;
        const angle = Math.atan2(dx, -dy) * 180 / Math.PI;
        const length = Math.max(0, (Math.hypot(dx, dy) - radius * .8) / scale - offset);
        const phase = (seconds / 3.6 + .17) % 1;
        dish.setAttribute('transform', 'rotate(' + angle + ')');
        ray.setAttribute('transform', 'scale(1 ' + length + ')');
        pulse.setAttribute('transform', 'translate(0 ' + (-phase * length) + ')');
      }
    };
  }

  function mount() {
    const plot = one('.sky-plot');
    if (!plot) return;
    const antenna = redCoastAntenna(plot);
    const controller = new AbortController();
    const listen = (target, type, callback, capture = false) =>
      target.addEventListener(type, callback, { capture, signal: controller.signal });
    const meta = one('meta[name="theme-color"]') || document.createElement('meta');
    const previousColor = meta.content;
    const hadMeta = meta.isConnected;
    if (!hadMeta) {
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    const canvas = plot.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const markers = Array.from(plot.querySelectorAll('.star-point'));
    const tip = one('#star-data');
    const eraButtons = document.querySelectorAll('.orbit-controls [data-era]');
    const logo = one('.orbit-logo');
    // Keep the second layer for the crossfade, but fetch it only after the first
    // scene has loaded, or immediately if the visitor intends to switch eras.
    const landscape = plot.closest('.dawn');
    const prepareWarmSky = () => landscape.classList.add('warm-sky');
    let warmTimer, warmIdle;
    function scheduleWarmSky() {
      if (navigator.connection?.saveData || navigator.connection?.effectiveType?.includes('2g')) return;
      warmTimer = setTimeout(() => {
        if (window.requestIdleCallback) warmIdle = requestIdleCallback(prepareWarmSky);
        else prepareWarmSky();
      }, 2200);
    }
    if (document.readyState === 'complete') scheduleWarmSky();
    else listen(window, 'load', scheduleWarmSky);
    for (const control of [logo, one('.orbit-controls [data-era=chaotic]')]) {
      if (!control) continue;
      listen(control, 'pointerenter', prepareWarmSky);
      listen(control, 'focus', prepareWarmSky);
    }
    // The team site's persistent header owns its switch across route changes.
    const managed = document.body.hasAttribute('data-orbit-managed');
    const theme = managed ? null : one('.sky-toggle');
    const play = one('.orbit-play');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const sky = one('.starfield');
    const shouldPause = () => reduce.matches || !!sky?.hasAttribute('data-paused');
    const trace = document.createElement('canvas');
    const pen = trace.getContext('2d');
    const night = () => root.dataset.sky === 'night';
    const timeScale = .32; // model time per second of visible animation
    let system, history, sample, maxSamples;
    let era = managed && root.dataset.era === 'chaotic' ? 'chaotic' : 'stable';
    let width, height, zoom, screenScale, tilt, stacked, selected = -1;
    let paused = shouldPause(), visible = false, anim = 0, last = null, remainder = 0, elapsed = 0;
    let inspectBy = '', needsTrace = true;
    let sprites;
    function record() {
      history.push(system.stars.map(s=>[s.x,s.y]));
      if(history.length>maxSamples) history.shift();
      needsTrace = true;
    }
    function advance() {
      system.step();
      if (++sample === 20) { sample = 0; record(); }
    }
    function reset(mode) {
      era = mode;
      if (era === 'chaotic') prepareWarmSky();
      // Small displacement from the equal-mass figure eight, or a spinning,
      // strongly perturbed initial state with more frequent close encounters.
      system = era === 'stable' ? new System(.320,.534,0,.008) : new System(.345,.5,.1,.09);
      tilt = era === 'stable' ? 1 : .74;
      history=[]; sample=0; remainder=0; last=null; zoom=0;
      maxSamples = era === 'stable' ? 1280 : 1050;
      // Integrate a real prefix, so the opening view includes the recent paths.
      const warmup = maxSamples * 20 + (!sprites ? 910 : Math.floor(Math.random()*2100));
      for(let i=0;i<warmup;i++) advance();
      for (const button of eraButtons) button.setAttribute('aria-pressed',String(button.dataset.era===era));
      if(logo) logo.dataset.era=era;
      if (root.dataset.era !== era) {
        root.dataset.era=era;
        if (managed) window.dispatchEvent(new Event('erachange'));
      }
      sprites=era==='chaotic'?warmStars:coolStars;
      applyTheme();
      inspect(-1);
    }
    function resize() {
      width=plot.clientWidth; height=plot.clientHeight;
      if(!width || !height) return;
      stacked=getComputedStyle(plot).getPropertyValue('--stacked').trim()==='1';
      zoom=0;
      const dpr=Math.min(2.5, Math.max(1.5,window.devicePixelRatio||1));
      for (const layer of [canvas,trace]) {
        layer.width=Math.round(width*dpr); layer.height=Math.round(height*dpr);
        layer.getContext('2d').setTransform(layer.width/width,0,0,layer.height/height,0,0);
      }
      screenScale=Math.min(1.12,Math.max(.72,width/500));
      if(antenna) antenna.resize();
      needsTrace=true;
      redraw();
    }
    function paintPaths() {
      // The chaotic system is viewed at an incline to fit the wide viewport.
      let xMax=1.02, yMax=.52;
      for(const points of history) for(const [x,y] of points) {
        xMax=Math.max(xMax,Math.abs(x)); yMax=Math.max(yMax,Math.abs(y)*tilt);
      }
      const margin=26*screenScale;
      const fit=Math.min((width/2-margin)/xMax,(height/2-margin)/yMax);
      zoom = zoom ? Math.min(fit,zoom*1.008) : fit;
      pen.clearRect(0,0,width,height);
      pen.save(); pen.translate(width/2,height/2);
      pen.lineWidth=.9;
      const warm=era==='chaotic';
      pen.strokeStyle=warm?'#f6b797':'#8db4d7';
      for(const [x,y] of [[-.39,-.32],[.30,-.40],[.42,.26],[-.26,.37],[.04,.43],[0,0]]){
        const a=x*width,b=y*height;
        pen.beginPath();pen.moveTo(a-3.5,b);pen.lineTo(a+3.5,b);
        pen.moveTo(a,b-3.5);pen.lineTo(a,b+3.5);pen.stroke();
      }
      const ink=warm?['#fff9dd','#ffcf99','#ffd6cb']:['#e7f1ff','#9ee4ff','#bbd9ff'];
      const count=history.length;
      pen.lineJoin='round';
      for(let i=0;i<3;i++) {
        pen.strokeStyle=ink[i];
        // The left edge of the desktop sky fades into the light reading surface.
        if(!night() && !stacked){
          const gradient=pen.createLinearGradient(-width/2,0,width/2,0);
          const shadow=warm?['#943419','#ab4924','#792531']:['#174981','#066197','#174692'];
          gradient.addColorStop(0,shadow[i]);
          gradient.addColorStop(.14,shadow[i]);
          gradient.addColorStop(.34,ink[i]);
          pen.strokeStyle=gradient;
        }
        for(let j=0;j<count-1;j+=22) {
          const age=j/count;
          pen.lineWidth=.75+age**7*.65;
          pen.globalAlpha=(.14+.48*age**1.9)*1.49;
          pen.beginPath();
          for(let k=j;k<=Math.min(j+22,count-1);k++){
            const [x,y]=history[k][i];pen.lineTo(x*zoom,-y*zoom*tilt);
          }
          pen.stroke();
        }
        // Direction tick on a recent segment of the orbit.
        const j=count-29;
        if(j>0) {
          const [x,y]=history[j][i], [a,b]=history[j-1][i];
          pen.save();pen.translate(zoom*x,-zoom*y*tilt);pen.rotate(Math.atan2((b-y)*tilt,x-a));
          pen.globalAlpha=.85;pen.lineWidth=1.2;
          pen.beginPath();pen.moveTo(-6,-2.6);pen.lineTo(0,0);pen.lineTo(-6,2.6);pen.stroke();pen.restore();
        }
      }
      pen.restore();needsTrace=false;
    }
    function redraw() {
      if(!system || !width || !height) return;
      if(needsTrace) paintPaths();
      ctx.clearRect(0,0,width,height);
      ctx.drawImage(trace,0,0,width,height);
      for(let i=0;i<3;i++){
        const s=system.stars[i];
        const x=width/2+s.x*zoom, y=height/2-s.y*zoom*tilt;
        const r=[16.5,19.2,12][i]*screenScale;
        if(i===0 && antenna) antenna.aim(x,y,r,elapsed);
        const size=r*256/61;
        ctx.drawImage(sprites[i],x-size/2,y-size/2,size,size);
        markers[i].style.transform='translate('+(x-20)+'px,'+(y-20)+'px)';
        if(i===selected){
          ctx.strokeStyle=era==='chaotic'?'#ffe1a4':'#afcdff';
          ctx.lineWidth=.85;ctx.beginPath();ctx.arc(x,y,r+5,0,pi2);ctx.stroke();
          tip.style.left=Math.max(0,Math.min(x+26+184>width?x-210:x+26,width-184))+'px';
          tip.style.top=Math.min(height-96,Math.max(0,y-43))+'px';
          tip.textContent='Star '+ 'ABC'[i]+'    M = 1.00\n'+
            'x   '+s.x.toFixed(3)+'\ny   '+s.y.toFixed(3)+'\n'+
            'v   '+Math.hypot(s.vx,s.vy).toFixed(3);
        }
      }
    }

    // Never advance in a hidden tab or below the fold. Pause also freezes the readout.
    function tick(now) {
      anim=0;
      if(last!==null) {
        const seconds=Math.min(.1,(now-last)/1000);
        elapsed+=seconds;
        remainder+=timeScale*seconds;
      }
      last=now;
      while(remainder>=dt){advance();remainder-=dt}
      // If an unbound orbit escapes, start another close encounter.
      if(system.stars.some(s=>Math.hypot(s.x,s.y)>5)) return reset(era);
      redraw();
      anim=requestAnimationFrame(tick);
    }
    function schedule() {
      if(controller.signal.aborted || !visible || document.hidden || paused || selected>=0){
        if(anim) cancelAnimationFrame(anim);
        anim=0;last=null;
      }else if(!anim) anim=requestAnimationFrame(tick);
      play.toggleAttribute('data-paused',paused);
      play.setAttribute('aria-label',paused?'Play motion':'Pause motion');
      play.title=paused?'继续运行':'暂停';
    }
    function inspect(index,how=''){
      selected=index; inspectBy=how;
      tip.hidden=index<0;
      schedule();redraw();
    }
    markers.forEach((b,i)=>{
      listen(b, 'pointermove',e=>{
        if(e.pointerType==='mouse' && inspectBy!=='pin' && selected!==i) inspect(i,'hover');
      });
      listen(b, 'pointerleave',()=>{
        if(inspectBy==='hover' && selected===i) inspect(-1);
      });
      listen(b, 'focus',()=>{ if(b.matches(':focus-visible'))inspect(i,'keyboard') });
      listen(b, 'blur',()=>{if(selected===i) inspect(-1)});
      listen(b, 'click',()=>{
        if (selected===i && inspectBy==='pin') inspect(-1);
        else inspect(i,'pin');
      });
    });
    listen(document, 'pointerdown',e=>{if(selected>=0&&!e.target.closest('.star-point'))inspect(-1)});
    listen(document, 'keydown',e=>{if(e.key==='Escape' && selected>=0)inspect(-1)});
    listen(document, 'visibilitychange',schedule);
    listen(play, 'click',()=>{
      paused=!paused;
      sky?.toggleAttribute('data-paused', paused);
      schedule();
    });
    listen(one('.orbit-reset'), 'click',()=>reset(era));
    for(const b of eraButtons)listen(b, 'click',()=>{if(era!==b.dataset.era)reset(b.dataset.era)});
    const motionChange=()=>{paused=shouldPause(); schedule()};
    listen(reduce, 'change',motionChange);
    function applyTheme(){
      if(antenna) antenna.resize();
      const warm=era==='chaotic';
      meta.content=night()?(warm?'#1e1118':'#09111f'):(warm?'#fbf7f2':'#f3f7fb');
      if(theme){
        theme.setAttribute('aria-pressed',String(night()));
        theme.title=night()?'浅色模式':'深空模式';
      }
      needsTrace=true;
    }
    if(logo) listen(logo, 'click',()=>reset(era==='stable'?'chaotic':'stable'));
    if(managed) listen(window, 'skychange',()=>{
      if (root.dataset.era !== era) reset(root.dataset.era);
      else applyTheme();
      redraw();
    });
    if(theme) listen(theme, 'click',()=>{
      root.dataset.sky=night()?'day':'night';
      try{localStorage.setItem('guolz-sky',root.dataset.sky)}catch(_){}
      applyTheme(); redraw();
    });

    resize(); reset(era);
    const sizing=new ResizeObserver(resize);
    const visibility=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(!visible)inspect(-1);
      schedule();
    });
    sizing.observe(plot);
    if(antenna) sizing.observe(antenna.horizon);
    visibility.observe(plot);

    // The group router may swap out <main> without unloading this document.
    return function unmount() {
      controller.abort();
      clearTimeout(warmTimer);
      if (warmIdle != null) cancelIdleCallback(warmIdle);
      sizing.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(anim);
      // The team site's persistent theme belongs to the entire document.
      if (managed) return;
      delete root.dataset.era;
      if(hadMeta) meta.content=previousColor;
      else meta.remove();
    };
  }

  function setupProfile() {
    const coast=one('.coast');
    function sendSignal(){
      coast.classList.remove('sending');void coast.offsetWidth;coast.classList.add('sending');
    }
    for(const a of document.querySelectorAll('a[href^="mailto:"]')){
      a.addEventListener('click',sendSignal);
    }
    const email = one('.author__contact p');
    const mailLink = one('.sp-profile-icons a[href^="mailto:"]');
    if (navigator.clipboard && email && mailLink) {
      const copy = document.createElement('button');
      copy.className = 'orbit-button copy-address';
      copy.title = '复制邮箱';
      copy.setAttribute('aria-label','Copy email address ' + mailLink.getAttribute('href').slice(7));
      copy.setAttribute('aria-live','polite');
      const original = email.textContent;
      copy.textContent = original;
      let timer;
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(mailLink.getAttribute('href').slice(7));
          sendSignal();
          copy.textContent = 'Email copied ✓';
          clearTimeout(timer);
          timer = setTimeout(()=>{copy.textContent=original},1700);
        } catch (_) {mailLink.click()}
      };
      email.replaceChildren(copy);
    }
    // Let the browser handle anchor links, including back navigation and scroll margins.
    const nav=one('#site-nav');
    const menu=nav.querySelector('button');
    menu.setAttribute('aria-label','Navigation');
    function syncMenu(){menu.setAttribute('aria-expanded',String(menu.classList.contains('close')))}
    syncMenu();
    menu.addEventListener('click',syncMenu);
    function closeMenu(){
      nav.querySelector('.hidden-links').classList.add('hidden');
      menu.classList.remove('close');syncMenu();
    }
    document.addEventListener('click',e=>{if(!nav.contains(e.target))closeMenu()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
    nav.addEventListener('click',e=>{
      const link=e.target.closest('a');
      if(!link) return;
      closeMenu();
      if(link.hash && link.getAttribute('href').startsWith('#')) e.stopPropagation();
    },true);
    one('.masthead__brand').addEventListener('click',e=>e.stopImmediatePropagation(),true);
  }

  window.ThreeBody.mount = mount;
  if (!document.body.hasAttribute('data-orbit-managed')) {
    mount();
    if (one('#site-nav')) setupProfile();
  }
})();
