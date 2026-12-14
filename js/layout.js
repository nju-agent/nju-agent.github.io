// Minimalist Shared Header, Footer, Page Initializers & Lightweight ClientRouter
// for LAMDA Group (Agent in Digital & Physical World)
(function () {
  var NAV_ITEMS = [
    { id: 'home', label: 'Home', href: 'index.html' },
    { id: 'publications', label: 'Publications', href: 'publications.html' },
    { id: 'projects', label: 'Projects', href: 'projects.html' },
    { id: 'team', label: 'Team', href: 'team.html' },
    { id: 'gallery', label: 'Gallery', href: 'gallery.html' },
    { id: 'join', label: 'Now Join Us', href: 'join.html' }
  ];

  var ROUTES = {
    '': { page: 'home', file: 'index.html', data: 'data/publications.js?v=ab7a7102', globalKey: 'LAB_PUBLICATIONS' },
    'index.html': { page: 'home', file: 'index.html', data: 'data/publications.js?v=ab7a7102', globalKey: 'LAB_PUBLICATIONS' },
    'publications.html': { page: 'publications', file: 'publications.html', data: 'data/publications.js?v=ab7a7102', globalKey: 'LAB_PUBLICATIONS' },
    'publications': { page: 'publications', file: 'publications.html', data: 'data/publications.js?v=ab7a7102', globalKey: 'LAB_PUBLICATIONS' },
    'projects.html': { page: 'projects', file: 'projects.html', data: 'data/projects.js?v=5cab1f8d', globalKey: 'LAB_PROJECTS' },
    'projects': { page: 'projects', file: 'projects.html', data: 'data/projects.js?v=5cab1f8d', globalKey: 'LAB_PROJECTS' },
    'team.html': { page: 'team', file: 'team.html', data: 'data/team.js?v=34862f42', globalKey: 'LAB_TEAM' },
    'team': { page: 'team', file: 'team.html', data: 'data/team.js?v=34862f42', globalKey: 'LAB_TEAM' },
    'gallery.html': { page: 'gallery', file: 'gallery.html', data: 'data/gallery.js?v=158d6b96', globalKey: 'LAB_GALLERY' },
    'gallery': { page: 'gallery', file: 'gallery.html', data: 'data/gallery.js?v=158d6b96', globalKey: 'LAB_GALLERY' },
    'join.html': { page: 'join', file: 'join.html', data: null, globalKey: null },
    'join': { page: 'join', file: 'join.html', data: null, globalKey: null }
  };

  // Auto-detect local /group-site/ subfolder preview vs root-domain deployment (https://nju-agent.github.io/)
  var IS_GROUP_SUBFOLDER = /\/group-site(\/|$)/i.test(window.location.pathname);
  var GROUP_ASSET_PREFIX = IS_GROUP_SUBFOLDER ? '../' : '';

  // Base directory pathname for same-site ClientRouter matching
  var BASE_DIR_PATH = window.location.pathname.replace(/[^/]*$/, '');
  var CAN_ROUTER = window.location.protocol === 'http:' || window.location.protocol === 'https:';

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

    var linksHtml = NAV_ITEMS.map(function (item) {
      var cls = item.id === activePage ? 'nav-link is-active' : 'nav-link';
      var aria = item.id === activePage ? ' aria-current="page"' : '';
      return '<li><a class="' + cls + '" data-nav-id="' + item.id + '" href="' + item.href + '"' + aria + '>' + item.label + '</a></li>';
    }).join('');

    header.className = 'site-header';
    header.innerHTML =
      '<div class="container header-inner">' +
        '<a class="brand-link" href="index.html" aria-label="NJU-Agent — Agent in Digital &amp; Physical World">' +
          '<img class="brand-logo" src="' + window.resolveGroupAsset('images/nju-agent-logo.png') + '" alt="NJU-Agent" height="36">' +
          '<span class="brand-divider" aria-hidden="true"></span>' +
          '<span class="brand-sub-inline">Nanjing University</span>' +
        '</a>' +
        '<nav aria-label="Primary Navigation">' +
          '<ul class="site-nav" id="primary-nav">' + linksHtml + '</ul>' +
        '</nav>' +
        '<button class="nav-toggle" id="nav-toggle" type="button" aria-label="Toggle Menu" aria-expanded="false">' +
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>' +
        '</button>' +
      '</div>';

    var toggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('primary-nav');
    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
      });
    }
  }

  function setActiveNav(activePage) {
    var links = document.querySelectorAll('#primary-nav .nav-link');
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
          '<div>' +
            '<img class="footer-logo" src="' + window.resolveGroupAsset('images/nju-agent-logo.png') + '" alt="NJU-Agent" height="30">' +
            '<p class="footer-desc">Building Agent in Digital &amp; Physical World through neuro-symbolic learning.</p>' +
            '<p class="footer-meta">LAMDA Group · School of Intelligence Science and Technology · Nanjing University Suzhou Campus (南雍楼-东523) · <a href="mailto:guolz@nju.edu.cn">guolz@nju.edu.cn</a></p>' +
          '</div>' +
          '<div class="footer-col">' +
            '<h4>Quick Links</h4>' +
            '<ul class="footer-links">' +
              '<li><a href="publications.html">Publications</a></li>' +
              '<li><a href="projects.html">Projects</a></li>' +
              '<li><a href="team.html">Team</a></li>' +
              '<li><a href="gallery.html">Gallery</a></li>' +
              '<li><a href="join.html">Now Join Us</a></li>' +
            '</ul>' +
          '</div>' +
          '<div class="footer-col">' +
            '<h4>Links</h4>' +
            '<ul class="footer-links">' +
              '<li><a href="https://github.com/LAMDA-NeSy" target="_blank" rel="noopener">GitHub</a></li>' +
              '<li><a href="https://scholar.google.com/citations?user=dpunvqgAAAAJ&hl=zh-CN&oi=ao" target="_blank" rel="noopener">Google Scholar</a></li>' +
              '<li><a href="http://www.lamda.nju.edu.cn/" target="_blank" rel="noopener">LAMDA Group</a></li>' +
              '<li><a href="https://github.com/LAMDA-NeSy/Research-Starter-Kit" target="_blank" rel="noopener">Research Starter Kit</a></li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
        '<div class="footer-bottom">' +
          '<span>&copy; 2026 LAMDA Group, Nanjing University.</span>' +
          '<span>Suzhou &amp; Nanjing, China</span>' +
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

    var authorsPlain = (pub.authorsHtml || '').replace(/<\/?b>/gi, '');

    var linksHtml = sortedLinks.map(function (l) {
      return '<a class="pill-link" href="' + window.resolveGroupAsset(l.href) + '" target="_blank" rel="noopener">' + l.label + '</a>';
    }).join('');

    return (
      '<li class="pub-card">' +
        '<a class="pub-title-link" href="' + primaryHref + '" target="_blank" rel="noopener">' + pub.title + '</a>' +
        '<p class="pub-authors">' + authorsPlain + '</p>' +
        '<p class="pub-venue">' + venueLabel + '</p>' +
        awardsHtml +
        notesHtml +
        '<div class="pub-links">' + linksHtml + '</div>' +
      '</li>'
    );
  };

  // ---------------------------------------------------------------------------
  // Page-Specific Initializers (each returns an optional cleanup function)
  // ---------------------------------------------------------------------------
  var HERO_SLIDES = [
    {
      type: 'video',
      src: 'paper-logo/harnessvln.mp4?v=54819ca1',
      poster: 'paper-logo/harnessvln-poster.jpg',
      name: 'HarnessVLN',
      venue: 'ArXiv 2026 · AGIBot',
      href: 'https://agibot-harnessvln.netlify.app/'
    },
    {
      type: 'image',
      src: 'paper-logo/chinatravel.jpg',
      name: 'ChinaTravel',
      venue: 'ICLR 2026',
      href: 'https://www.lamda.nju.edu.cn/shaojj/ChinaTravel/index.html'
    },
    {
      type: 'image',
      src: 'paper-logo/KDASO.jpg',
      name: 'KDASO',
      venue: 'NeurIPS 2026 · DiDi',
      href: 'https://lamda-nesy.github.io/KDASO/'
    },
    {
      type: 'image',
      src: 'paper-logo/dualworld.jpg',
      name: 'DualWorldBench',
      venue: 'NeurIPS 2026',
      href: 'https://lamda-nesy.github.io/DualWorldBench/'
    },
    {
      type: 'video',
      src: 'paper-logo/lookstep-demo.mp4?v=a44dbf88',
      poster: 'paper-logo/lookstep.jpg',
      name: 'LookStep',
      venue: 'EMNLP 2026 · TermiTech',
      href: 'https://kunyang-yu.github.io/LookStep/'
    },
    {
      type: 'image',
      src: 'paper-logo/re2.jpg',
      name: 'Re² Agent',
      venue: 'CVPR 2026 EmbodiedBench Champion',
      href: 'https://openreview.net/pdf?id=taDQJktM4Q'
    },
    {
      type: 'image',
      src: 'paper-logo/NSI.jpg',
      name: 'NSI',
      venue: 'ICML 2026',
      href: 'https://openreview.net/pdf?id=pVSYk8wO8q'
    },
    {
      type: 'image',
      src: 'paper-logo/nesy-route.jpg',
      name: 'NeSy-Route',
      venue: 'ECCV 2026',
      href: 'https://lamda-nesy.github.io/NeSy-Route/'
    },
    {
      type: 'image',
      src: 'paper-logo/vt-bench.jpg',
      name: 'VT-Bench',
      venue: 'ICML 2026',
      href: 'https://github.com/LAMDA-NeSy/VT-Bench'
    },
    {
      type: 'image',
      src: 'paper-logo/formal.jpg',
      name: 'FormalML',
      venue: 'ICLR 2026',
      href: 'https://github.com/njuyxw/FormalML'
    },
    {
      type: 'image',
      src: 'paper-logo/selfbacktrack.jpg',
      name: 'Self-Backtracking',
      venue: 'AAAI 2026 Oral',
      href: 'https://njuyxw.github.io/assets/self-backtracking/index.html'
    }
  ];

  function initHomePage() {
    var cleanups = [];
    var deckEl = document.getElementById('hero-deck');
    var slidesWrap = document.getElementById('deck-slides');
    var count = HERO_SLIDES.length;
    var active = 1; // Start on ChinaTravel so HarnessVLN & KDASO peek cleanly on left & right
    var prevDiffs = [];
    var autoTimer = null;

    function signedOffset(idx, center) {
      var diff = (idx - center) % count;
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;
      return diff;
    }

    if (deckEl && slidesWrap && count) {
      slidesWrap.innerHTML = HERO_SLIDES.map(function (s, idx) {
        var mediaSrc = window.resolveGroupAsset(s.src);
        var mediaHtml;
        if (s.type === 'video') {
          var posterAttr = s.poster ? ' poster="' + window.resolveGroupAsset(s.poster) + '"' : '';
          mediaHtml = '<video autoplay muted loop playsinline preload="auto"' + posterAttr + ' src="' + mediaSrc + '" aria-label="' + s.name + '"></video>';
        } else {
          var priorityAttr = idx === active ? ' fetchpriority="high"' : '';
          mediaHtml = '<img src="' + mediaSrc + '" alt="' + s.name + '" decoding="async"' + priorityAttr + ' draggable="false">';
        }

        return (
          '<div class="deck-slide" data-idx="' + idx + '">' +
            '<a class="deck-card" href="' + s.href + '" target="_blank" rel="noopener" draggable="false">' +
              '<div class="deck-card-inner">' + mediaHtml + '</div>' +
            '</a>' +
            '<div class="deck-caption">' +
              '<a href="' + s.href + '" target="_blank" rel="noopener">' + s.name + '</a>' +
              '<span class="deck-caption-sub">' + s.venue + '</span>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      var slideEls = Array.from(slidesWrap.querySelectorAll('.deck-slide'));

      function tryPlayVideo(vid) {
        vid.muted = true;
        var playPromise = vid.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () {});
        }
      }

      // Ensure videos begin moving as soon as enough frames buffer
      slideEls.forEach(function (el) {
        var vid = el.querySelector('video');
        if (!vid) return;
        vid.addEventListener('canplay', function () {
          if (el.getAttribute('data-visible') === '1' && vid.paused) {
            tryPlayVideo(vid);
          }
        });
      });

      function syncSlideMedia(el, abs, sideVisible) {
        var isVisible = abs <= sideVisible;
        el.setAttribute('data-visible', isVisible ? '1' : '0');
        var vid = el.querySelector('video');
        if (vid) {
          if (isVisible) {
            tryPlayVideo(vid);
          } else if (!vid.paused) {
            vid.pause();
          }
        }
      }

      function layoutDeck(immediate) {
        var sideVisible = window.innerWidth >= 768 ? 2 : 1;

        slideEls.forEach(function (el, idx) {
          var diff = signedOffset(idx, active);
          var abs = Math.abs(diff);
          var prev = prevDiffs[idx];

          var isSeamWrap = prev !== undefined && Math.abs(diff - prev) > 2;
          if (immediate || isSeamWrap) {
            el.classList.add('no-transition');
          } else {
            el.classList.remove('no-transition');
          }

          var shiftPct = 0;
          if (abs === 1) shiftPct = diff * 52;
          else if (abs === 2) shiftPct = diff * 44;
          else if (abs >= 3) shiftPct = (diff > 0 ? 1 : -1) * 115;

          var innerOpacity = Math.max(0, 1 - abs * 0.4);
          var outerOpacity = abs <= sideVisible ? 1 : 0;
          var zIndex = 12 - abs * 2;

          el.style.transform = 'translateX(calc(-50% + ' + shiftPct + '%))';
          el.style.zIndex = String(zIndex);
          el.style.opacity = String(outerOpacity);
          el.style.pointerEvents = abs <= sideVisible ? 'auto' : 'none';
          el.querySelector('.deck-card-inner').style.opacity = String(innerOpacity);

          el.classList.toggle('is-active', abs === 0);
          el.classList.toggle('is-side', abs > 0 && abs <= sideVisible);

          if (isSeamWrap) {
            void el.offsetWidth;
            el.classList.remove('no-transition');
          }

          syncSlideMedia(el, abs, sideVisible);
          prevDiffs[idx] = diff;
        });
      }

      function go(nextIdx) {
        active = (nextIdx + count) % count;
        layoutDeck(false);
      }

      function stopAuto() {
        if (autoTimer) {
          clearInterval(autoTimer);
          autoTimer = null;
        }
      }

      function startAuto() {
        stopAuto();
        autoTimer = setInterval(function () { go(active + 1); }, 4000);
      }

      slidesWrap.addEventListener('click', function (e) {
        var slide = e.target.closest('.deck-slide');
        if (!slide) return;
        var idx = parseInt(slide.getAttribute('data-idx'), 10);
        if (idx !== active) {
          e.preventDefault();
          go(idx);
          startAuto();
        }
      });

      var dragStartX = null;
      deckEl.addEventListener('pointerdown', function (e) {
        if (e.target.closest('.deck-arrow')) return;
        dragStartX = e.clientX;
      });
      deckEl.addEventListener('pointerup', function (e) {
        if (dragStartX === null) return;
        var dx = e.clientX - dragStartX;
        dragStartX = null;
        if (Math.abs(dx) > 45) {
          go(dx < 0 ? active + 1 : active - 1);
          startAuto();
        }
      });
      deckEl.addEventListener('pointercancel', function () { dragStartX = null; });

      var prevBtn = document.getElementById('deck-prev');
      var nextBtn = document.getElementById('deck-next');
      if (prevBtn) prevBtn.addEventListener('click', function () { go(active - 1); startAuto(); });
      if (nextBtn) nextBtn.addEventListener('click', function () { go(active + 1); startAuto(); });
      deckEl.addEventListener('mouseenter', stopAuto);
      deckEl.addEventListener('mouseleave', startAuto);

      var onResize = function () { layoutDeck(true); };
      var onVisibility = function () {
        if (document.hidden) {
          stopAuto();
          slideEls.forEach(function (el) {
            var v = el.querySelector('video');
            if (v && !v.paused) v.pause();
          });
        } else {
          startAuto();
          layoutDeck(true);
        }
      };
      window.addEventListener('resize', onResize);
      document.addEventListener('visibilitychange', onVisibility);

      layoutDeck(true);
      startAuto();

      cleanups.push(function () {
        stopAuto();
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVisibility);
        releaseVideos(deckEl);
      });
    }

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
    return null;
  }

  function initProjectsPage() {
    var stack = document.getElementById('projects-stack');
    var projects = window.LAB_PROJECTS || [];
    if (!stack) return null;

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
    piBox.innerHTML =
      '<div class="team-grid team-grid--pi">' +
        '<div class="member-tile">' +
          '<div class="member-avatar-wrap"><img class="member-avatar" src="' + window.resolveGroupAsset(pi.photo) + '" alt="' + pi.name + '" decoding="async"></div>' +
          '<h3 class="member-name"><a href="https://guolz1996.github.io/" target="_blank" rel="noopener">' + pi.name + ' (' + pi.nameZh + ')</a></h3>' +
          '<p class="member-sub">Associate Professor · LAMDA Group, Nanjing University (Suzhou Campus)</p>' +
          '<p class="member-sub">guolz@nju.edu.cn · 南雍楼-东523</p>' +
          '<div class="pi-links">' +
            '<a href="https://guolz1996.github.io/" target="_blank" rel="noopener">Homepage</a>' +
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
        '<article class="gallery-card">' +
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
        if (item.id !== currentPage) {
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
