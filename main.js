/* ==========================================================================
   江博士用 AI · jiangjf.com 个人主页
   原生 JS（零依赖）：窄屏汉堡菜单 + 进入视口浮现 + 首屏轻视差
   ========================================================================== */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  /* ---------- 窄屏汉堡菜单 ---------- */
  var nav = document.getElementById('topbar');
  var toggle = document.getElementById('navToggle');
  function setNav(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setNav(!nav.classList.contains('open'));
    });
    nav.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && e.target.closest('a')) setNav(false);
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target)) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        setNav(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && nav.classList.contains('open')) {
        setNav(false);
      }
    });
  }

  /* ---------- 进入视口时轻量浮现（无 JS 或不支持时直接可见） ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (items.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      items.forEach(function (el, i) {
        el.style.transitionDelay = (el.closest('.hero') ? Math.min(i, 5) * 70 : Math.min(i % 3, 2) * 80) + 'ms';
        io.observe(el);
      });
    } else {
      items.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- 首屏云与太阳轻视差（仅精确指针且未减少动效） ---------- */
  var scene = document.getElementById('scene');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  if (scene && !reduce && fine) {
    var raf = 0, mx = 0, my = 0;
    var apply = function () {
      raf = 0;
      scene.style.setProperty('--mx', mx.toFixed(3));
      scene.style.setProperty('--my', my.toFixed(3));
    };
    scene.addEventListener('pointermove', function (e) {
      var r = scene.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = window.requestAnimationFrame(apply);
    });
    scene.addEventListener('pointerleave', function () {
      mx = 0;
      my = 0;
      if (!raf) raf = window.requestAnimationFrame(apply);
    });
  }
})();
