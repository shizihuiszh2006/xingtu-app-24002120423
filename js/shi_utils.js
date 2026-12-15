/**
 * 醒图 App 手机版仿站 —— 通用工具库
 * 学号：24002120423  姓名：石子卉  时间：2026-12-05 ~ 2026-12-09
 * 内容：SVG 封面生成器、图标库、DOM 辅助、Toast、Tab 栏高亮、数字滚动、图表绘制
 */
(function (global) {
  'use strict';
  var Shi = {};

  /* ==================== 1. SVG 渐变封面生成器 ====================
     题目要求"不允许使用带文字的截图作为网站中使用的图片"，
     因此所有封面均由代码实时绘制 SVG 矢量图形，不依赖任何网络图片。 */
  var SHI_PALETTES = {
    home1: ['#ffb199', '#ff6b6b', '#8e44ad'],
    home2: ['#a8edea', '#fed6e3', '#f093fb'],
    home3: ['#d4a373', '#bc6c25', '#606c38'],
    home4: ['#1e3c72', '#2a5298', '#6a3093'],
    home5: ['#e0eafc', '#cfdef3', '#a1c4fd'],
    home6: ['#a8e063', '#56ab2f', '#c9f7a0'],
    tpl1: ['#c79081', '#dfa579', '#8d5524'],
    tpl2: ['#fff5e1', '#ffe0c2', '#ffc8a2'],
    tpl3: ['#ffffff', '#e8f0fe', '#d0e1fd'],
    tpl4: ['#e0f7fa', '#b2ebf2', '#80deea'],
    tpl5: ['#0f0c29', '#302b63', '#ff00cc'],
    tpl6: ['#fbc2eb', '#a6c1ee', '#c86dd7'],
    tpl7: ['#d9d5c5', '#b8b1a0', '#8a8271'],
    tpl8: ['#ff9a9e', '#fad0c4', '#fbc2eb'],
    tpl9: ['#ffecd2', '#fcb69f', '#ff9a9e'],
    tpl10: ['#84fab0', '#8fd3f4', '#a6c1ee'],
    work1: ['#ffcfdf', '#fefdca', '#a1c4fd'],
    work2: ['#f6d365', '#fda085', '#f76b8a'],
    work3: ['#4facfe', '#00f2fe', '#4481eb'],
    work4: ['#fa709a', '#fee140', '#f7b733'],
    work5: ['#c1dfc4', '#deecdd', '#a8b8a0']
  };
  var SHI_GID = 0;

  function shiCoverSVG(key, kind, ratio) {
    var c = SHI_PALETTES[key] || SHI_PALETTES.home1;
    var uid = 'shi_g' + (++SHI_GID);
    var H = 168, shapes = '';
    ratio = ratio || 1;

    switch (kind) {
      case 'blob':
        shapes = '<circle cx="118" cy="74" r="52" fill="' + c[2] + '" opacity=".55"/>' +
          '<circle cx="176" cy="118" r="38" fill="' + c[0] + '" opacity=".5"/>' +
          '<path d="M0 132 Q56 96 112 126 T224 116 L224 168 L0 168 Z" fill="' + c[1] + '" opacity=".72"/>';
        break;
      case 'grid':
        for (var i = 0; i <= 7; i++) {
          shapes += '<line x1="' + (i * 32) + '" y1="0" x2="' + (i * 32) + '" y2="168" stroke="rgba(255,255,255,.28)" stroke-width="1"/>';
          if (i <= 6) shapes += '<line x1="0" y1="' + (i * 28) + '" x2="224" y2="' + (i * 28) + '" stroke="rgba(255,255,255,.28)" stroke-width="1"/>';
        }
        shapes += '<rect x="64" y="56" width="96" height="56" rx="10" fill="' + c[2] + '" opacity=".62"/>';
        break;
      case 'circle':
        shapes = '<circle cx="112" cy="84" r="46" fill="none" stroke="' + c[0] + '" stroke-width="9" opacity=".8"/>' +
          '<circle cx="112" cy="84" r="24" fill="' + c[2] + '" opacity=".7"/>' +
          '<circle cx="42" cy="34" r="16" fill="' + c[1] + '" opacity=".65"/>' +
          '<circle cx="188" cy="140" r="22" fill="' + c[0] + '" opacity=".55"/>';
        break;
      default:
        shapes = '<path d="M0 104 Q42 70 84 100 T168 96 T224 118 L224 168 L0 168 Z" fill="' + c[1] + '" opacity=".78"/>' +
          '<path d="M0 126 Q52 100 104 124 T224 122 L224 168 L0 168 Z" fill="' + c[2] + '" opacity=".66"/>' +
          '<circle cx="170" cy="52" r="26" fill="#fff" opacity=".28"/>';
    }
    return '<svg viewBox="0 0 224 ' + H + '" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + c[0] + '"/><stop offset="55%" stop-color="' + c[1] + '"/><stop offset="100%" stop-color="' + c[2] + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="224" height="' + H + '" fill="url(#' + uid + ')"/>' +
      '<rect width="224" height="' + H + '" fill="rgba(0,0,0,.07)"/>' + shapes + '</svg>';
  }

  function shiAutoCover(key) {
    var kinds = ['wave', 'blob', 'grid', 'circle'];
    var n = 0, s = String(key);
    for (var i = 0; i < s.length; i++) n += s.charCodeAt(i);
    return shiCoverSVG(key, kinds[n % 4]);
  }

  /* ==================== 2. 内联 SVG 图标库 ==================== */
  var SHI_ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
    scissors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.12 15.88M14.47 14.48L20 20M8.12 8.12L12 12"/></svg>',
    magic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8L19 13M17.8 6.2L19 5M3 21l9-9"/></svg>',
    palette: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r="1.4"/><circle cx="17.5" cy="10.5" r="1.4"/><circle cx="8.5" cy="7.5" r="1.4"/><circle cx="6.5" cy="12.5" r="1.4"/><path d="M12 2a10 10 0 100 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3A4.9 4.9 0 0022 10.5C21.6 5.8 17.3 2 12 2z"/></svg>',
    puzzle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 5.6a5.5 5.5 0 00-7.8 0L12 6.6l-1-1a5.5 5.5 0 00-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 000-7.8z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3 6.6 7 .9-5.1 4.8 1.3 7L12 18l-6.2 3.3 1.3-7L2 9.5l7-.9z"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.9a2 2 0 11-2.8 2.8a1.7 1.7 0 00-1.9-.3a1.7 1.7 0 00-1 1.5a2 2 0 11-4 0a1.7 1.7 0 00-1.1-1.5a1.7 1.7 0 00-1.9.3a2 2 0 11-2.8-2.8a1.7 1.7 0 00.3-1.9a1.7 1.7 0 00-1.5-1a2 2 0 110-4a1.7 1.7 0 001.5-1.1a1.7 1.7 0 00-.3-1.9a2 2 0 112.8-2.8a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5a2 2 0 114 0a1.7 1.7 0 001 1.5a1.7 1.7 0 001.9-.3a2 2 0 112.8 2.8a1.7 1.7 0 00-.3 1.9a1.7 1.7 0 001.5 1a2 2 0 110 4a1.7 1.7 0 00-1.5 1z"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 3.5v5.2c0 5-3.4 9.6-8 11.3-4.6-1.7-8-6.3-8-11.3V5.5z"/><path d="M9 12l2 2 4-4"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
    arrowUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
    logo: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l4-6 4 4 5-8 5 6"/><circle cx="18" cy="6" r="2" fill="#fff" stroke="none"/></svg>'
  };
  function shiIcon(name) { return SHI_ICONS[name] || SHI_ICONS.sparkle; }

  /* ==================== 3. DOM 与文本辅助 ==================== */
  function shiEsc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function shiFmtNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function shiFmtShort(n) {
    if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
    return shiFmtNum(n);
  }
  function shi$(sel, ctx) { return (ctx || document).querySelector(sel); }
  function shi$$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function shiDebounce(fn, wait) {
    var t = null;
    return function () {
      var a = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, a); }, wait || 300);
    };
  }

  var shiToastTimer = null;
  function shiToast(msg) {
    var box = document.getElementById('shi_toast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'shi_toast';
      document.getElementById('shi_app').appendChild(box);
    }
    box.textContent = msg;
    box.classList.add('is_show');
    clearTimeout(shiToastTimer);
    shiToastTimer = setTimeout(function () { box.classList.remove('is_show'); }, 1900);
  }

  /* ==================== 4. 页面通用交互 ==================== */
  /** Tab 栏按当前文件名自动高亮 */
  function shiInitTabbar() {
    var file = location.pathname.split('/').pop() || 'index.html';
    shi$$('#shi_tabbar a').forEach(function (a) {
      var href = (a.getAttribute('href') || '').split('/').pop().split('?')[0];
      if (href === file) a.classList.add('is_active');
      if (file === 'edit.html' && href === 'edit.html') a.classList.add('is_active');
    });
    // 详情页归入"模板"标签
    if (file === 'detail.html') {
      shi$$('#shi_tabbar a').forEach(function (a) {
        if ((a.getAttribute('href') || '').indexOf('templates.html') > -1) a.classList.add('is_active');
      });
    }
  }

  /* ---------- 登录态（token）工具：存取 localStorage，统一鉴权头 ---------- */
  var LS_TOKEN = 'shi_token';
  var LS_USER = 'shi_user';
  var Auth = {
    token: function () { return localStorage.getItem(LS_TOKEN) || ''; },
    user: function () {
      try { return JSON.parse(localStorage.getItem(LS_USER) || 'null'); } catch (e) { return null; }
    },
    set: function (token, user) {
      localStorage.setItem(LS_TOKEN, token);
      localStorage.setItem(LS_USER, JSON.stringify(user));
    },
    clear: function () {
      localStorage.removeItem(LS_TOKEN);
      localStorage.removeItem(LS_USER);
    },
    isLogin: function () { return !!Auth.token(); },
    /** 当前登录用户是否为管理员（学号 24002120423 石子卉：双身份隔离） */
    isAdmin: function () { var u = Auth.user(); return !!(u && u.role === 'admin'); },
    /** 受保护接口统一携带的请求头 */
    headers: function () {
      return Auth.token() ? { Authorization: 'Bearer ' + Auth.token() } : {};
    }
  };

  /** 顶部实时搜索（防抖）——真实搜索接口：当前页注册了 Shi.searchHandler 就地渲染，否则跳转模板页搜索 */
  function shiInitSearch() {
    var input = document.getElementById('shi_search_input');
    if (!input) return;
    var go = shiDebounce(function () {
      var kw = input.value.trim();
      if (!kw) return;
      if (typeof Shi.searchHandler === 'function') Shi.searchHandler(kw);
      else location.href = 'templates.html?kw=' + encodeURIComponent(kw);
    }, 420);
    input.addEventListener('input', go);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        var kw = input.value.trim();
        if (!kw) return;
        if (typeof Shi.searchHandler === 'function') Shi.searchHandler(kw);
        else location.href = 'templates.html?kw=' + encodeURIComponent(kw);
      }
    });
  }

  /** 返回顶部 */
  function shiInitToTop() {
    var app = document.getElementById('shi_app');
    var btn = document.getElementById('shi_totop');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'shi_totop';
      btn.innerHTML = SHI_ICONS.arrowUp;
      app.appendChild(btn);
    }
    window.addEventListener('scroll', function () {
      if (window.scrollY > 320) btn.classList.add('is_show');
      else btn.classList.remove('is_show');
    });
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  /** 数字滚动（带兜底，保证最终值正确显示） */
  function shiCountUp(el, target, duration) {
    var dur = duration || 1100;
    var t0 = null, done = false;
    function finish() { if (!done) { done = true; el.textContent = shiFmtNum(target); } }
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      el.textContent = shiFmtNum(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step); else finish();
    }
    requestAnimationFrame(step);
    setTimeout(finish, dur + 500);
  }

  /** 卡片入场淡入 */
  function shiFadeIn(el) {
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';
    el.style.transition = 'opacity .4s ease, transform .4s ease';
    var done = false;
    function show() {
      if (done) return;
      done = true;
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }
    requestAnimationFrame(function () {
      requestAnimationFrame(show);
    });
    setTimeout(show, 350); /* 兜底：无头/虚拟时间环境下 rAF 可能不触发 */
  }

  /* ==================== 5. 图表：已改用本地 ECharts（见 js/echarts.min.js），此节为空 ==================== */

  /* ==================== 6. 双身份角色守卫（学号 24002120423 石子卉） ====================
   * 管理员：只能进后台 admin.html，访问前台其他页一律拦回后台
   * 普通用户：可访问前台，但不能进后台 admin.html
   * 认证页 login/register 不拦截（用于登录、切换身份、重新登录）
   */
  function shiGuardRole() {
    var file = location.pathname.split('/').pop() || 'index.html';
    if (file === 'login.html' || file === 'register.html') return; // 认证页放行
    var logged = Auth.isLogin();
    var admin = Auth.isAdmin();
    var isAdminPage = file === 'admin.html';
    if (isAdminPage) {
      // 后台页：仅管理员可进入
      if (!logged || !admin) {
        Shi.toast && Shi.toast('仅管理员可访问后台，请先以管理员身份登录');
        setTimeout(function () { location.href = 'login.html'; }, 600);
      }
    } else {
      // 前台页：管理员不可进行前台操作
      if (logged && admin) {
        Shi.toast && Shi.toast('管理员账号仅可访问后台管理');
        setTimeout(function () { location.href = 'admin.html'; }, 600);
      }
    }
  }

  /* ==================== 7. 导出 ==================== */
  Shi.guardRole = shiGuardRole;
  Shi.cover = shiAutoCover;
  Shi.icon = shiIcon;
  Shi.esc = shiEsc;
  Shi.fmtNum = shiFmtNum;
  Shi.fmtShort = shiFmtShort;
  Shi.$ = shi$;
  Shi.$$ = shi$$;
  Shi.toast = shiToast;
  Shi.debounce = shiDebounce;
  Shi.initTabbar = shiInitTabbar;
  Shi.initSearch = shiInitSearch;
  Shi.initToTop = shiInitToTop;
  Shi.countUp = shiCountUp;
  Shi.fadeIn = shiFadeIn;
  Shi.auth = Auth;
  global.Shi = Shi;

  /* 自动执行角色守卫：所有引入本文件的页面都受双身份隔离约束 */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { shiGuardRole(); });
  } else {
    shiGuardRole();
  }
})(window);
