// Keep one static sky outside <main>. The same seed also aligns the stars
// on direct visits and article pages. Group points by magnitude in four paths.
(function renderStarfield() {
  'use strict';
  var seed = 1982;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function stars(count, size, opacity) {
    var points = '';
    for (var i = 0; i < count; i++) {
      points += 'M' + Math.floor(random() * 853) + ' ' + Math.floor(random() * 677) + 'h.01';
    }
    return '<path stroke="currentColor" stroke-linecap="round" stroke-width="' + size +
      '" opacity="' + opacity + '" d="' + points + '"/>';
  }

  document.body.insertAdjacentHTML('afterbegin', `
    <svg class="starfield" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="star-halo">
          <stop stop-color="currentColor" stop-opacity=".38"/>
          <stop offset=".32" stop-color="currentColor" stop-opacity=".12"/>
          <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
        </radialGradient>
        <g id="star-glint" fill="currentColor">
          <circle r="13" fill="url(#star-halo)"/>
          <path d="M0-8Q.6-.8 6 0Q.6.8 0 8Q-.6.8-6 0Q-.6-.8 0-8"/>
          <circle r="1.4" class="star-core"/>
        </g>
        <pattern id="star-dust" patternUnits="userSpaceOnUse" width="853" height="677">
          ${stars(310, 1, .44)}
          ${stars(122, 1.5, .55)}
          ${stars(54, 2, .68)}
          ${stars(15, 2.5, .82)}
        </pattern>
        <g id="orbit-chart">
          <g stroke="currentColor" fill="none" stroke-width=".85">
            <ellipse rx="430" ry="115" opacity=".46"/>
            <ellipse rx="447" ry="125" stroke-dasharray="1 6" opacity=".48"/>
            <ellipse rx="516" ry="64" transform="rotate(14)" opacity=".24"/>
            <circle cx="-140" cy="108.7" r="7.5" opacity=".5"/>
          </g>
          <circle cx="-140" cy="108.7" r="3.2" fill="currentColor"/>
          <circle cx="-140" cy="108.7" r="24" fill="url(#star-halo)"/>
          <circle cx="-68" cy="113.6" r="2" fill="currentColor"/>
        </g>
        <g id="sky-east" transform="rotate(-23)"><use href="#orbit-chart"/></g>
        <g id="sky-west" transform="rotate(153) scale(.85)"><use href="#orbit-chart"/></g>
      </defs>
      <rect width="100%" height="100%" fill="url(#star-dust)"/>
      <use class="glint-left" href="#star-glint" y="19%"/>
      <use class="glint-right" href="#star-glint" x="100%" y="74%" opacity=".86"/>
      <use class="glint-middle" href="#star-glint" y="49%" opacity=".6"/>
      <use href="#star-glint" x="83%" y="11%" opacity=".68"/>
      <use href="#star-glint" x="14%" y="92%" opacity=".72"/>
      <use class="sky-east" href="#sky-east" x="100%" y="14%"/>
      <use class="sky-west" href="#sky-west" y="87%"/>
    </svg>`);
})();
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
    '': { page: 'home', file: 'index.html', data: 'data/publications.js?v=92f8d973', globalKey: 'PUBLICATIONS' },
    'index.html': { page: 'home', file: 'index.html', data: 'data/publications.js?v=92f8d973', globalKey: 'PUBLICATIONS' },
    'publications.html': { page: 'publications', file: 'publications.html', data: 'data/publications.js?v=92f8d973', globalKey: 'PUBLICATIONS' },
    'publications': { page: 'publications', file: 'publications.html', data: 'data/publications.js?v=92f8d973', globalKey: 'PUBLICATIONS' },
    'projects.html': { page: 'projects', file: 'projects.html', data: 'data/projects.js?v=cbd28ded', globalKey: 'LAB_PROJECTS' },
    'projects': { page: 'projects', file: 'projects.html', data: 'data/projects.js?v=cbd28ded', globalKey: 'LAB_PROJECTS' },
    'team.html': { page: 'team', file: 'team.html', data: 'data/team.js?v=2a1cf838', globalKey: 'LAB_TEAM' },
    'team': { page: 'team', file: 'team.html', data: 'data/team.js?v=2a1cf838', globalKey: 'LAB_TEAM' },
    'gallery.html': { page: 'gallery', file: 'gallery.html', data: 'data/gallery.js?v=8cd0293c', globalKey: 'LAB_GALLERY' },
    'gallery': { page: 'gallery', file: 'gallery.html', data: 'data/gallery.js?v=8cd0293c', globalKey: 'LAB_GALLERY' },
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
          '<button class="sky-toggle" type="button" aria-label="Dark mode" aria-pressed="false" title="深空模式">' +
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/><path d="M18 3v5m-2.5-2.5h5"/></svg>' +
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>' +
          '</button>' +
          '<button class="nav-toggle" id="nav-toggle" type="button" aria-label="Toggle navigation" aria-controls="primary-nav" aria-expanded="false">' +
            '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>' +
          '</button>' +
        '</nav>' +
      '</div>';

    // The header survives navigation even when the simulation is unmounted.
    var sky = header.querySelector('.sky-toggle');
    var root = document.documentElement;
    if (!root.dataset.era) root.dataset.era = 'stable';
    window.addEventListener('erachange', function () {
      try { sessionStorage.setItem('nju-agent-era', root.dataset.era); } catch (_) {}
    });
    sky.addEventListener('click', function () {
      root.dataset.sky = root.dataset.sky === 'night' ? 'day' : 'night';
      try { localStorage.setItem('nju-agent-sky', root.dataset.sky); } catch (_) {}
      syncSky();
      window.dispatchEvent(new Event('skychange'));
    });

    // Blog posts use full navigation. A restored document may have older settings.
    window.addEventListener('pageshow', function (event) {
      if (!event.persisted) return;
      try { root.dataset.sky = localStorage.getItem('nju-agent-sky') === 'night' ? 'night' : 'day'; } catch (_) {}
      try { root.dataset.era = sessionStorage.getItem('nju-agent-era') === 'chaotic' ? 'chaotic' : 'stable'; } catch (_) {}
      syncSky();
      window.dispatchEvent(new Event('skychange'));
    });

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

  function syncSky() {
    var night = document.documentElement.dataset.sky === 'night';
    var sky = document.querySelector('.sky-toggle');
    sky.setAttribute('aria-pressed', String(night));
    sky.title = night ? '浅色模式' : '深空模式';
    var color = document.querySelector('meta[name="theme-color"]');
    if (!color) {
      color = document.createElement('meta');
      color.name = 'theme-color';
      document.head.appendChild(color);
    }
    color.content = getComputedStyle(document.documentElement).getPropertyValue('--bg-page').trim();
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

  var paperSizes = '(max-width: 660px) clamp(84px, 24vw, 124px), clamp(144px, 21vw, 226px)';

  // Publication previews are lightweight, silent copies. Keep the originals in the shared catalog.
  function publicationThumbnail(pub) {
    var media = pub.media || {};
    var src = media.src;
    if (media.type === 'video' && src) {
      var preview = media.preview || window.resolveGroupAsset(src);
      var poster = media.previewPoster || window.resolveGroupAsset(media.poster);
      return '<button class="pub-thumb pub-preview" type="button">' +
        '<video muted loop playsinline preload="none" aria-hidden="true"' +
        (poster ? ' data-poster="' + poster + '"' : '') + ' data-src="' + preview + '"></video>' +
        '<span aria-hidden="true"></span></button>';
    }
    if (src) {
      return '<img class="pub-thumb" data-src="' + window.resolveGroupAsset(src) +
        '" sizes="' + paperSizes + '" decoding="async" alt="">';
    }
    var label = pub.title.split(':')[0];
    if (label.length > 24) label = pub.year;
    return '<span class="pub-thumb pub-monogram" aria-hidden="true">' + label + '</span>';
  }

  window.renderLabPubCard = function (pub) {
    var sortedLinks = sortPubLinks(pub.links).filter(function (link) {
      return link.href && link.href.trim() && link.href.trim() !== '#';
    });
    var title = sortedLinks.length
      ? '<a class="pub-title-link" href="' + window.resolveGroupAsset(sortedLinks[0].href) + '" target="_blank" rel="noopener">' + pub.title + '</a>'
      : '<span class="pub-title-link">' + pub.title + '</span>';
    var venueLabel = (pub.badges && pub.badges[0]) ? pub.badges[0] : String(pub.year);

    var notesHtml = (pub.notesHtml || []).map(function (n) {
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
        title +
        '<div class="pub-info">' +
          '<p class="pub-authors">' + (pub.authorsHtml || '') + '</p>' +
          '<p class="pub-venue">' + venueLabel.replace(/^arxiv/i, 'arXiv') + '</p>' +
          notesHtml +
          (linksHtml ? '<div class="pub-links">' + linksHtml + '</div>' : '') +
        '</div>' +
      '</li>'
    );
  };

  // ---------------------------------------------------------------------------
  // Page-Specific Initializers (each returns an optional cleanup function)
  // ---------------------------------------------------------------------------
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
      href: 'https://github.com/NJUAgent/VT-Bench'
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
      href: 'https://njuagent.github.io/SymboLLM-FE/index.html'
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

  // On a deep link, wait for the scene layout before swapping in Home.
  var sceneStyleReady;
  function ensureSceneStyle() {
    if (sceneStyleReady) return sceneStyleReady;
    if (document.getElementById('dawn-css')) return Promise.resolve();
    sceneStyleReady = new Promise(function (resolve, reject) {
      var style = document.createElement('link');
      style.id = 'dawn-css';
      style.rel = 'stylesheet';
      style.href = window.resolveGroupAsset('three-body/group.css?v=3859ca9e');
      style.onload = resolve;
      style.onerror = reject;
      document.head.appendChild(style);
    });
    return sceneStyleReady;
  }

  function initHomeOrbit() {
    var active = true;
    var unmount;
    document.body.setAttribute('data-orbit-managed', '');

    ensureDataScript({ data: window.resolveGroupAsset('three-body/physics.js?v=dde55cb0'), globalKey: 'ThreeBody' })
      .then(function () {
        if (active && !window.ThreeBody.mount) {
          return ensureDataScript({ data: window.resolveGroupAsset('three-body/observatory.js?v=cd1ff974') });
        }
      })
      .then(function () {
        if (active) unmount = window.ThreeBody.mount();
      })
      .catch(function (error) {
        if (!active) return;
        document.querySelector('.orbit-controls').hidden = true;
        document.querySelector('.sky-plot').hidden = true;
        console.warn('Three-body animation unavailable', error);
      });

    return function () {
      active = false;
      if (unmount) unmount();
    };
  }

  function initHomePage() {
    var cleanups = [];
    if (document.querySelector('.dawn .sky-plot')) cleanups.push(initHomeOrbit());
    var deck = document.getElementById('hero-deck');
    if (deck) {
      var slides = document.getElementById('deck-slides');
      var tabs = deck.querySelectorAll('[data-world]');
      var world = 'digital';
      var current = {digital: 0, embodied: 0};
      // Keep sizes in sync with the desktop preload in responsive-images.mjs.
      var sizes = '(max-width: 1000px) min(90vw, 700px), min(44vw, 525px)';
      var covers = new Map();
      var groups = {
        digital: HERO_SLIDES.filter(function (s) { return s.world === 'digital'; }),
        embodied: HERO_SLIDES.filter(function (s) { return s.world === 'embodied'; })
      };
      var observer, nearby = !('IntersectionObserver' in window);
      var revision = 0, warming = 0, ready = false, retryTimer;

      function limited() {
        return navigator.connection?.saveData || navigator.connection?.effectiveType?.includes('2g');
      }

      // Reuse the actual responsive image, including any request already in flight.
      function coverFor(project, priority, reload) {
        var cached = covers.get(project);
        // A failed background request should not prevent a later manual retry.
        if (!reload && cached && (!cached.img.complete || cached.img.naturalWidth)) {
          if (priority === 'high') {
            cached.img.fetchPriority = priority;
            cached.img.loading = 'eager';
          }
          return cached;
        }
        var img = new Image(1248, 624);
        img.alt = project.name;
        img.decoding = 'async';
        img.fetchPriority = priority;
        if (priority === 'auto' && limited()) img.loading = 'lazy';
        var src = 'covers/trisolar/' + project.cover + '.webp';
        // An explicit retry must not be coalesced with a stalled request.
        if (reload) img.src = src + '?retry=' + Date.now();
        else window.PublicationMedia.loadImage(img, src, sizes);
        var loaded = new Promise(function (resolve) {
          img.onload = img.onerror = function () {
            // loadImage may have started an original-file retry on error.
            if (!img.complete) return;
            img.onload = img.onerror = null;
            resolve();
          };
        });
        var cover = { img: img, loaded: loaded };
        covers.set(project, cover);
        return cover;
      }

      // Keep the first paint and the current selection ahead of speculative work.
      function warmCovers() {
        if (!ready || !nearby || document.hidden || document.readyState !== 'complete' || limited()) return;
        var list = groups[world], i = current[world];
        var other = world === 'digital' ? 'embodied' : 'digital';
        var order = [list[(i + 1) % list.length], groups[other][current[other]],
          list[(i + list.length - 1) % list.length]].concat(list, groups[other]);
        for (var project of order) {
          if (warming >= 2) break;
          if (covers.has(project)) continue;
          warming++;
          coverFor(project, 'low').loaded.then(function () {
            warming--;
            warmCovers();
          });
        }
      }

      if (!nearby) {
        observer = new IntersectionObserver(function (entries) {
          nearby = entries[entries.length - 1].isIntersecting;
          warmCovers();
        }, { rootMargin: '600px 0px' });
        observer.observe(deck);
      }
      window.addEventListener('load', warmCovers, { once: true });
      document.addEventListener('visibilitychange', warmCovers);
      // A temporary drop to 2G can pause the queue while the deck stays visible.
      navigator.connection?.addEventListener?.('change', warmCovers);
      cleanups.push(function () {
        revision++;
        clearTimeout(retryTimer);
        ready = nearby = false;
        if (observer) observer.disconnect();
        window.removeEventListener('load', warmCovers);
        document.removeEventListener('visibilitychange', warmCovers);
        navigator.connection?.removeEventListener?.('change', warmCovers);
        covers.clear();
      });

      function renderProject(project, img) {
        var open = '<a target="_blank" rel="noopener" href="' + project.href + '">';
        slides.innerHTML = '<div class="scene">' + open + '</a></div>' +
          '<div class="scene-caption"><h2>' + open + project.name +
            ' <span aria-hidden="true">↗</span></a></h2><span>' + project.venue + '</span></div>' +
          '<p>' + project.question + '</p>';
        slides.querySelector('.scene a').appendChild(img);
      }

      function showProject(offset, initial, reload) {
        var request = ++revision;
        clearTimeout(retryTimer);
        var choices = groups[world];
        current[world] = (current[world] + offset + choices.length) % choices.length;
        var project = choices[current[world]];
        tabs.forEach(function (tab) {
          tab.setAttribute('aria-pressed', String(tab.dataset.world === world));
        });
        deck.querySelector('.deck-count').textContent = (current[world] + 1) + ' / ' + choices.length;
        var belowFold = initial && matchMedia('(max-width: 1000px)').matches;
        var cover = coverFor(project, belowFold ? 'auto' : 'high', reload);
        // Commit the whole selection in the click handler. A slow image must
        // never leave the previous project's title, picture or links in place.
        renderProject(project, cover.img);
        var scene = slides.querySelector('.scene');
        if (!cover.img.complete || !cover.img.naturalWidth) {
          scene.querySelector('a').setAttribute('aria-busy', 'true');
          scene.insertAdjacentHTML('beforeend', '<div class="scene-status">' +
            '<strong aria-hidden="true">' + project.name + '</strong><span>Loading cover…</span></div>');
          if (cover.img.loading !== 'lazy') retryTimer = setTimeout(offerRetry, 10000);
        }

        function offerRetry() {
          var status = scene.querySelector('.scene-status');
          if (!status || request !== revision || status.querySelector('button')) return;
          var retry = document.createElement('button');
          retry.type = 'button';
          retry.textContent = 'Retry image';
          retry.addEventListener('click', function () { showProject(0, false, true); });
          status.querySelector('span').replaceWith(retry);
        }

        cover.loaded.then(function () {
          if (request !== revision) return;
          clearTimeout(retryTimer);
          scene.querySelector('a').removeAttribute('aria-busy');
          if (cover.img.naturalWidth) scene.querySelector('.scene-status')?.remove();
          else offerRetry();
          ready = true;
          warmCovers();
        });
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
      showProject(0, true);
    }

    var stopNews = initNewsScroll();
    if (stopNews) cleanups.push(stopNews);

    document.querySelectorAll('img[data-photo]').forEach(function (img) {
      img.src = window.resolveGroupAsset(img.dataset.photo);
    });

    var pubsEl = document.getElementById('home-selected-pubs');
    if (pubsEl) {
      pubsEl.innerHTML = (window.PUBLICATIONS || [])
        .filter(function (p) { return p.selected; })
        .sort(function (a, b) { return b.year - a.year; })
        .map(window.renderLabPubCard).join('');
      cleanups.push(window.PublicationMedia.observe(pubsEl, { selected: true }));
      var links = document.querySelectorAll('a[data-nav-id="publications"], .home-link[href="publications.html"]');
      cleanups.push(window.PublicationMedia.onIntent(links, function () {
        var list = (window.PUBLICATIONS || []).slice().sort(function (a, b) { return b.year - a.year; });
        window.PublicationMedia.prefetch(list, paperSizes, window.resolveGroupAsset);
      }));
    }

    return function () {
      cleanups.forEach(function (fn) { fn(); });
    };
  }

  function initPublicationsPage() {
    var list = window.PUBLICATIONS || [];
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
    return window.PublicationMedia.observe(container);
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
    syncSky();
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
    var token = ++navSeq;

    if (isSamePage) {
      finishProgress();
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

    var isReadyInMemory = PAGE_RESOLVED[route.key] && (!route.cfg.data || (route.cfg.globalKey && window[route.cfg.globalKey]));
    if (!isReadyInMemory) {
      showProgressDelayed();
    }

    // A visit starting on Team, Gallery, etc. has no publication renderer yet.
    var mediaReady = route.cfg.globalKey === 'PUBLICATIONS' &&
      ensureDataScript({ data: 'js/publication-media.js?v=ffd61059', globalKey: 'PublicationMedia' });
    var sceneReady = route.cfg.page === 'home' && ensureSceneStyle();
    Promise.all([fetchPageData(route), ensureDataScript(route.cfg), mediaReady, sceneReady])
      .then(function (results) {
        if (token !== navSeq) return;
        finishProgress();
        var pageData = results[0];

        var applySwap = function () {
          if (token !== navSeq) return;
          var curMain = document.querySelector('main');
          if (!curMain) {
            window.location.href = route.url.href;
            return;
          }
          var tpl = document.createElement('template');
          tpl.innerHTML = pageData.mainHtml;
          var nextMain = tpl.content.firstElementChild;
          // Keep the current page styled and interactive until the swap commits.
          runCurrentCleanup();
          releaseVideos(curMain);
          curMain.replaceWith(nextMain);

          document.title = pageData.title;
          document.documentElement.setAttribute('lang', pageData.lang);
          document.body.setAttribute('data-page', pageData.page);
          setActiveNav(pageData.page);

          if (options.push !== false) {
            history.pushState({ page: pageData.page }, '', route.url.href);
          }

          initActivePage(pageData.page);

          // Avoid animating the new page through the previous page's scroll offset.
          var target = hash && document.getElementById(hash.slice(1));
          if (target) target.scrollIntoView({ behavior: 'instant' });
          else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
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
