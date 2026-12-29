// Shared between the personal publication filters and the group's two paper lists.
window.PublicationMedia = (function () {
  'use strict';
  function variants(src) {
    // The deploy script adds this map. Local previews use the original assets.
    return window.RESPONSIVE_IMAGES?.[src.split('?')[0]];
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

  function loadPreview(element) {
    if (element.tagName === 'IMG') {
      loadImage(element, element.dataset.src, element.sizes);
    } else if (element.dataset.poster) {
      const src = element.dataset.poster;
      const candidates = variants(src);
      if (!candidates) {
        element.poster = src;
        return;
      }
      // Video posters have no srcset. Use the smallest adequate rendition.
      const choices = candidates.split(', ').map(item => item.split(' '));
      const width = element.clientWidth * window.devicePixelRatio;
      const best = choices.find(([, w]) => parseInt(w, 10) >= width);
      element.poster = (best || choices[choices.length - 1])[0];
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

    // Load the poster slightly ahead of scrolling. Only visible videos may play.
    let upcoming, playback;
    if ('IntersectionObserver' in window) {
      upcoming = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting || controller.signal.aborted) continue;
          upcoming.unobserve(entry.target);
          loadPreview(entry.target);
        }
      }, { rootMargin: '320px 0px' });
      if (videos.length) playback = new IntersectionObserver(entries => {
        if (controller.signal.aborted) return;
        for (const {target, isIntersecting} of entries) {
          if (isIntersecting) visible.add(target);
          else visible.delete(target);
          update(target);
        }
      });
    }
    media.forEach(element => upcoming ? upcoming.observe(element) : loadPreview(element));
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
