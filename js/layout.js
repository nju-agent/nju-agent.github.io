// Minimalist Shared Header & Footer for LAMDA Group (Agent in Digital & Physical World)
(function () {
  var NAV_ITEMS = [
    { id: 'home', label: 'Home', href: 'index.html' },
    { id: 'publications', label: 'Publications', href: 'publications.html' },
    { id: 'projects', label: 'Projects', href: 'projects.html' },
    { id: 'team', label: 'Team', href: 'team.html' },
    { id: 'gallery', label: 'Gallery', href: 'gallery.html' },
    { id: 'join', label: 'Now Join Us', href: 'join.html' }
  ];

  // Auto-detect local /group-site/ subfolder preview vs root-domain deployment (https://nju-agent.github.io/)
  var IS_GROUP_SUBFOLDER = /\/group-site(\/|$)/i.test(window.location.pathname);
  var GROUP_ASSET_PREFIX = IS_GROUP_SUBFOLDER ? '../' : '';

  window.resolveGroupAsset = function (p) {
    if (!p) return p;
    if (/^(https?:|mailto:|data:|#|\/|\.\.\/)/i.test(p)) return p;
    return GROUP_ASSET_PREFIX + p;
  };

  function renderHeader(activePage) {
    var header = document.getElementById('site-header');
    if (!header) return;

    var linksHtml = NAV_ITEMS.map(function (item) {
      var cls = item.id === activePage ? 'nav-link is-active' : 'nav-link';
      var aria = item.id === activePage ? ' aria-current="page"' : '';
      return '<li><a class="' + cls + '" href="' + item.href + '"' + aria + '>' + item.label + '</a></li>';
    }).join('');

    header.className = 'site-header';
    header.innerHTML =
      '<div class="container header-inner">' +
        '<a class="brand-link" href="index.html" aria-label="LAMDA Group — Agent in Digital &amp; Physical World">' +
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

  function renderFooter() {
    var footer = document.getElementById('site-footer');
    if (!footer) return;

    footer.className = 'site-footer';
    footer.innerHTML =
      '<div class="container">' +
        '<div class="footer-grid">' +
          '<div>' +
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

  // Shared publication card renderer (used on both Home Selected Publications & Publications page)
  window.renderLabPubCard = function (pub) {
    var sortedLinks = sortPubLinks(pub.links);
    var primaryHref = (sortedLinks[0] && sortedLinks[0].href) ? window.resolveGroupAsset(sortedLinks[0].href) : '#';
    var venueLabel = (pub.badges && pub.badges[0]) ? pub.badges[0] : String(pub.year);

    // Only keep genuine award badges (skip CCF-A / CAAI-A / Oral)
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

    // Clean note text (strip redundant bold wrapper for understated italic look like MLL)
    var notesHtml = (pub.notesHtml || []).map(function (n) {
      // Avoid duplicating Jiangsu Top 100 paper if already shown in amber pill
      if (n.indexOf('百篇优秀') !== -1 && awardBadges.some(function (b) { return b.indexOf('百篇') !== -1; })) {
        return '';
      }
      var clean = n.replace(/<\/?b>/gi, '').replace(/<\/?span[^>]*>/gi, '');
      return '<p class="pub-note">' + clean + '</p>';
    }).join('');

    // Strip bold tags from authors so list stays crisp & scannable like MLL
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

  document.addEventListener('DOMContentLoaded', function () {
    var activePage = document.body.getAttribute('data-page') || 'home';
    renderHeader(activePage);
    renderFooter();
  });
})();
