// Shared between the personal publication filters and the group's two paper lists.
window.PublicationMedia = (function () {
  'use strict';
  function variants(src) {
    // The deploy script adds this map. Local previews use the original assets.
    return window.RESPONSIVE_IMAGES?.[src.split('?')[0]];
  }

  function saveData() {
    const connection = navigator.connection;
    return connection?.saveData || /^(slow-)?2g$/.test(connection?.effectiveType);
  }

  function loadImage(image, src, sizes) {
    const candidates = variants(src);
    if (candidates) {
      image.addEventListener('error', () => {
        // A previous version of the page may outlive an individual thumbnail.
        image.removeAttribute('srcset');
        image.src = src;
      }, { once: true });
      image.sizes = sizes;
      image.srcset = candidates;
    }
    image.src = src;
  }

  // Use the same srcset and sizes as the destination so the request is reused.
  function onIntent(links, callback) {
    const controller = new AbortController();
    const stop = () => controller.abort();
    function start() {
      stop();
      if (!saveData()) callback();
    }
    for (const link of links) {
      for (const event of ['pointerenter', 'focus', 'touchstart']) {
        link.addEventListener(event, start, { passive: true, signal: controller.signal });
      }
    }
    return stop;
  }

  function prefetch(papers, sizes, resolve = src => src) {
    const count = matchMedia('(max-width: 760px)').matches ? 2 : 4;
    const images = papers.filter(p => p.media?.src && p.media.type !== 'video');
    for (const paper of images.slice(0, count)) {
      const image = new Image();
      image.fetchPriority = 'low';
      loadImage(image, resolve(paper.media.src), sizes);
    }
  }

  function prepareImage(image, signal) {
    // Reserve the final layout even if both the WebP and its fallback fail.
    image.style.opacity = '0';
    image.loading = 'lazy';
    image.fetchPriority = 'low';
    image.addEventListener('load', async () => {
      try { await image.decode?.(); } catch (_) {
        // A resize can supersede the current request while it is decoding.
        if (!image.complete || !image.naturalWidth) return;
      }
      if (!signal.aborted) image.style.removeProperty('opacity');
    }, { signal });
  }

  function observe(container, { selected = false } = {}) {
    const media = Array.from(container.querySelectorAll('img[data-src], video[data-src]'));
    if (!media.length) return () => {};
    const videos = container.querySelectorAll('video[data-src]');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const visible = new Set();
    const controller = new AbortController();
    const options = { signal: controller.signal };
    function play(video) {
      if (!video.hasAttribute('src')) video.src = video.dataset.src;
      video.muted = true;
      video.play().catch(error => {
        if (error.name === 'NotAllowedError' && !video.closest('button')) video.controls = true;
      });
    }
    function update(video) {
      if (!visible.has(video) || document.hidden) video.pause();
      else if (!reduced.matches && video.dataset.paused !== 'true') play(video);
      else if (reduced.matches && !video.closest('button')) {
        video.controls = true;
        if (!video.hasAttribute('src')) video.src = video.dataset.src;
      }
    }

    const limited = saveData();
    const mobile = matchMedia('(max-width: 760px)').matches;
    const posters = new Map();
    function request(element, priority) {
      if (element.tagName === 'IMG') {
        element.fetchPriority = priority;
        if (!element.hasAttribute('src')) loadImage(element, element.dataset.src, element.sizes);
        element.loading = 'eager';
      } else if (element.dataset.poster && !posters.has(element)) {
        const poster = new Image();
        posters.set(element, poster);
        poster.fetchPriority = priority;
        poster.addEventListener('load', () => { element.poster = poster.currentSrc; }, options);
        loadImage(poster, element.dataset.poster, element.clientWidth + 'px');
      }
    }
    // Let native lazy loading discover the real URLs as soon as the list exists.
    // On metered connections only attach the URL when the row is close.
    const images = media.filter(element => element.tagName === 'IMG');
    for (const image of images) {
      prepareImage(image, controller.signal);
      if (!limited) loadImage(image, image.dataset.src, image.sizes);
    }
    let upcoming, playback;
    if ('IntersectionObserver' in window) {
      upcoming = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting || controller.signal.aborted) continue;
          upcoming.unobserve(entry.target);
          const inView = entry.boundingClientRect.bottom > 0 && entry.boundingClientRect.top < innerHeight;
          request(entry.target, inView ? 'high' : 'auto');
        }
      }, { rootMargin: limited ? '300px 0px' : '1400px 0px' });
      media.forEach(element => upcoming.observe(element));
      if (videos.length) playback = new IntersectionObserver(entries => {
        if (controller.signal.aborted) return;
        for (const {target, isIntersecting} of entries) {
          if (isIntersecting) visible.add(target);
          else visible.delete(target);
          update(target);
        }
      });
    } else media.forEach(element => request(element, 'auto'));

    // Warm the start of the list after the hero, then trickle in the rest of
    // Selected on desktop. Never queue the full archive or video files here.
    let timer, stopIntent;
    if (!limited && window.RESPONSIVE_IMAGES) {
      let cursor = 0;
      function batch(count) {
        while (cursor < media.length && count > 0) {
          const item = media[cursor++];
          if (item.tagName === 'IMG') {
            count--;
            if (item.loading === 'eager') continue;
          }
          request(item, 'low');
        }
      }
      function next() {
        if (!document.hidden && images.filter(img => img.loading === 'eager' && !img.complete).length < 4) {
          batch(4);
        }
        if (cursor < media.length) timer = setTimeout(next, 1200);
      }
      function start() {
        if (cursor) return;
        batch(mobile ? 4 : 10);
        if (selected && !mobile && cursor < media.length) timer = setTimeout(next, 1200);
      }
      if (document.readyState === 'complete') start();
      else {
        window.addEventListener('load', start, { ...options, once: true });
        stopIntent = onIntent(document.querySelectorAll('a[href="#publications"]'), start);
      }
    }
    videos.forEach(video => {
      const button = video.closest('button');
      if (button) {
        const name = button.closest('.pub-card').querySelector('.pub-title-link').textContent.split(':')[0];
        function label() {
          button.classList.toggle('is-playing', !video.paused);
          button.setAttribute('aria-label', (video.paused ? 'Play ' : 'Pause ') + name + ' demo');
        }
        video.addEventListener('play', label, options);
        video.addEventListener('pause', label, options);
        button.addEventListener('click', () => {
          video.dataset.paused = String(!video.paused);
          if (video.paused) play(video);
          else video.pause();
        }, options);
        label();
      }
      if (playback) playback.observe(video);
      else if (!button) {
        video.controls = true;
        video.src = video.dataset.src;
      }
    });
    document.addEventListener('visibilitychange', () => videos.forEach(update), options);
    return () => {
      controller.abort();
      clearTimeout(timer);
      stopIntent?.();
      upcoming?.disconnect();
      playback?.disconnect();
      videos.forEach(video => {
        video.pause();
        if (video.hasAttribute('src')) {
          video.removeAttribute('src');
          video.load();
        }
      });
    };
  }
  return { observe, loadImage, onIntent, prefetch };
})();
