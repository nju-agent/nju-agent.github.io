// Minimalist Shared Header, Footer, Page Initializers & Lightweight ClientRouter
// for NJU-Agent, Nanjing University
(function () {
  var NAV_ITEMS = [
    { id: 'home', label: 'Home', href: 'index.html' },
    { id: 'profile', label: 'Lan-Zhe Guo', href: 'https://guolz1996.github.io/', external: true },
    { id: 'publications', label: 'Publications', href: 'publications.html' },
    { id: 'projects', label: 'Projects', href: 'projects.html' },
    { id: 'team', label: 'Team', href: 'team.html' },
    { id: 'gallery', label: 'Gallery', href: 'gallery.html' },
    { id: 'blog', label: 'Blog', href: 'blog.html' },
    { id: 'join', label: 'Join Us', href: 'join.html' }
  ];

  var ROUTES = {
    '': { page: 'home', file: 'index.html', data: 'data/publications.js?v=e0710461', globalKey: 'LAB_PUBLICATIONS' },
    'index.html': { page: 'home', file: 'index.html', data: 'data/publications.js?v=e0710461', globalKey: 'LAB_PUBLICATIONS' },
    'publications.html': { page: 'publications', file: 'publications.html', data: 'data/publications.js?v=e0710461', globalKey: 'LAB_PUBLICATIONS' },
    'publications': { page: 'publications', file: 'publications.html', data: 'data/publications.js?v=e0710461', globalKey: 'LAB_PUBLICATIONS' },
    'projects.html': { page: 'projects', file: 'projects.html', data: 'data/projects.js?v=5cab1f8d', globalKey: 'LAB_PROJECTS' },
    'projects': { page: 'projects', file: 'projects.html', data: 'data/projects.js?v=5cab1f8d', globalKey: 'LAB_PROJECTS' },
    'team.html': { page: 'team', file: 'team.html', data: 'data/team.js?v=5a8c860a', globalKey: 'LAB_TEAM' },
    'team': { page: 'team', file: 'team.html', data: 'data/team.js?v=5a8c860a', globalKey: 'LAB_TEAM' },
    'gallery.html': { page: 'gallery', file: 'gallery.html', data: 'data/gallery.js?v=3ec6cc35', globalKey: 'LAB_GALLERY' },
    'gallery': { page: 'gallery', file: 'gallery.html', data: 'data/gallery.js?v=3ec6cc35', globalKey: 'LAB_GALLERY' },
    'blog.html': { page: 'blog', file: 'blog.html', data: null, globalKey: null },
    'blog': { page: 'blog', file: 'blog.html', data: null, globalKey: null },
    'join.html': { page: 'join', file: 'join.html', data: null, globalKey: null },
    'join': { page: 'join', file: 'join.html', data: null, globalKey: null }
  };

  // Auto-detect local /group-site/ subfolder preview vs root-domain deployment (https://nju-agent.github.io/)
  var IS_GROUP_SUBFOLDER = /\/group-site(\/|$)/i.test(window.location.pathname);
  // Articles live one level below the main pages and use ordinary document links.
  var IS_POST = document.body.hasAttribute('data-blog-post');
  var PAGE_PREFIX = IS_POST ? '../' : '';
  var GROUP_ASSET_PREFIX = PAGE_PREFIX + (IS_GROUP_SUBFOLDER ? '../' : '');

  // Base directory pathname for same-site ClientRouter matching
  var BASE_DIR_PATH = window.location.pathname.replace(/[^/]*$/, '');
  var CAN_ROUTER = !IS_POST && (window.location.protocol === 'http:' || window.location.protocol === 'https:');

  window.resolveGroupAsset = function (p) {
    if (!p) return p;
    if (/^(https?:|mailto:|data:|#|\/|\.\.\/)/i.test(p)) return p;
    return GROUP_ASSET_PREFIX + p;
  };

  function resolveRoute(href) {
    try {
      var url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return null;
      if (!url.pathname.startsWith(BASE_DIR_PATH)) return null;
      var rel = url.pathname.slice(BASE_DIR_PATH.length);
      if (rel.indexOf('/') !== -1) return null;
      var cfg = ROUTES[rel];
      if (!cfg) return null;
      return {
        url: url,
        key: cfg.file,
        cfg: cfg
      };
    } catch (_) {
      return null;
    }
  }

  function releaseVideos(rootEl) {
    if (!rootEl) return;
    var videos = rootEl.querySelectorAll('video');
    videos.forEach(function (v) {
      try {
        v.pause();
        var sources = v.querySelectorAll('source');
        sources.forEach(function (s) { s.removeAttribute('src'); });
        v.removeAttribute('src');
        v.load();
      } catch (_) {}
    });
  }

  // ---------------------------------------------------------------------------
  // Shared Header & Footer (rendered once, preserved across ClientRouter swaps)
  // ---------------------------------------------------------------------------
  function renderHeader(activePage) {
    var header = document.getElementById('site-header');
    if (!header) return;

    var joinLink;
    var linksHtml = NAV_ITEMS.map(function (item) {
      var cls = item.id === activePage ? 'nav-link is-active' : 'nav-link';
      var aria = item.id === activePage ? ' aria-current="page"' : '';
      var href = item.external ? item.href : PAGE_PREFIX + item.href;
      var link = '<a class="' + cls + '" data-nav-id="' + item.id + '" href="' + href + '"' + aria + '>' + item.label + '</a>';
      if (item.id === 'join') {
        joinLink = link;
        return '';
      }
      return '<li>' + link + '</li>';
    }).join('');

    header.className = 'site-header';
    header.innerHTML =
      '<div class="container header-inner">' +
        '<a class="brand-link" href="' + PAGE_PREFIX + 'index.html" aria-label="NJU-Agent home">' +
          '<img class="brand-logo" src="' + window.resolveGroupAsset('images/nju-agent-logo.png') + '" alt="NJU-Agent" height="36">' +
          '<span class="brand-divider" aria-hidden="true"></span>' +
          '<span class="brand-sub-inline">Nanjing University</span>' +
        '</a>' +
        '<nav class="header-nav" aria-label="Primary">' +
          '<ul class="site-nav" id="primary-nav">' + linksHtml + '</ul>' +
          joinLink +
          '<button class="nav-toggle" id="nav-toggle" type="button" aria-label="Toggle navigation" aria-controls="primary-nav" aria-expanded="false">' +
            '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>' +
          '</button>' +
        '</nav>' +
      '</div>';

    var toggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('primary-nav');
    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    }
    toggle.addEventListener('click', function (e) {
      var open = !nav.classList.contains('is-open');
      setOpen(open);
      if (open && e.detail === 0) nav.querySelector('a').focus();
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !toggle.contains(e.target)) setOpen(false);
    });
    document.addEventListener('focusin', function (e) {
      if (nav.classList.contains('is-open') && !header.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (nav.classList.contains('is-open') && !toggle.offsetWidth) setOpen(false);
    });
  }

  function setActiveNav(activePage) {
    var links = document.querySelectorAll('#site-header .nav-link');
    links.forEach(function (a) {
      var isCurrent = a.getAttribute('data-nav-id') === activePage;
      a.classList.toggle('is-active', isCurrent);
      if (isCurrent) {
        a.setAttribute('aria-current', 'page');
      } else {
        a.removeAttribute('aria-current');
      }
    });
    var nav = document.getElementById('primary-nav');
    var toggle = document.getElementById('nav-toggle');
    if (nav && nav.classList.contains('is-open')) {
      nav.classList.remove('is-open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
  }

  function renderFooter() {
    var footer = document.getElementById('site-footer');
    if (!footer) return;

    footer.className = 'site-footer';
    footer.innerHTML =
      '<div class="container">' +
        '<div class="footer-grid">' +
          '<div class="footer-left">' +
            '<img class="footer-logo" src="' + window.resolveGroupAsset('images/nju-agent-logo.png') + '" alt="NJU-Agent" height="30">' +
            '<p class="footer-desc">Building Agent in Digital &amp; Physical World, including Robotics, Game, Science, Industry, Medicine, Finance, etc.</p>' +
          '</div>' +
          '<div class="footer-contact">' +
            '<p>School of Intelligence Science and Technology</p>' +
            '<p>Nanjing University Suzhou Campus (南雍楼-东523)</p>' +
            '<p><a href="mailto:guolz@nju.edu.cn">guolz@nju.edu.cn</a></p>' +
          '</div>' +
        '</div>' +
        '<div class="footer-bottom">' +
          '<span>&copy; 2026 NJU-Agent</span>' +
          '<span>Nanjing University · Suzhou, China</span>' +
        '</div>' +
      '</div>';
  }

  // ---------------------------------------------------------------------------
  // Shared Publication Card Renderer
  // ---------------------------------------------------------------------------
  var LINK_ORDER = {
    'paper': 0,
    'project page': 1,
    'code': 2,
    'hugging face': 3,
    'huggingface': 3
  };

  function sortPubLinks(links) {
    return (links || []).map(function (l, idx) {
      var label = (l.label || '').trim();
      if (label.toLowerCase() === 'huggingface') label = 'Hugging Face';
      var key = label.toLowerCase();
      var rank = Object.prototype.hasOwnProperty.call(LINK_ORDER, key) ? LINK_ORDER[key] : 4;
      return { label: label, href: l.href, rank: rank, idx: idx };
    }).sort(function (a, b) {
      return a.rank !== b.rank ? a.rank - b.rank : a.idx - b.idx;
    });
  }

  function getLinkIcon(label) {
    var key = (label || '').trim().toLowerCase();
    if (key === 'website' || key === 'project page' || key === 'tutorial') {
      return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
    }
    if (key === 'code' || key === 'github') {
      return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>';
    }
    if (key === 'paper') {
      return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
    }
    if (key === 'data' || key === 'dataset' || key === 'hugging face') {
      return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>';
    }
    if (key === 'leaderboard') {
      return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>';
    }
    return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
  }

  // Publication previews are lightweight, silent copies. Keep the originals in the shared catalog.
  function publicationThumbnail(pub) {
    var media = pub.media || {};
    var src = media.src;
    if (media.type === 'video' && src) {
      var preview = media.preview || window.resolveGroupAsset(src);
      var poster = media.previewPoster || window.resolveGroupAsset(media.poster);
      return '<button class="pub-thumb pub-preview" type="button">' +
        '<video muted loop playsinline preload="none" aria-hidden="true"' +
        (poster ? ' poster="' + poster + '"' : '') + ' src="' + preview + '"></video>' +
        '<span aria-hidden="true"></span></button>';
    }
    if (src) {
      return '<img class="pub-thumb" src="' + window.resolveGroupAsset(src) + '" loading="lazy" decoding="async" alt="">';
    }
    var label = pub.title.split(':')[0];
    if (label.length > 24) label = pub.year;
    return '<span class="pub-thumb pub-monogram" aria-hidden="true">' + label + '</span>';
  }

  window.renderLabPubCard = function (pub) {
    var sortedLinks = sortPubLinks(pub.links);
    var primaryHref = (sortedLinks[0] && sortedLinks[0].href) ? window.resolveGroupAsset(sortedLinks[0].href) : '#';
    var venueLabel = (pub.badges && pub.badges[0]) ? pub.badges[0] : String(pub.year);

    var awardBadges = (pub.badges || []).slice(1).filter(function (b) {
      var low = b.trim().toLowerCase();
      return low.indexOf('ccf-') === -1 && low.indexOf('caai-') === -1 && low !== 'oral';
    });

    var starSvg = '<svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>';

    var awardsHtml = awardBadges.length
      ? '<div class="pub-awards">' + awardBadges.map(function (a) {
          return '<span class="award-pill">' + starSvg + a + '</span>';
        }).join('') + '</div>'
      : '';

    var notesHtml = (pub.notesHtml || []).map(function (n) {
      if (n.indexOf('百篇优秀') !== -1 && awardBadges.some(function (b) { return b.indexOf('百篇') !== -1; })) {
        return '';
      }
      var clean = n.replace(/<\/?b>/gi, '').replace(/<\/?span[^>]*>/gi, '');
      return '<p class="pub-note">' + clean + '</p>';
    }).join('');

    var linksHtml = sortedLinks.map(function (l) {
      return '<a class="pub-resource" href="' + window.resolveGroupAsset(l.href) + '" target="_blank" rel="noopener">' +
        getLinkIcon(l.label) + l.label + '</a>';
    }).join('');

    return (
      '<li class="pub-card">' +
        publicationThumbnail(pub) +
        '<a class="pub-title-link" href="' + primaryHref + '" target="_blank" rel="noopener">' + pub.title + '</a>' +
        '<div class="pub-info">' +
          '<p class="pub-authors">' + (pub.authorsHtml || '') + '</p>' +
          '<p class="pub-venue">' + venueLabel.replace(/^arxiv/i, 'arXiv') + '</p>' +
          awardsHtml +
          notesHtml +
          '<div class="pub-links">' + linksHtml + '</div>' +
        '</div>' +
      '</li>'
    );
  };

  // ---------------------------------------------------------------------------
  // Page-Specific Initializers (each returns an optional cleanup function)
  // ---------------------------------------------------------------------------
  function initPublicationVideos(root) {
    var videos = root.querySelectorAll('.pub-preview video');
    if (!videos.length) return null;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var observer = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (!entry.isIntersecting) v.pause();
        else if (v.dataset.paused !== 'true' && !reduced.matches) play(v);
      });
    }) : null;

    function play(video) {
      video.muted = true;
      // A browser can block autoplay. The preview stays a working play button.
      video.play().catch(function () {});
    }
    videos.forEach(function (v) {
      var button = v.parentElement;
      var name = button.closest('.pub-card').querySelector('.pub-title-link').textContent.split(':')[0];
      function update() {
        button.classList.toggle('is-playing', !v.paused);
        button.setAttribute('aria-label', (v.paused ? 'Play ' : 'Pause ') + name + ' demo');
      }
      v.addEventListener('play', update);
      v.addEventListener('pause', update);
      button.addEventListener('click', function () {
        v.dataset.paused = String(!v.paused);
        if (v.paused) play(v);
        else v.pause();
      });
      update();
      if (observer) observer.observe(v);
      else if (!reduced.matches) play(v);
    });
    return function () { if (observer) observer.disconnect(); };
  }

  function initNewsScroll() {
    var list = document.getElementById('news-list');
    var track = document.querySelector('.news-track');
    if (!list || !track) return null;
    var thumb = track.firstElementChild;
    var range, travel, grabOffset;
    function moveThumb() {
      if (!range) return;
      var y = Math.max(0, Math.min(1, list.scrollTop / range)) * travel;
      thumb.style.transform = 'translateY(' + y + 'px)';
    }
    function measure() {
      range = list.scrollHeight - list.clientHeight;
      track.hidden = range <= 0;
      if (track.hidden) return;
      var height = Math.max(36, track.clientHeight * list.clientHeight / list.scrollHeight);
      thumb.style.height = height + 'px';
      travel = track.clientHeight - height;
      moveThumb();
    }
    function drag(e) {
      if (!track.hasPointerCapture(e.pointerId) || travel <= 0) return;
      list.scrollTop = (e.clientY - track.getBoundingClientRect().top - grabOffset) * range / travel;
    }
    track.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      var rect = thumb.getBoundingClientRect();
      grabOffset = e.clientY >= rect.top && e.clientY <= rect.bottom ? e.clientY - rect.top : rect.height / 2;
      track.setPointerCapture(e.pointerId);
      drag(e);
      e.preventDefault();
    });
    track.addEventListener('pointermove', drag);
    list.addEventListener('keydown', function (e) {
      if (e.target !== list || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        list.scrollTop = e.key === 'Home' ? 0 : range;
      }
    });
    list.addEventListener('scroll', moveThumb, { passive: true });
    list.classList.add('has-track');
    measure();
    window.addEventListener('resize', measure);
    return function () { window.removeEventListener('resize', measure); };
  }

  // The featured projects use static illustrations at every screen size.
  var HERO_SLIDES = [
    {
      world: 'digital', name: 'ChinaTravel', venue: 'ICLR 2026',
      cover: 'chinatravel',
      question: 'Can an agent plan a trip that fits a traveler’s schedule and budget?',
      href: 'https://www.lamda.nju.edu.cn/shaojj/ChinaTravel/index.html'
    },
    {
      world: 'digital', name: 'VT-Bench', venue: 'ICML 2026',
      cover: 'table',
      question: 'Can models reason across images and tables to answer a single question?',
      href: 'https://github.com/LAMDA-NeSy/VT-Bench'
    },
    {
      world: 'digital', name: 'FormalML', venue: 'ICLR 2026',
      cover: 'formal',
      question: 'Can a model fill in the missing steps of a machine learning proof in Lean 4?',
      href: 'https://github.com/njuyxw/FormalML'
    },
    {
      world: 'digital', name: 'Pianist Transformer', venue: 'ICML 2026',
      cover: 'piano',
      question: 'How can a model turn notes on a page into an expressive piano performance?',
      href: 'https://yhj137.github.io/pianist-transformer-demo/'
    },
    {
      world: 'digital', name: 'SymboLLM-FE', venue: 'EMNLP 2026',
      cover: 'symbol-fe',
      question: 'Can a language model discover useful features by combining columns in a table?',
      href: 'https://lamda-nesy.github.io/SymboLLM-FE/index.html'
    },
    {
      world: 'embodied', name: 'HarnessVLN', venue: 'arXiv 2026 · AGIBot',
      cover: 'harnessvln',
      question: 'Can a robot guide someone to a vending machine in an unfamiliar building?',
      href: 'https://agibot-harnessvln.netlify.app/'
    },
    {
      world: 'embodied', name: 'LookStep', venue: 'EMNLP 2026 · TermiTech',
      cover: 'lookstep',
      question: 'How can a robot use remembered events and verbal directions to find its way?',
      href: 'https://kunyang-yu.github.io/LookStep/'
    },
    {
      world: 'embodied', name: 'STEGNav', venue: 'arXiv 2026',
      cover: 'stegnav',
      question: 'Can a robot use memories of past events to find an object that has moved?',
      href: 'https://arxiv.org/pdf/2608.28279'
    },
    {
      world: 'embodied', name: 'DualWorldBench', venue: 'NeurIPS 2026',
      cover: 'dual',
      question: 'Will a delivery plan that works on a map still work on the street?',
      href: 'https://dualworld.netlify.app/'
    },
    {
      world: 'embodied', name: 'CoCoBench', venue: 'arXiv 2026',
      cover: 'cocobench',
      question: 'How can robots coordinate their actions to complete a task together?',
      href: 'https://arxiv.org/pdf/2608.28266'
    }
  ];

  function initHomePage() {
    var cleanups = [];
    var deck = document.getElementById('hero-deck');
    if (deck) {
      var slides = document.getElementById('deck-slides');
      var tabs = deck.querySelectorAll('[data-world]');
      var world = 'digital';
      var current = {digital: 0, embodied: 0};

      function showProject(offset) {
        var choices = HERO_SLIDES.filter(function (s) { return s.world === world; });
        current[world] = (current[world] + offset + choices.length) % choices.length;
        var project = choices[current[world]];
        tabs.forEach(function (tab) {
          tab.setAttribute('aria-pressed', String(tab.dataset.world === world));
        });
        deck.querySelector('.deck-count').textContent = (current[world] + 1) + ' / ' + choices.length;
        var src = 'covers/' + project.cover + '.svg';
        var open = '<a target="_blank" rel="noopener" href="' + project.href + '">';
        var media = open + '<img alt="' + project.name + '" src="' + src + '" fetchpriority="high"></a>';
        slides.innerHTML = '<div class="scene">' + media + '</div>' +
          '<div class="scene-caption"><h2>' + open + project.name +
            ' <span aria-hidden="true">↗</span></a></h2><span>' + project.venue + '</span></div>' +
          '<p>' + project.question + '</p>';
      }

      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          if (world === tab.dataset.world) return;
          world = tab.dataset.world;
          showProject(0);
        });
      });
      document.getElementById('deck-prev').addEventListener('click', function () { showProject(-1); });
      document.getElementById('deck-next').addEventListener('click', function () { showProject(1); });
      var start;
      slides.addEventListener('touchstart', function (e) {
        start = e.touches[0];
      }, {passive:true});
      slides.addEventListener('touchend', function (e) {
        if (!start) return;
        var dx = e.changedTouches[0].clientX - start.clientX;
        var dy = e.changedTouches[0].clientY - start.clientY;
        if (Math.abs(dx) > Math.max(48, Math.abs(dy))) showProject(dx > 0 ? -1 : 1);
        start = null;
      }, {passive:true});
      showProject(0);
    }

    var stopNews = initNewsScroll();
    if (stopNews) cleanups.push(stopNews);

    document.querySelectorAll('img[data-photo]').forEach(function (img) {
      img.src = window.resolveGroupAsset(img.dataset.photo);
    });

    var pubsEl = document.getElementById('home-selected-pubs');
    var pubs = (window.LAB_PUBLICATIONS || []).filter(function (p) { return p.selected; }).slice(0, 12);
    if (pubsEl && pubs.length) {
      var years = Array.from(new Set(pubs.map(function (p) { return p.year; }))).sort(function (a, b) { return b - a; });
      pubsEl.innerHTML = years.map(function (yr) {
        var items = pubs.filter(function (p) { return p.year === yr; });
        return (
          '<div>' +
            '<div class="pub-year-header"><h2>' + yr + '</h2><div class="pub-year-rule"></div></div>' +
            '<ul class="pub-list">' + items.map(window.renderLabPubCard).join('') + '</ul>' +
          '</div>'
        );
      }).join('');
      var stopVideos = initPublicationVideos(pubsEl);
      if (stopVideos) cleanups.push(stopVideos);
    }

    return function () {
      cleanups.forEach(function (fn) { fn(); });
    };
  }

  function initPublicationsPage() {
    var list = window.LAB_PUBLICATIONS || [];
    var container = document.getElementById('pub-sections');
    if (!container) return null;
    var years = Array.from(new Set(list.map(function (p) { return p.year; }))).sort(function (a, b) { return b - a; });

    container.innerHTML = years.map(function (yr) {
      var items = list.filter(function (p) { return p.year === yr; });
      return (
        '<section>' +
          '<div class="pub-year-header">' +
            '<h2>' + yr + '</h2>' +
            '<div class="pub-year-rule"></div>' +
          '</div>' +
          '<ul class="pub-list">' + items.map(window.renderLabPubCard).join('') + '</ul>' +
        '</section>'
      );
    }).join('');
    return initPublicationVideos(container);
  }

  function initProjectsPage() {
    var stack = document.getElementById('projects-stack');
    var projects = window.LAB_PROJECTS || [];
    if (!stack) return null;

    stack.innerHTML = projects.map(function (p, idx) {
      var mediaSrc = window.resolveGroupAsset(p.media.src);
      var mediaHtml;
      if (p.media.type === 'video') {
        var posterAttr = p.media.poster ? ' poster="' + window.resolveGroupAsset(p.media.poster) + '"' : '';
        mediaHtml = '<div class="project-thumb"><video autoplay muted loop playsinline preload="auto"' + posterAttr + ' src="' + mediaSrc + '" aria-label="' + p.title + '"></video></div>';
      } else {
        var lazyAttr = idx < 4 ? '' : ' loading="lazy"';
        mediaHtml = '<div class="project-thumb"><img src="' + mediaSrc + '" alt="' + p.title + '"' + lazyAttr + ' decoding="async"></div>';
      }

      var linksHtml = (p.links || []).map(function (l, idx) {
        var cls = idx === 0 ? 'project-btn project-btn--primary' : 'project-btn';
        return '<a class="' + cls + '" href="' + window.resolveGroupAsset(l.href) + '" target="_blank" rel="noopener">' + getLinkIcon(l.label) + '<span>' + l.label + '</span><span class="project-btn-arrow" aria-hidden="true">&#8599;</span></a>';
      }).join('');

      return (
        '<article class="project-row">' +
          mediaHtml +
          '<div class="project-info">' +
            '<h2>' + p.title + '</h2>' +
            '<p class="project-desc">' + p.description + '</p>' +
            '<div class="project-links">' + linksHtml + '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    var videos = Array.from(stack.querySelectorAll('video'));
    var observer = null;
    if (videos.length && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var v = entry.target;
          if (entry.isIntersecting) {
            v.muted = true;
            var p = v.play();
            if (p && typeof p.catch === 'function') p.catch(function () {});
          } else if (!v.paused) {
            v.pause();
          }
        });
      }, { rootMargin: '200px 0px', threshold: 0.05 });
      videos.forEach(function (v) {
        v.addEventListener('canplay', function () {
          if (v.paused) {
            v.muted = true;
            var p = v.play();
            if (p && typeof p.catch === 'function') p.catch(function () {});
          }
        }, { once: true });
        observer.observe(v);
      });
    } else {
      videos.forEach(function (v) {
        v.muted = true;
        var p = v.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      });
    }

    return function () {
      if (observer) observer.disconnect();
      releaseVideos(stack);
    };
  }

  function initTeamPage() {
    var T = window.LAB_TEAM;
    var piBox = document.getElementById('pi-box');
    if (!T || !piBox) return null;

    var pi = T.pi;
    var personalHome = IS_GROUP_SUBFOLDER && (location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname))
      ? '../index.html' : 'https://guolz1996.github.io/';
    piBox.innerHTML =
      '<div class="team-grid team-grid--pi">' +
        '<div class="member-tile">' +
          '<div class="member-avatar-wrap"><img class="member-avatar" src="' + window.resolveGroupAsset(pi.photo) + '" alt="' + pi.name + '" decoding="async"></div>' +
          '<h3 class="member-name"><a href="' + personalHome + '" target="_blank" rel="noopener">' + pi.name + ' (' + pi.nameZh + ')</a></h3>' +
          '<p class="member-sub">Associate Professor · LAMDA Group, Nanjing University (Suzhou Campus)</p>' +
          '<p class="member-sub">guolz@nju.edu.cn · 南雍楼-东523</p>' +
          '<div class="pi-links">' +
            '<a href="' + personalHome + '" target="_blank" rel="noopener">Homepage</a>' +
            '<a href="https://scholar.google.com/citations?user=dpunvqgAAAAJ&hl=zh-CN&oi=ao" target="_blank" rel="noopener">Google Scholar</a>' +
            '<a href="https://github.com/LAMDA-NeSy" target="_blank" rel="noopener">GitHub</a>' +
            '<a href="https://xhslink.com/m/QDru3iTiqD" target="_blank" rel="noopener">Redbook</a>' +
          '</div>' +
        '</div>' +
      '</div>';

    function renderMember(m) {
      var nameHtml = m.url
        ? '<a href="' + m.url + '" target="_blank" rel="noopener">' + m.name + '</a>'
        : m.name;
      var detailParts = [];
      if (m.cohort) detailParts.push(m.cohort);
      if (m.note) detailParts.push(m.note);
      if (m.tags && m.tags.length) detailParts.push(m.tags.join(', '));

      return (
        '<div class="member-tile">' +
          '<div class="member-avatar-wrap"><img class="member-avatar" src="' + window.resolveGroupAsset(m.img) + '" alt="' + m.name + '" decoding="async"></div>' +
          '<h3 class="member-name">' + nameHtml + '</h3>' +
          '<p class="member-sub">' + detailParts.join(' · ') + '</p>' +
        '</div>'
      );
    }

    var phdEl = document.getElementById('phd-grid');
    var masterEl = document.getElementById('master-grid');
    var alumniEl = document.getElementById('alumni-tbody');
    if (phdEl) phdEl.innerHTML = (T.phd || []).map(renderMember).join('');
    if (masterEl) masterEl.innerHTML = (T.master || []).map(renderMember).join('');
    if (alumniEl) {
      alumniEl.innerHTML = (T.alumni || []).map(function (a) {
        return (
          '<tr>' +
            '<td><strong>' + a.name + '</strong></td>' +
            '<td>' + a.degree + '</td>' +
            '<td>' + a.period + '</td>' +
            '<td>' + a.destination + '</td>' +
          '</tr>'
        );
      }).join('');
    }
    return null;
  }

  function initGalleryPage() {
    var ITEMS = window.LAB_GALLERY || [];
    var confGrid = document.getElementById('conf-grid');
    var teamGrid = document.getElementById('team-grid');
    var sectionsEl = document.querySelector('.gallery-sections');
    if (!confGrid || !teamGrid || !sectionsEl) return null;

    function renderCard(item, cardIdx) {
      var multi = item.images.length > 1;
      // Load top 6 cover photos eagerly so above-the-fold fills immediately; lazy-load cards below;
      // defer hidden carousel slides (idx > 0) until hovered/clicked/lightboxed
      var slidesHtml = item.images.map(function (img, idx) {
        var resolved = window.resolveGroupAsset(img.src);
        var alt = img.alt.replace(/"/g, '&quot;');
        var imgTag;
        if (idx === 0) {
          var lazyAttr = cardIdx < 6 ? '' : ' loading="lazy"';
          imgTag = '<img src="' + resolved + '" alt="' + alt + '"' + lazyAttr + ' decoding="async">';
        } else {
          imgTag = '<img data-src="' + resolved + '" alt="' + alt + '" decoding="async">';
        }
        return '<div class="gallery-slide" data-open-id="' + item.id + '" data-open-idx="' + idx + '">' + imgTag + '</div>';
      }).join('');

      var dotsHtml = multi
        ? '<div class="gallery-dots">' + item.images.map(function (_, idx) {
            return '<button class="gallery-dot' + (idx === 0 ? ' is-active' : '') + '" type="button" data-dot="' + idx + '" aria-label="Photo ' + (idx + 1) + '"></button>';
          }).join('') + '</div>'
        : '';

      var counterHtml = multi ? '<div class="gallery-counter">1 / ' + item.images.length + '</div>' : '';

      return (
        '<article class="gallery-card" id="' + item.id + '">' +
          '<div class="gallery-carousel" data-carousel data-count="' + item.images.length + '" data-index="0">' +
            '<button class="gallery-nav prev" type="button" data-dir="-1" aria-label="Previous"' + (multi ? '' : ' hidden') + '>&lsaquo;</button>' +
            '<div class="gallery-track">' + slidesHtml + '</div>' +
            '<button class="gallery-nav next" type="button" data-dir="1" aria-label="Next"' + (multi ? '' : ' hidden') + '>&rsaquo;</button>' +
            counterHtml +
            dotsHtml +
          '</div>' +
          '<div class="gallery-caption">' +
            '<h3>' + item.title + '</h3>' +
            '<p>' + item.meta + '</p>' +
          '</div>' +
        '</article>'
      );
    }

    var confItems = ITEMS.filter(function (i) { return i.category === 'conference'; });
    var teamItems = ITEMS.filter(function (i) { return i.category === 'team'; });
    confGrid.innerHTML = confItems.map(function (item, idx) { return renderCard(item, idx); }).join('');
    teamGrid.innerHTML = teamItems.map(function (item, idx) { return renderCard(item, confItems.length + idx); }).join('');

    // Pre-hydrate next slide when user hovers a multi-photo carousel
    sectionsEl.addEventListener('mouseover', function (e) {
      var car = e.target && e.target.closest ? e.target.closest('[data-carousel]') : null;
      if (!car || car.getAttribute('data-prehydrated')) return;
      var count = parseInt(car.getAttribute('data-count'), 10);
      if (count > 1) {
        car.setAttribute('data-prehydrated', '1');
        hydrateSlide(car.querySelectorAll('.gallery-slide'), 1);
      }
    }, { passive: true });

    function hydrateSlide(slides, index) {
      if (!slides[index]) return;
      var img = slides[index].querySelector('img[data-src]');
      if (img) {
        img.src = img.getAttribute('data-src');
        img.removeAttribute('data-src');
      }
    }

    function moveCarousel(car, nextIdx) {
      var count = parseInt(car.getAttribute('data-count'), 10);
      if (count <= 1) return;
      var idx = (nextIdx + count) % count;
      var slides = car.querySelectorAll('.gallery-slide');
      hydrateSlide(slides, idx);
      hydrateSlide(slides, (idx + 1) % count);
      car.setAttribute('data-index', String(idx));
      car.querySelector('.gallery-track').style.transform = 'translateX(-' + (idx * 100) + '%)';
      var counter = car.querySelector('.gallery-counter');
      if (counter) counter.textContent = (idx + 1) + ' / ' + count;
      car.querySelectorAll('.gallery-dot').forEach(function (d, i) { d.classList.toggle('is-active', i === idx); });
    }

    var lb = document.getElementById('gallery-lightbox');
    var lbImg = document.getElementById('lb-img');
    var lbTitle = document.getElementById('lb-title');
    var lbMeta = document.getElementById('lb-meta');
    var lbCounter = document.getElementById('lb-counter');
    var lbPrev = document.getElementById('lb-prev');
    var lbNext = document.getElementById('lb-next');
    var activeEvent = null;
    var activeIdx = 0;

    function updateLightbox() {
      if (!activeEvent || !lbImg) return;
      var imgs = activeEvent.images;
      activeIdx = (activeIdx + imgs.length) % imgs.length;
      lbImg.src = window.resolveGroupAsset(imgs[activeIdx].src);
      lbImg.alt = imgs[activeIdx].alt;
      lbTitle.textContent = activeEvent.title;
      lbMeta.textContent = activeEvent.meta;
      lbCounter.textContent = (activeIdx + 1) + ' / ' + imgs.length;
      lbPrev.hidden = imgs.length <= 1;
      lbNext.hidden = imgs.length <= 1;
    }

    function closeLightbox() {
      if (lb) lb.hidden = true;
      activeEvent = null;
    }

    sectionsEl.addEventListener('click', function (e) {
      var navBtn = e.target.closest('[data-dir]');
      if (navBtn) {
        e.stopPropagation();
        var car = navBtn.closest('[data-carousel]');
        moveCarousel(car, parseInt(car.getAttribute('data-index'), 10) + parseInt(navBtn.getAttribute('data-dir'), 10));
        return;
      }
      var dotBtn = e.target.closest('[data-dot]');
      if (dotBtn) {
        e.stopPropagation();
        moveCarousel(dotBtn.closest('[data-carousel]'), parseInt(dotBtn.getAttribute('data-dot'), 10));
        return;
      }
      var slide = e.target.closest('[data-open-id]');
      if (slide) {
        activeEvent = ITEMS.find(function (i) { return i.id === slide.getAttribute('data-open-id'); });
        if (activeEvent) {
          activeIdx = parseInt(slide.getAttribute('data-open-idx'), 10);
          updateLightbox();
          if (lb) lb.hidden = false;
        }
      }
    });

    if (lb) {
      var closeBtn = document.getElementById('lb-close');
      if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
      if (lbPrev) lbPrev.addEventListener('click', function () { activeIdx--; updateLightbox(); });
      if (lbNext) lbNext.addEventListener('click', function () { activeIdx++; updateLightbox(); });
      lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
    }

    var onKeydown = function (e) {
      if (!lb || lb.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') { activeIdx--; updateLightbox(); }
      if (e.key === 'ArrowRight') { activeIdx++; updateLightbox(); }
    };
    document.addEventListener('keydown', onKeydown);

    return function () {
      document.removeEventListener('keydown', onKeydown);
    };
  }

  var PAGE_INITS = {
    home: initHomePage,
    publications: initPublicationsPage,
    projects: initProjectsPage,
    team: initTeamPage,
    gallery: initGalleryPage,
    join: function () { return null; }
  };

  // ---------------------------------------------------------------------------
  // Lightweight ClientRouter (Prefetch + Memory Data Cache + View Transitions)
  // ---------------------------------------------------------------------------
  var PAGE_CACHE = Object.create(null);     // key ('team.html') -> Promise<{ title, lang, page, mainHtml }>
  var PAGE_RESOLVED = Object.create(null);  // key -> true once settled
  var SCRIPT_PROMISES = Object.create(null); // scriptPath -> Promise<void>
  var currentCleanup = null;
  var navSeq = 0;
  var progressBar = null;
  var progressTimer = null;

  function ensureProgressBar() {
    if (!progressBar) {
      progressBar = document.createElement('div');
      progressBar.className = 'site-nav-progress';
      progressBar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(progressBar);
    }
    return progressBar;
  }

  function showProgressDelayed() {
    clearTimeout(progressTimer);
    progressTimer = setTimeout(function () {
      var bar = ensureProgressBar();
      bar.classList.remove('is-done');
      bar.classList.add('is-loading');
    }, 80);
  }

  function finishProgress() {
    clearTimeout(progressTimer);
    if (!progressBar) return;
    if (progressBar.classList.contains('is-loading')) {
      progressBar.classList.remove('is-loading');
      progressBar.classList.add('is-done');
      setTimeout(function () {
        if (progressBar) progressBar.classList.remove('is-done');
      }, 220);
    }
  }

  function ensureDataScript(cfg) {
    if (!cfg || !cfg.data) return Promise.resolve();
    if (cfg.globalKey && window[cfg.globalKey]) return Promise.resolve();
    if (SCRIPT_PROMISES[cfg.data]) return SCRIPT_PROMISES[cfg.data];

    SCRIPT_PROMISES[cfg.data] = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = cfg.data;
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function (err) {
        delete SCRIPT_PROMISES[cfg.data];
        reject(err);
      };
      document.head.appendChild(s);
    });
    return SCRIPT_PROMISES[cfg.data];
  }

  function fetchPageData(route) {
    var key = route.key;
    if (PAGE_CACHE[key]) return PAGE_CACHE[key];

    var fetchUrl = new URL(key, window.location.origin + BASE_DIR_PATH).href;
    PAGE_CACHE[key] = fetch(fetchUrl, { credentials: 'same-origin' })
      .then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.text();
      })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var mainEl = doc.querySelector('main');
        if (!mainEl) throw new Error('Missing <main> in ' + key);
        var data = {
          title: doc.title || document.title,
          lang: doc.documentElement.getAttribute('lang') || 'en',
          page: (doc.body && doc.body.getAttribute('data-page')) || route.cfg.page,
          mainHtml: mainEl.outerHTML
        };
        PAGE_RESOLVED[key] = true;
        return data;
      })
      .catch(function (err) {
        delete PAGE_CACHE[key];
        throw err;
      });

    return PAGE_CACHE[key];
  }

  function prefetchRoute(href) {
    if (!CAN_ROUTER) return;
    var route = resolveRoute(href);
    if (!route) return;
    fetchPageData(route).catch(function () {});
    ensureDataScript(route.cfg).catch(function () {});
  }

  function runCurrentCleanup() {
    if (typeof currentCleanup === 'function') {
      try { currentCleanup(); } catch (_) {}
      currentCleanup = null;
    }
  }

  function initActivePage(pageId) {
    var fn = PAGE_INITS[pageId];
    if (typeof fn === 'function') {
      currentCleanup = fn() || null;
    }
  }

  function navigateTo(targetHref, options) {
    options = options || {};
    var route = resolveRoute(targetHref);
    if (!route || !CAN_ROUTER) {
      window.location.href = targetHref;
      return;
    }

    var currentPage = document.body.getAttribute('data-page') || 'home';
    var isSamePage = route.cfg.page === currentPage;
    var hash = route.url.hash;

    if (isSamePage) {
      if (hash) {
        var anchor = document.getElementById(hash.slice(1));
        if (anchor) anchor.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      if (options.push !== false && route.url.href !== window.location.href) {
        history.pushState({ page: currentPage }, '', route.url.href);
      }
      setActiveNav(currentPage);
      return;
    }

    var token = ++navSeq;
    // Immediately stop active page timers/videos so navigation has full bandwidth
    runCurrentCleanup();
    var oldMain = document.querySelector('main');
    releaseVideos(oldMain);

    var isReadyInMemory = PAGE_RESOLVED[route.key] && (!route.cfg.data || (route.cfg.globalKey && window[route.cfg.globalKey]));
    if (!isReadyInMemory) {
      showProgressDelayed();
    }

    Promise.all([fetchPageData(route), ensureDataScript(route.cfg)])
      .then(function (results) {
        if (token !== navSeq) return;
        finishProgress();
        var pageData = results[0];

        var applySwap = function () {
          var curMain = document.querySelector('main');
          if (!curMain) {
            window.location.href = route.url.href;
            return;
          }
          var tpl = document.createElement('template');
          tpl.innerHTML = pageData.mainHtml;
          var nextMain = tpl.content.firstElementChild;
          curMain.replaceWith(nextMain);

          document.title = pageData.title;
          document.documentElement.setAttribute('lang', pageData.lang);
          document.body.setAttribute('data-page', pageData.page);
          setActiveNav(pageData.page);

          if (options.push !== false) {
            history.pushState({ page: pageData.page }, '', route.url.href);
          }

          initActivePage(pageData.page);

          if (hash) {
            var target = document.getElementById(hash.slice(1));
            if (target) {
              target.scrollIntoView({ behavior: 'auto' });
            } else {
              window.scrollTo(0, 0);
            }
          } else {
            window.scrollTo(0, 0);
          }
        };

        var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (typeof document.startViewTransition === 'function' && !prefersReduced) {
          document.startViewTransition(applySwap);
        } else {
          applySwap();
        }
      })
      .catch(function () {
        if (token !== navSeq) return;
        finishProgress();
        window.location.href = route.url.href;
      });
  }

  function scheduleIdlePrefetch() {
    if (!CAN_ROUTER) return;
    if (navigator.connection && navigator.connection.saveData) return;

    var runPrefetch = function () {
      var currentPage = document.body.getAttribute('data-page') || 'home';
      NAV_ITEMS.forEach(function (item) {
        if (!item.external && item.id !== currentPage) {
          prefetchRoute(item.href);
        }
      });
    };

    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(runPrefetch, { timeout: 1200 });
    } else {
      setTimeout(runPrefetch, 350);
    }
  }

  function bindRouterEvents() {
    if (!CAN_ROUTER) return;

    // Hover / focus / touchstart prefetch on any internal route link
    var lastIntentHref = '';
    var onIntent = function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download')) return;
      var href = a.getAttribute('href');
      if (!href || href === lastIntentHref) return;
      lastIntentHref = href;
      prefetchRoute(href);
    };
    document.addEventListener('mouseover', onIntent, { passive: true });
    document.addEventListener('focusin', onIntent, { passive: true });
    document.addEventListener('touchstart', onIntent, { passive: true });

    // Intercept left-clicks on same-site links
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download')) return;

      var href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

      var route = resolveRoute(href);
      if (!route) return;

      e.preventDefault();
      navigateTo(route.url.href, { push: true });
    });

    // Browser Back / Forward support
    window.addEventListener('popstate', function () {
      navigateTo(window.location.href, { push: false });
    });
  }

  // ---------------------------------------------------------------------------
  // Boot
  // ---------------------------------------------------------------------------
  function boot() {
    var activePage = document.body.getAttribute('data-page') || 'home';
    var initialRoute = resolveRoute(window.location.href);
    var initialMain = document.querySelector('main');

    // Seed PAGE_CACHE with clean pre-populated <main> skeleton for current page
    if (initialRoute && initialMain) {
      var snapshot = {
        title: document.title,
        lang: document.documentElement.getAttribute('lang') || 'en',
        page: activePage,
        mainHtml: initialMain.outerHTML
      };
      PAGE_CACHE[initialRoute.key] = Promise.resolve(snapshot);
      PAGE_RESOLVED[initialRoute.key] = true;
    }

    if (!document.querySelector('link[rel="icon"]')) {
      var iconLink = document.createElement('link');
      iconLink.rel = 'icon';
      iconLink.type = 'image/png';
      iconLink.href = window.resolveGroupAsset('images/nju-agent-icon.png');
      document.head.appendChild(iconLink);
    }

    renderHeader(activePage);
    renderFooter();
    initActivePage(activePage);
    bindRouterEvents();
    scheduleIdlePrefetch();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
