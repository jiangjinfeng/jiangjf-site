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

/* ---------- 统一访问统计（Cloudflare Workers + D1，零第三方，无 Cookie） ---------- */
(function initAnalytics() {
  'use strict';

  var ENDPOINT = 'https://analytics.jiangjf.com/collect';
  var host = (window.location && window.location.hostname ? window.location.hostname : '').toLowerCase();
  var site = (host === 'jiangjf.com' || host === 'www.jiangjf.com') ? host : '';

  // 主人访问过滤：
  // - 带 ?jjf_ignore=1 时，当前页无条件跳过全部上报，并尽力将忽略标记写入 localStorage（即使存储异常也绝不上报）
  // - 带 ?jjf_ignore=0 时，尽力清除忽略标记并恢复上报
  var ig = null;
  try {
    ig = new URLSearchParams(window.location.search).get('jjf_ignore');
  } catch (e) {}
  if (ig === '1') {
    try { window.localStorage.setItem('__jjf_ignore', '1'); } catch (e) {}
    return;
  }
  if (ig === '0') {
    try { window.localStorage.removeItem('__jjf_ignore'); } catch (e) {}
  }
  try {
    if (window.localStorage.getItem('__jjf_ignore') === '1') return;
  } catch (e) {}

  var CFG = { endpoint: ENDPOINT, site: site };
  window.__JJF_ANALYTICS__ = CFG;
  if (!site) return; // 本地 file:// 或 localhost 预览不向线上上报

  function rid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  var uid, sid;
  try {
    uid = window.localStorage.getItem('jjf_uid') || rid();
    window.localStorage.setItem('jjf_uid', uid);
    sid = window.sessionStorage.getItem('jjf_sid') || rid();
    window.sessionStorage.setItem('jjf_sid', sid);
  } catch (e) {
    uid = uid || rid();
    sid = sid || rid();
  }

  function send(o) {
    var payload = {
      site: CFG.site,
      uid: uid,
      sid: sid,
      path: window.location.pathname || '/',
      ts: Date.now(),
      ref: o.ref !== undefined ? o.ref : (document.referrer || ''),
      event: o.event,
      target: o.target || '',
      meta: o.meta || '',
      duration: o.duration || 0
    };
    var body = JSON.stringify(payload);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(CFG.endpoint, new Blob([body], { type: 'text/plain;charset=UTF-8' }))) {
        return;
      }
    } catch (e) {}
    try {
      var req = window.fetch(CFG.endpoint, {
        method: 'POST',
        body: body,
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        keepalive: true,
        mode: 'cors'
      });
      if (req && typeof req.catch === 'function') {
        req.catch(function () {});
      }
    } catch (e) {}
  }

  window.__jjfTrack = send;
  send({ event: 'pv', ref: document.referrer || '' });

  // 停留时长：基于 performance.now() 累计可见区间毫秒数，避免定时器节流与不足 1 秒片段少计，兼容 bfcache
  function nowMs() {
    if (window.performance && typeof window.performance.now === 'function') {
      return window.performance.now();
    }
    return Date.now();
  }
  var visibleSince = document.visibilityState === 'visible' ? nowMs() : null;
  var accMs = 0;
  var sentSec = 0;

  function flushDur(stopTiming) {
    if (visibleSince !== null) {
      var cur = nowMs();
      if (cur > visibleSince) accMs += (cur - visibleSince);
      visibleSince = (stopTiming || document.visibilityState !== 'visible') ? null : cur;
    }
    var totalSec = Math.floor(accMs / 1000);
    var delta = totalSec - sentSec;
    if (delta <= 0) return;
    sentSec = totalSec;
    send({ event: 'dur', duration: delta });
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      flushDur(true);
    } else if (document.visibilityState === 'visible' && visibleSince === null) {
      visibleSince = nowMs();
    }
  });
  window.addEventListener('pagehide', function () {
    flushDur(true);
  });
  window.addEventListener('pageshow', function (e) {
    if (e && e.persisted) {
      visibleSince = document.visibilityState === 'visible' ? nowMs() : null;
    } else if (document.visibilityState === 'visible' && visibleSince === null) {
      visibleSince = nowMs();
    }
  });

  // 作品卡与外部平台链接点击
  var PROJECT_HOSTS = {
    'kids-math-track-d2ku.zai.site': 'class-game',
    'new-youtube.jiangjf.com': 'new-youtube',
    'github-minimal.jiangjf.com': 'github-minimal',
    'taste.jiangjf.com': 'aesthetic-vault'
  };
  document.addEventListener('click', function (e) {
    var targetEl = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!targetEl) return;
    var href = targetEl.getAttribute('href') || '';
    if (!/^https?:\/\//i.test(href)) return;
    var u;
    try { u = new URL(href, window.location.href); } catch (err) { return; }
    if (u.hostname === window.location.hostname) return;
    var proj = PROJECT_HOSTS[u.hostname.toLowerCase()];
    if (proj) {
      send({
        event: 'click',
        target: 'project:' + proj,
        meta: {
          kind: 'project',
          pos: (targetEl.classList.contains('frame') || targetEl.classList.contains('col-shot')) ? 'preview' : 'cta',
          host: u.hostname
        }
      });
    } else {
      send({
        event: 'click',
        target: 'link:' + u.hostname,
        meta: {
          kind: 'external',
          host: u.hostname,
          path: u.pathname.slice(0, 80)
        }
      });
    }
  }, true);
})();
