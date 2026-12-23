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
    'github-minimal.jiangjf.com': 'github-minimal'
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
          pos: targetEl.classList.contains('frame') ? 'preview' : 'cta',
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
