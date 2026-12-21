/* ==========================================================================
   江老师用 AI · jiangjf.com 个人主页
   原生 JS（零依赖）：顶栏滚动状态 + 锚点导航高亮 + 进入视口轻量浮现
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var topbar = document.getElementById('topbar');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link[data-nav]'));
  var sections = navLinks
    .map(function (link) { return document.getElementById(link.getAttribute('data-nav')); })
    .filter(Boolean);

  /* ---------- 顶栏状态 + 当前区块高亮 ---------- */
  function updateOnScroll() {
    var y = window.scrollY || window.pageYOffset || 0;

    if (topbar) {
      topbar.classList.toggle('is-scrolled', y > 8);
    }
    if (!sections.length) return;

    var marker = y + (topbar ? topbar.offsetHeight : 60) + 120;
    var currentIndex = -1;

    for (var i = 0; i < sections.length; i++) {
      var top = sections[i].getBoundingClientRect().top + y;
      if (top <= marker) currentIndex = i;
    }

    // 滚到页面底部时，最后一段算当前
    var atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
    if (atBottom) currentIndex = sections.length - 1;

    navLinks.forEach(function (link, idx) {
      var on = idx === currentIndex;
      link.classList.toggle('is-active', on);
      if (on) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  var ticking = false;
  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      updateOnScroll();
    });
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  updateOnScroll();

  /* ---------- 进入视口时轻量浮现（不支持则直接显示） ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (!revealEls.length) return;

  if (!('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

  revealEls.forEach(function (el) { observer.observe(el); });
})();
