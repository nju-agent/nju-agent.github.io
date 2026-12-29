// Shared between the personal publication filters and the group's two paper lists.
window.PublicationMedia = (function () {
  'use strict';
  function variants(src) {
    // The deploy script adds this map. Local previews use the original assets.
    return window.RESPONSIVE_IMAGES?.[src.split('?')[0]];
  }

  function previewFor(element) {
    const path = element.dataset.poster || element.dataset.src;
    return window.PAPER_PREVIEWS?.[path.split('?')[0]];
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

  function loadPreview(element, signal) {
    if (element.tagName === 'IMG') {
      // Keep a decoded preview in the row until a real candidate is ready.
      // If both the WebP and its original fail, leave the preview in place.
      const image = element.hasAttribute('src') ? element.cloneNode(false) : element;
      if (image !== element) {
        image.removeAttribute('src');
        image.addEventListener('load', async () => {
          try { await image.decode?.(); } catch (_) { return; }
          if (!signal.aborted) element.replaceWith(image);
        }, { once: true, signal });
      }
      loadImage(image, element.dataset.src, element.sizes);
    } else if (element.dataset.poster) {
      const src = element.dataset.poster;
      const candidates = variants(src);
      let poster = src;
      if (candidates) {
        // Video posters have no srcset. Use the smallest adequate rendition.
        const choices = candidates.split(', ').map(item => item.split(' '));
        const width = element.clientWidth * window.devicePixelRatio;
        const best = choices.find(([, w]) => parseInt(w, 10) >= width);
        poster = (best || choices[choices.length - 1])[0];
      }
      const image = new Image();
      image.onload = () => { if (!signal.aborted) element.poster = poster; };
      image.src = poster;
    }
  }

  function observe(container) {
    const media = container.querySelectorAll('img[data-src], video[data-src]');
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

    // Paint all rows as soon as the list exists, including after a filter change.
    media.forEach(element => {
      const preview = previewFor(element);
      if (!preview) return;
      if (element.tagName === 'IMG') element.src = preview;
      else element.poster = preview;
    });

    // Keep full-size requests out of the homepage's initial load. Once near
    // the list, allow roughly one extra screen of lead time for fast scrolling.
    let section, upcoming, playback;
    if ('IntersectionObserver' in window) {
      upcoming = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting || controller.signal.aborted) continue;
          upcoming.unobserve(entry.target);
          entry.target.fetchPriority = entry.boundingClientRect.bottom > 0 &&
            entry.boundingClientRect.top < innerHeight ? 'high' : 'auto';
          loadPreview(entry.target, controller.signal);
        }
      }, { rootMargin: '1050px 0px' });
      section = new IntersectionObserver(entries => {
        if (controller.signal.aborted || !entries.some(e => e.isIntersecting)) return;
        section.disconnect();
        media.forEach(element => upcoming.observe(element));
      }, { rootMargin: '480px 0px' });
      section.observe(container);
      if (videos.length) playback = new IntersectionObserver(entries => {
        if (controller.signal.aborted) return;
        for (const {target, isIntersecting} of entries) {
          if (isIntersecting) visible.add(target);
          else visible.delete(target);
          update(target);
        }
      });
    } else media.forEach(element => loadPreview(element, controller.signal));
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
      section?.disconnect();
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
  return { observe, loadImage };
})();
