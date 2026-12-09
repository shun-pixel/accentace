(function () {
  document.documentElement.classList.add('js');

  /* header shade on scroll */
  var header = document.querySelector('.header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* mobile drawer */
  var btn = document.querySelector('.menu-btn');
  var drawer = document.querySelector('.drawer');
  if (btn && drawer) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      drawer.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        btn.setAttribute('aria-expanded', 'false');
        drawer.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  }

  /* news list from data.js */
  var list = document.getElementById('news-list');
  if (list && window.AA_DATA) {
    var news = window.AA_DATA.news.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var INITIAL = 8;
    news.forEach(function (n, i) {
      var li = document.createElement('li');
      if (i >= INITIAL) li.className = 'is-hidden';
      li.innerHTML =
        '<a href="' + n.url + '"' + (/^https?:/.test(n.url) ? ' target="_blank" rel="noopener"' : '') + '>' +
        '<time datetime="' + n.date.replace(/\//g, '-') + '">' + n.date + '</time>' +
        '<span class="t"></span>' +
        '<svg class="ext" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h7v7h-2V6.4l-9.3 9.3-1.4-1.4L17.6 5H14V3zM5 5h6v2H7v10h10v-4h2v6H5V5z"/></svg>' +
        '</a>';
      li.querySelector('.t').textContent = n.title;
      list.appendChild(li);
    });
    var more = document.getElementById('news-more');
    if (more) {
      if (news.length <= INITIAL) more.hidden = true;
      more.addEventListener('click', function () {
        list.querySelectorAll('.is-hidden').forEach(function (li) { li.classList.remove('is-hidden'); });
        more.hidden = true;
      });
    }
  }


  /* generic "show more" buttons */
  document.querySelectorAll('[data-reveal]').forEach(function (b) {
    var target = document.querySelector(b.getAttribute('data-reveal'));
    if (!target || !target.querySelector('.is-hidden')) { b.hidden = true; return; }
    b.addEventListener('click', function () {
      target.querySelectorAll('.is-hidden').forEach(function (el) { el.classList.remove('is-hidden'); });
      b.hidden = true;
    });
  });

  /* YouTube facade: load iframe on click */
  document.querySelectorAll('.yt').forEach(function (el) {
    el.addEventListener('click', function () {
      var id = el.getAttribute('data-id');
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0';
      f.title = el.getAttribute('aria-label') || 'YouTube video';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      el.innerHTML = '';
      el.appendChild(f);
    }, { once: true });
  });

  /* Count up each metric once when its number enters the viewport. */
  var counters = document.querySelectorAll('[data-count-up]');
  if (counters.length && 'IntersectionObserver' in window) {
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var countDuration = 2000;
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        counterObserver.unobserve(entry.target);
        if (!reducedMotion.matches) countUp(entry.target);
      });
    });

    function countUp(el) {
      var finalValue = el.firstElementChild.textContent.trim().replace(/,/g, '');
      var display = el.lastElementChild;
      var fractionDigits = (finalValue.split('.')[1] || '').length;
      var scale = Math.pow(10, fractionDigits);
      var target = Math.round(Number(finalValue) * scale);
      var format = new Intl.NumberFormat('ja-JP', {
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits
      });
      var start = performance.now();

      display.textContent = format.format(0);
      display.hidden = false;
      el.classList.add('is-counting');

      function frame(now) {
        var progress = Math.max(0, (now - start) / countDuration);
        if (progress >= 1 || reducedMotion.matches) {
          display.hidden = true;
          el.classList.remove('is-counting');
          return;
        }
        var eased = progress * (2 - progress);
        display.textContent = format.format(Math.floor(target * eased) / scale);
        window.requestAnimationFrame(frame);
      }
      window.requestAnimationFrame(frame);
    }

    counters.forEach(function (el) { counterObserver.observe(el); });
  }

  /* reveal on scroll */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function show(el) { el.classList.add('is-in'); }
  function inView(el) { var r = el.getBoundingClientRect(); return r.top < window.innerHeight * 0.96 && r.bottom > 0; }
  /* anything already on screen is shown immediately (no observer round-trip) */
  items.forEach(function (el) { if (inView(el)) show(el); });
  var rest = items.filter(function (el) { return !el.classList.contains('is-in'); });
  if ('IntersectionObserver' in window && rest.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    rest.forEach(function (el) { io.observe(el); });
    /* safety net: never leave content hidden */
    var sweep = function () { rest.forEach(function (el) { if (inView(el)) show(el); }); };
    window.addEventListener('scroll', sweep, { passive: true });
    setTimeout(sweep, 800);
  } else {
    rest.forEach(show);
  }

  /* current nav */
  var path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a, .drawer a.link').forEach(function (a) {
    var href = a.getAttribute('href') || '';
    if (href === path || (path === 'index.html' && href === './')) a.setAttribute('aria-current', 'page');
  });
})();
