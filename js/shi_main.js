/**
 * 醒图 App 手机版仿站 —— 页面业务逻辑
 * 学号：24002120423  姓名：石子卉  时间：2026-12-05 ~ 2026-12-09
 * 所有页面数据通过 ShiData 接口层异步获取（Express 8423 + MySQL 真实接口）：
 * 接口调用共 15 处：首页推荐列表、模板分页列表、模板搜索、分类列表、模板详情、
 * 推荐作品详情、我的作品、教程资讯、滤镜列表、后台统计、
 * 注册、登录、用户信息、资料修改、退出登录。
 */
(function () {
  'use strict';
  var D = window.ShiData;
  var S = window.Shi;

  /* 骨架屏 */
  function renderSkeleton(box, n) {
    var h = '';
    for (var i = 0; i < n; i++) {
      h += '<div class="shi_skeleton"><div class="shi_skeleton_cover"></div><div class="shi_skeleton_line"></div><div class="shi_skeleton_line shi_short"></div></div>';
    }
    box.innerHTML = h;
  }

  /* ========== 接口 1：首页「为你推荐」（三列卡片） ========== */
  function shiInitHomeFeed() {
    var box = document.getElementById('shi_home_feed');
    if (!box) return;
    renderSkeleton(box, 3);
    D.fetch('shiFeed').then(function (list) {
      box.innerHTML = list.slice(0, 6).map(function (it) {
        return '<a class="shi_rcmd_card" href="detail.html?id=' + it.id + '">' +
          '<div class="shi_rcmd_cover">' + S.cover(it.cover) + '</div>' +
          '<h3>' + S.esc(it.title) + '</h3></a>';
      }).join('');
      S.$$('.shi_rcmd_card', box).forEach(S.fadeIn);
    }).catch(function (e) {
      box.innerHTML = '<p style="grid-column:1/-1;color:#9aa0aa;text-align:center;padding:20px">加载失败：' + S.esc(e.message) + '</p>';
    });
  }

  /* ========== 首页 Banner 轮播指示点 + 主操作按钮 ========== */
  function shiInitHomeExtra() {
    var dots = document.getElementById('shi_banner_dots');
    if (dots) {
      var idx = 0;
      setInterval(function () {
        idx = (idx + 1) % dots.children.length;
        S.$$('i', dots).forEach(function (d, i) { d.classList.toggle('on', i === idx); });
      }, 3200);
    }
    var btnImport = document.getElementById('shi_btn_import');
    if (btnImport) btnImport.addEventListener('click', function () {
      S.toast('已进入相册选择照片');
      setTimeout(function () { location.href = 'edit.html'; }, 650);
    });
    var btnCamera = document.getElementById('shi_btn_camera');
    if (btnCamera) btnCamera.addEventListener('click', function () {
      S.toast('正在打开相机…');
      setTimeout(function () { location.href = 'edit.html'; }, 650);
    });
  }

  /* ========== 接口 2~4：模板中心（分类接口 + 服务端分页/筛选 + 服务端搜索） ========== */
  function shiInitTemplates() {
    var grid = document.getElementById('shi_tpl_grid');
    if (!grid) return;
    var chips = document.getElementById('shi_tpl_chips');
    var pager = document.getElementById('shi_tpl_pager');
    var cate = '全部', page = 1, SIZE = 6, lastTotal = 1;
    var kw = (new URLSearchParams(location.search).get('kw') || '').trim();

    /* 分类标签（接口 4：GET /api/shi/categories）
       灵感页视觉对齐：显示文案改为截图的 热门/生活分享/AI玩法/live一下/拼图，
       data-cate 仍用真实分类值，保证筛选接口功能不变；"实用工具"一项隐藏以对齐截图 5 项。 */
    var CATE_LABEL = { '全部': '热门', '滤镜': '生活分享', '人像': 'AI玩法', '特效': 'live一下', '拼图': '拼图' };
    D.categories().then(function (cates) {
      var names = ['全部'].concat(cates.map(function (c) { return c.name; }));
      chips.innerHTML = names.filter(function (c) { return CATE_LABEL[c]; }).map(function (c) {
        var label = CATE_LABEL[c] || c;
        return '<button type="button" data-cate="' + S.esc(c) + '"' + (c === cate ? ' class="is_active"' : '') + '>' + S.esc(label) + '</button>';
      }).join('');
    });

    /* 顶部搜索框联动（接口 3：GET /api/shi/templates/search） */
    S.searchHandler = function (kwNew) {
      kw = kwNew;
      page = 1;
      load();
    };

    /* 模板列表（接口 2：GET /api/shi/templates?page&size&cate） */
    function load() {
      renderSkeleton(grid, 4);
      var req = kw
        ? D.templateSearch(kw, page, SIZE)
        : D.templates({ page: page, size: SIZE, cate: cate === '全部' ? '' : cate });
      req.then(function (r) {
        render(r, kw ? ('搜索“' + kw + '”：共 ' + r.total + ' 条结果') : '');
      }).catch(function (e) {
        grid.innerHTML = '<p style="grid-column:1/-1;color:#9aa0aa;text-align:center;padding:24px 0">加载失败：' + S.esc(e.message) + '</p>';
      });
    }

    chips.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      S.$$('button', chips).forEach(function (x) { x.classList.remove('is_active'); });
      b.classList.add('is_active');
      cate = b.getAttribute('data-cate');
      page = 1;
      if (kw) { kw = ''; history.replaceState(null, '', 'templates.html'); } // 选分类即退出搜索态
      load();
      S.toast('已筛选：' + cate);
    });

    pager.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || b.disabled) return;
      var v = b.getAttribute('data-p');
      if (v === 'prev') page = Math.max(1, page - 1);
      else if (v === 'next') page = Math.min(lastTotal, page + 1);
      else page = parseInt(v, 10);
      load();
      grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    function render(r, hint) {
      var data = r.list || [];
      var totalPage = Math.max(1, Math.ceil((r.total || 0) / r.size));
      lastTotal = totalPage;
      if (page > totalPage) page = totalPage;
      var countEl = document.getElementById('shi_tpl_count');
      if (countEl) countEl.textContent = '共 ' + r.total + ' 款 · 每页 ' + r.size + ' 款';
      if (!data.length) {
        grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#9aa0aa;padding:24px 0">' +
          (hint ? S.esc(hint) : '该分类暂无模板') + '</p>';
        pager.innerHTML = '';
        return;
      }
      /* 灵感页双列瀑布流卡片：封面 + 标题 + 作者头像 + 点赞（数据仍来自真实接口）
         热门页前 4 张用本地作品照片并套用截图文案，其余分类/分页延续 SVG 封面兜底，
         保证课程“封面由代码绘制、不依赖网络图片”的要求与外部视觉对齐两者兼顾。 */
      var SHOT_NAMES  = ['富士NN滤镜', '我的暗黑系写真出炉啦', '简约·高级感plog', '韩系低饱和', '胶片氛围感', '城市日落胶片'];
      var SHOT_AUTHORS = ['小植瓶记', '非人机', '芝士小渔', 'Jasyynne_', '光影小鹿', '夜行摄影'];
      var SHOT_LIKES   = ['赞', '赞', '203', '99', '1.2万', '8765'];
      var useShot = (cate === '全部' && !kw && page === 1);
      grid.innerHTML = data.map(function (it, idx) {
        var isShot = useShot && idx < 6;
        var author = isShot ? SHOT_AUTHORS[idx] : (it.author || '醒图用户');
        var initial = author.charAt(0);
        var likes = isShot ? SHOT_LIKES[idx] : (it.use_count ? S.fmtShort(it.use_count) : '赞');
        var title = isShot ? SHOT_NAMES[idx] : it.name;
        var coverHtml = isShot
          ? '<img src="img/shi_insight_' + (idx + 1) + '.jpg" alt="' + S.esc(title) + '">'
          : S.cover(it.cover);
        return '<a class="shi_insight_card" href="detail.html?id=' + it.id + '">' +
          '<div class="shi_insight_cover">' + coverHtml + '</div>' +
          '<h3 class="shi_insight_title">' + S.esc(title) + '</h3>' +
          '<div class="shi_insight_meta">' +
            '<span class="shi_insight_avatar shi_av_' + (idx % 5) + '">' + S.esc(initial) + '</span>' +
            '<span class="shi_insight_author">' + S.esc(author) + '</span>' +
            '<span class="shi_insight_like">' + S.icon('heart') + likes + '</span>' +
          '</div></a>';
      }).join('');
      S.$$('.shi_insight_card', grid).forEach(S.fadeIn);
      if (hint) S.toast(hint);

      var ph = '<button type="button" data-p="prev"' + (page === 1 ? ' disabled' : '') + '>‹</button>';
      for (var i = 1; i <= totalPage; i++) {
        ph += '<button type="button" data-p="' + i + '"' + (i === page ? ' class="is_active"' : '') + '>' + i + '</button>';
      }
      ph += '<button type="button" data-p="next"' + (page === totalPage ? ' disabled' : '') + '>›</button>';
      pager.innerHTML = ph;
      pager.className = 'shi_pager';
    }

    load();
  }

  /* ========== 接口 3：我的作品列表 ========== */
  function shiInitWorks() {
    var box = document.getElementById('shi_work_list');
    if (!box) return;
    box.innerHTML = '<div class="shi_skeleton" style="height:72px;margin-bottom:10px"></div>'.repeat(3);
    D.fetch('shiWorks').then(function (list) {
      box.innerHTML = list.map(function (w) {
        var cls = w.status === '已导出' ? 'shi_badge' : 'shi_badge shi_badge_gray';
        return '<a class="shi_list_item" href="detail.html?id=101">' +
          '<div class="shi_list_thumb">' + S.cover(w.cover) + '</div>' +
          '<div class="shi_list_main"><h3>' + S.esc(w.title) + '</h3>' +
          '<p>' + S.esc(w.updated) + ' · ' + S.esc(w.size) + '</p></div>' +
          '<div class="shi_list_right"><span class="' + cls + '">' + S.esc(w.status) + '</span></div></a>';
      }).join('');
      var n = document.getElementById('shi_work_count');
      if (n) S.countUp(n, list.length);
    });
  }

  /* ========== 接口 4：后台统计看板 + 接口 16~27：管理后台 CRUD（3 实体 × 列表/新增/编辑/删除，token 鉴权） ========== */
  function shiInitDashboard() {
    var seg = document.getElementById('shi_admin_seg');
    if (!seg) return;
    var guard = document.getElementById('shi_admin_guard');
    var mgrWrap = document.getElementById('shi_mgr_wrap');
    var statGrid = document.getElementById('shi_stat_grid');

    /* 管理员退出登录：注销 token + 清除本地登录态 + 回登录页 */
    var logoutBtn = document.getElementById('shi_admin_logout');
    if (logoutBtn) logoutBtn.addEventListener('click', function () {
      try {
        D.request('/api/shi/user/logout', null, { method: 'POST', headers: S.auth.headers() });
      } catch (e) {}
      S.auth.clear();
      S.toast && S.toast('已退出管理员登录');
      setTimeout(function () { location.href = 'login.html'; }, 500);
    });

    /* 页面级登录拦截：未登录 → 隐藏全部内容，只显示"去登录"引导 */
    function setGuard(on) {
      guard.style.display = on ? 'block' : 'none';
      seg.style.display = on ? 'none' : '';
      if (statGrid) statGrid.style.display = on ? 'none' : '';
      S.$$('main .shi_panel').forEach(function (p) { p.style.display = on ? 'none' : ''; });
    }
    /* 双身份隔离：仅管理员可进入后台（普通用户/游客一律拦截） */
    if (!S.auth.isLogin() || !S.auth.isAdmin()) { setGuard(true); return; }

    D.fetch('shiDashboard').then(function (d) {
      /* ECharts 实例收集（用于窗口 resize 自适应） */
      var charts = [];
      /* 统计卡片（大数用"万"简写，避免手机窄卡截断） */
      var cards = [
        { label: '累计用户', short: true, value: d.totalUsers, icon: 'users', foot: '<span class="shi_up">↑ 8.6%</span> 较上月' },
        { label: '今日活跃', short: true, value: d.todayActive, icon: 'sparkle', foot: '<span class="shi_up">↑ 12.4%</span> 较昨日' },
        { label: '作品总数', short: true, value: d.totalWorks, icon: 'image', foot: '<span class="shi_up">↑ 5.1%</span> 较上周' },
        { label: '上线模板', short: false, value: d.totalTemplates, icon: 'grid', foot: '<span class="shi_down">↓ 1.2%</span> 较上周' }
      ];
      document.getElementById('shi_stat_grid').innerHTML = cards.map(function (c) {
        return '<div class="shi_stat_card"><div class="shi_stat_label">' + c.label + '</div>' +
          '<div class="shi_stat_value">' + (c.short ? S.fmtShort(c.value) : c.value) + '</div>' +
          '<div class="shi_stat_icon">' + S.icon(c.icon) + '</div>' +
          '<div class="shi_stat_foot">' + c.foot + '</div></div>';
      }).join('');

      /* 近 7 天活跃趋势（ECharts 折线图，数据来自 GET /api/shi/dashboard 的 weekTrend） */
      var weekChart = echarts.init(document.getElementById('shi_week_chart'));
      weekChart.setOption({
        grid: { left: 40, right: 16, top: 26, bottom: 24 },
        tooltip: { trigger: 'axis', confine: true },
        xAxis: {
          type: 'category', data: d.weekLabels, boundaryGap: false,
          axisLine: { lineStyle: { color: '#e8eaef' } }, axisTick: { show: false },
          axisLabel: { color: '#5b6068', fontSize: 10 }
        },
        yAxis: {
          type: 'value', splitLine: { lineStyle: { color: '#f1f2f6' } },
          axisLabel: { color: '#9aa0aa', fontSize: 10 }
        },
        series: [{
          name: '活跃人数', type: 'line', data: d.weekTrend, smooth: true,
          symbol: 'circle', symbolSize: 6,
          itemStyle: { color: '#ff6b35' }, lineStyle: { width: 2.5, color: '#ff6b35' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(255,107,53,.28)' },
              { offset: 1, color: 'rgba(255,107,53,0)' }
            ])
          }
        }]
      });
      charts.push(weekChart);

      /* 排名条（入场动画） */
      var rank = document.getElementById('shi_rank_list');
      rank.innerHTML = d.categoryRank.map(function (r) {
        return '<li class="shi_rank_row"><span class="shi_rank_no"></span>' +
          '<span class="shi_rank_name">' + S.esc(r.name) + '</span>' +
          '<span class="shi_rank_bar"><i style="width:0"></i></span>' +
          '<span class="shi_rank_val">' + S.fmtNum(r.count) + '</span></li>';
      }).join('');
      S.$$('.shi_rank_no', rank).forEach(function (el, i) { el.textContent = i + 1; });
      setTimeout(function () {
        S.$$('.shi_rank_bar i', rank).forEach(function (bar, i) { bar.style.width = d.categoryRank[i].percent + '%'; });
      }, 150);

      /* 分类使用占比（ECharts 环形图，数据来自 /api/shi/dashboard 的 categoryRank 聚合） */
      var donut = echarts.init(document.getElementById('shi_donut_chart'));
      donut.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} 次 ({d}%)', confine: true },
        legend: {
          bottom: 0, itemWidth: 10, itemHeight: 10, icon: 'roundRect',
          textStyle: { fontSize: 10, color: '#5b6068' }
        },
        color: ['#ff6b35', '#f5520c', '#ffa06b', '#69b3ff', '#9d7bff'],
        series: [{
          name: '分类使用占比', type: 'pie', radius: ['40%', '66%'], center: ['50%', '42%'],
          label: { show: false }, itemStyle: { borderColor: '#fff', borderWidth: 2 },
          emphasis: { scaleSize: 4 },
          data: d.categoryRank.map(function (r) { return { name: r.name, value: r.count }; })
        }]
      });
      charts.push(donut);

      /* 窗口尺寸变化时图表自适应 */
      window.addEventListener('resize', function () {
        charts.forEach(function (c) { c.resize(); });
      });

      /* 数据表格 */
      var tb = document.getElementById('shi_admin_table');
      tb.innerHTML = d.categoryRank.map(function (r, i) {
        return '<tr><td>' + (i + 1) + '</td><td>' + S.esc(r.name) + '</td>' +
          '<td>' + S.fmtNum(r.count) + '</td>' +
          '<td><span class="shi_badge' + (r.percent > 55 ? '' : ' shi_badge_gray') + '">' + (r.percent > 55 ? '热门' : '常规') + '</span></td></tr>';
      }).join('');
    });

    /* ---------- 分段切换：概览 / 三个实体的管理视图 ---------- */
    var CFG = {
      templates: {
        title: '模板管理', api: '/api/shi/admin/templates', searchPh: '搜索名称 / 分类 / 创作者',
        cols: [['id', 'ID'], ['name', '模板名'], ['category', '分类'], ['use_count', '使用量', 'short'], ['author', '创作者']],
        fields: [
          { k: 'name', label: '模板名', req: 1 },
          { k: 'category', label: '分类', req: 1, ph: '滤镜 / 人像 / 特效 / 拼图 / 实用工具' },
          { k: 'use_count', label: '使用量', type: 'number' },
          { k: 'cover', label: '封面 key', ph: 'tpl1 ~ tpl10' },
          { k: 'author', label: '创作者', ph: '官方模板库' },
          { k: 'description', label: '简介', type: 'textarea' },
          { k: 'tips', label: '适用场景', ph: '旅行记录 / 街拍' }
        ]
      },
      works: {
        title: '作品管理', api: '/api/shi/admin/works', searchPh: '搜索作品名 / 状态',
        cols: [['id', 'ID'], ['title', '作品名'], ['updated', '更新时间'], ['size', '大小'], ['status', '状态']],
        fields: [
          { k: 'title', label: '作品名', req: 1 },
          { k: 'updated', label: '更新时间', type: 'date' },
          { k: 'size', label: '文件大小', ph: '3.2MB' },
          { k: 'status', label: '状态', ph: '已导出 / 草稿' },
          { k: 'cover', label: '封面 key', ph: 'work1 ~ work5' }
        ]
      },
      articles: {
        title: '教程管理', api: '/api/shi/admin/articles', searchPh: '搜索标题 / 分类',
        cols: [['id', 'ID'], ['title', '教程标题'], ['date', '发布日期'], ['views', '阅读量', 'short'], ['cate', '分类']],
        fields: [
          { k: 'title', label: '教程标题', req: 1 },
          { k: 'date', label: '发布日期', type: 'date' },
          { k: 'views', label: '阅读量', type: 'number' },
          { k: 'cate', label: '分类', ph: '入门教程 / 进阶技巧 / 效率工具' }
        ]
      }
    };
    var st = { ent: null, page: 1, kw: '', size: 5, lastTotal: 1 };

    function authFail(e) {
      S.auth.clear();
      setGuard(true);
      S.toast(e.message || '登录已过期，请重新登录');
    }

    /* 列表加载（含搜索 + 分页，携带 token；401 自动切回拦截页） */
    function loadMgr() {
      var cfg = CFG[st.ent];
      var tbody = document.getElementById('shi_mgr_tbody');
      tbody.innerHTML = '<tr><td colspan="' + (cfg.cols.length + 1) + '" style="text-align:center;color:#9aa0aa;padding:16px 0">加载中…</td></tr>';
      console.log('[admin-ui] GET', cfg.api, 'page=' + st.page, 'kw=' + st.kw);
      D.request(cfg.api, { page: st.page, size: st.size, kw: st.kw }, { headers: S.auth.headers() })
        .then(function (r) {
          document.getElementById('shi_mgr_title').textContent = cfg.title;
          document.getElementById('shi_mgr_total').textContent = '共 ' + r.total + ' 条';
          var thead = document.getElementById('shi_mgr_thead');
          thead.innerHTML = cfg.cols.map(function (c) { return '<th>' + c[1] + '</th>'; }).join('') + '<th style="width:96px">操作</th>';
          if (!r.list.length) {
            tbody.innerHTML = '<tr><td colspan="' + (cfg.cols.length + 1) + '" style="text-align:center;color:#9aa0aa;padding:16px 0">暂无数据</td></tr>';
          } else {
            tbody.innerHTML = r.list.map(function (row) {
              var tds = cfg.cols.map(function (c) {
                var v = row[c[0]];
                if (c[2] === 'short') v = S.fmtShort(v);
                return '<td>' + S.esc(v == null || v === '' ? '-' : v) + '</td>';
              }).join('');
              return '<tr>' + tds +
                '<td><div class="shi_mgr_act">' +
                '<button type="button" class="shi_edit" data-id="' + row.id + '">编辑</button>' +
                '<button type="button" class="shi_del" data-id="' + row.id + '">删除</button>' +
                '</div></td></tr>';
            }).join('');
          }
          /* 分页条 */
          st.lastTotal = Math.max(1, Math.ceil(r.total / r.size));
          if (st.page > st.lastTotal) st.page = st.lastTotal;
          var ph = '<button type="button" data-p="prev"' + (st.page === 1 ? ' disabled' : '') + '>‹</button>';
          for (var i = 1; i <= st.lastTotal; i++) ph += '<button type="button" data-p="' + i + '"' + (i === st.page ? ' class="is_active"' : '') + '>' + i + '</button>';
          ph += '<button type="button" data-p="next"' + (st.page === st.lastTotal ? ' disabled' : '') + '>›</button>';
          document.getElementById('shi_mgr_pager').innerHTML = ph;
        })
        .catch(function (e) {
          if ((e.message || '').indexOf('登录') >= 0) return authFail(e);
          S.toast(e.message);
        });
    }

    function switchView(view) {
      st.view = view;
      S.$$('main .shi_panel').forEach(function (p) { p.style.display = view === 'overview' ? '' : 'none'; });
      if (statGrid) statGrid.style.display = view === 'overview' ? '' : 'none';
      mgrWrap.style.display = view === 'overview' ? 'none' : '';
      if (view !== 'overview') {
        st.ent = view; st.page = 1; st.kw = '';
        document.getElementById('shi_mgr_kw').value = '';
        document.getElementById('shi_mgr_kw').placeholder = CFG[view].searchPh;
        loadMgr();
      }
    }

    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      S.$$('button', seg).forEach(function (x) { x.classList.remove('is_active'); });
      b.classList.add('is_active');
      switchView(b.getAttribute('data-view'));
    });

    /* 搜索（防抖）+ 分页点击 */
    document.getElementById('shi_mgr_kw').addEventListener('input', S.debounce(function () {
      st.kw = document.getElementById('shi_mgr_kw').value.trim();
      st.page = 1;
      loadMgr();
    }, 400));
    document.getElementById('shi_mgr_pager').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || b.disabled) return;
      var v = b.getAttribute('data-p');
      if (v === 'prev') st.page = Math.max(1, st.page - 1);
      else if (v === 'next') st.page = Math.min(st.lastTotal, st.page + 1);
      else st.page = parseInt(v, 10);
      loadMgr();
    });

    /* 新增/编辑弹窗 */
    var modal = document.getElementById('shi_mgr_modal');
    function openModal(ent, row) {
      var cfg = CFG[ent];
      document.getElementById('shi_modal_title').textContent = (row ? '编辑' : '新增') + cfg.title.replace('管理', '');
      var form = document.getElementById('shi_modal_form');
      form.innerHTML = cfg.fields.map(function (f) {
        var val = row && row[f.k] != null ? row[f.k] : '';
        if (f.type === 'textarea') {
          return '<div class="shi_form_row"><label>' + f.label + (f.req ? ' <i>*</i>' : '') + '</label>' +
            '<textarea data-k="' + f.k + '" placeholder="' + (f.ph || '') + '">' + S.esc(val) + '</textarea></div>';
        }
        return '<div class="shi_form_row"><label>' + f.label + (f.req ? ' <i>*</i>' : '') + '</label>' +
          '<input type="' + (f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text') + '" data-k="' + f.k + '" value="' + S.esc(val) + '" placeholder="' + (f.ph || '') + '"></div>';
      }).join('') +
        '<button type="submit" class="shi_btn shi_btn_primary shi_btn_block">保 存</button>';
      modal.style.display = 'flex';
      form.onsubmit = function (e) {
        e.preventDefault();
        var body = {};
        S.$$('input[data-k],textarea[data-k]', form).forEach(function (el) { body[el.getAttribute('data-k')] = el.value; });
        var api = cfg.api + (row ? '/' + row.id : '');
        console.log('[admin-ui]', row ? 'PUT' : 'POST', api, JSON.stringify(body));
        D.request(api, null, { method: row ? 'PUT' : 'POST', headers: S.auth.headers(), body: body })
          .then(function () {
            S.toast((row ? '更新' : '新增') + '成功');
            modal.style.display = 'none';
            loadMgr();
          })
          .catch(function (e2) {
            if ((e2.message || '').indexOf('登录') >= 0) return authFail(e2);
            S.toast(e2.message);
          });
      };
    }

    document.getElementById('shi_mgr_add').addEventListener('click', function () { openModal(st.ent, null); });
    document.getElementById('shi_modal_close').addEventListener('click', function () { modal.style.display = 'none'; });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.style.display = 'none'; });

    /* 编辑 / 删除（事件委托） */
    document.getElementById('shi_mgr_tbody').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var id = b.getAttribute('data-id');
      if (b.classList.contains('shi_edit')) {
        D.request(CFG[st.ent].api, { page: 1, size: 20, kw: '' }, { headers: S.auth.headers() })
          .then(function (r) {
            var row = r.list.filter(function (x) { return x.id == id; })[0];
            if (row) openModal(st.ent, row);
          });
      } else if (b.classList.contains('shi_del')) {
        if (!window.confirm('确定删除 ID ' + id + ' 这条记录吗？（不可恢复）')) return;
        console.log('[admin-ui] DELETE', CFG[st.ent].api + '/' + id);
        D.request(CFG[st.ent].api + '/' + id, null, { method: 'DELETE', headers: S.auth.headers() })
          .then(function () { S.toast('删除成功'); loadMgr(); })
          .catch(function (e2) {
            if ((e2.message || '').indexOf('登录') >= 0) return authFail(e2);
            S.toast(e2.message);
          });
      }
    });
  }

  /* ========== 接口 5~6：详情页（id>=100 走模板详情接口，否则走推荐作品详情接口） ========== */
  function shiInitDetail() {
    var wrap = document.getElementById('shi_detail_wrap');
    if (!wrap) return;
    var id = parseInt(new URLSearchParams(location.search).get('id'), 10) || 1;

    var req = id >= 100 ? D.templateDetail(id) : D.feedDetail(id);
    req.then(function (item) {
      var title = item.name || item.title;
      document.getElementById('shi_detail_title').textContent = title;
      document.getElementById('shi_detail_cover').innerHTML = S.cover(item.cover);
      document.getElementById('shi_detail_tag').textContent = item.tag || item.category;
      document.getElementById('shi_detail_author').textContent = item.author;
      document.getElementById('shi_detail_likes').textContent = S.fmtNum(item.likes || item.use_count);
      document.getElementById('shi_detail_id').textContent = item.id;
      document.getElementById('shi_crumb_title').textContent = title;
      document.title = title + ' - 醒图';

      /* 模板详情接口额外返回的字段：简介 + 适用场景（内容多于列表项） */
      var desc = document.getElementById('shi_detail_desc');
      if (desc && item.description) desc.textContent = item.description;
      var scene = document.getElementById('shi_detail_scene');
      if (scene) scene.textContent = item.tips || (item.tag ? item.tag + '主题作品' : '通用场景');

      /* 收藏按钮 */
      var fav = document.getElementById('shi_fav_btn');
      var faved = false;
      fav.addEventListener('click', function () {
        faved = !faved;
        fav.innerHTML = faved ? '已收藏 ♥' : '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M20.8 5.6a5.5 5.5 0 00-7.8 0L12 6.6l-1-1a5.5 5.5 0 00-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 000-7.8z"/></svg> 收藏';
        fav.classList.toggle('shi_btn_ghost', !faved);
        fav.classList.toggle('shi_btn_primary', faved);
        S.toast(faved ? '已加入我的收藏' : '已取消收藏');
      });
      document.getElementById('shi_use_btn').addEventListener('click', function () {
        location.href = 'edit.html?id=' + item.id;
      });
    });
  }

  /* ========== 详情页调色滑块 ========== */
  function shiInitSliders() {
    var sliders = S.$$('.shi_slider_row input[type="range"]');
    if (!sliders.length) return;
    sliders.forEach(function (s) {
      var out = s.parentNode.querySelector('output');
      function sync() {
        var p = ((s.value - s.min) / (s.max - s.min)) * 100;
        s.style.setProperty('--p', p + '%');
        if (out) out.textContent = s.value;
      }
      s.addEventListener('input', sync);
      sync();
    });
    var reset = document.getElementById('shi_reset_btn');
    if (reset) reset.addEventListener('click', function () {
      sliders.forEach(function (s) { s.value = 0; s.dispatchEvent(new Event('input')); });
      S.toast('参数已重置为默认值');
    });
  }

  /* ========== 接口 6：教程资讯 ========== */
  function shiInitArticles() {
    var box = document.getElementById('shi_article_list');
    if (!box) return;
    D.fetch('shiArticles').then(function (list) {
      box.innerHTML = list.map(function (a) {
        return '<a class="shi_list_item" href="javascript:void(0)">' +
          '<div class="shi_list_thumb" style="width:52px;height:52px;border-radius:12px;background:linear-gradient(135deg,#ffb08a,#f5520c);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-family:Consolas,monospace;font-size:14px">' + S.esc(a.cate.slice(0, 2)) + '</div>' +
          '<div class="shi_list_main"><h3>' + S.esc(a.title) + '</h3>' +
          '<p>' + S.esc(a.date) + ' · 阅读 ' + S.fmtShort(a.views) + '</p></div>' +
          '<div class="shi_list_right"><span class="shi_badge shi_badge_gray">' + S.esc(a.cate) + '</span></div></a>';
      }).join('');
      S.$$('.shi_list_item', box).forEach(S.fadeIn);
    });
  }

  /* ========== 接口 7：编辑器滤镜列表 ========== */
  function shiInitEditor() {
    var canvas = document.getElementById('shi_edit_canvas');
    if (!canvas) return;
    var box = document.getElementById('shi_filter_list');
    var cur = 'none';

    /* 画布初始图形 */
    function drawCanvas(filterId) {
      var hueMap = { none: '', film: 'sepia(.4) saturate(1.2)', cream: 'brightness(1.1) saturate(.85)', fresh: 'saturate(1.3) hue-rotate(8deg)', cyber: 'hue-rotate(280deg) saturate(1.6)', oil: 'contrast(1.25) saturate(1.35)' };
      canvas.innerHTML = '<div style="width:100%;max-width:300px;filter:' + (hueMap[filterId] || '') + ';transition:filter .35s">' + S.cover('home1', 'wave') + '</div>';
    }
    drawCanvas(cur);

    D.fetch('shiFilters').then(function (list) {
      box.innerHTML = list.map(function (f) {
        return '<button type="button" class="shi_filter_item' + (f.id === 'none' ? ' is_active' : '') + '" data-f="' + f.id + '">' +
          '<i style="filter:' + ({ film: 'sepia(.4)', cream: 'brightness(1.1) saturate(.85)', fresh: 'saturate(1.3) hue-rotate(8deg)', cyber: 'hue-rotate(280deg) saturate(1.6)', oil: 'contrast(1.25) saturate(1.35)' }[f.id] || '') + '">' +
          S.cover('home1', 'wave') + '</i><span>' + S.esc(f.name) + '</span></button>';
      }).join('');
    });

    box.addEventListener('click', function (e) {
      var b = e.target.closest('.shi_filter_item');
      if (!b) return;
      S.$$('.shi_filter_item', box).forEach(function (x) { x.classList.remove('is_active'); });
      b.classList.add('is_active');
      cur = b.getAttribute('data-f');
      drawCanvas(cur);
      S.toast('已应用滤镜：' + b.querySelector('span').textContent);
    });

    /* 编辑器工具页签 */
    var tabs = document.getElementById('shi_edit_tabs');
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      S.$$('button', tabs).forEach(function (x) { x.classList.remove('is_active'); });
      b.classList.add('is_active');
      S.toast('已切换到「' + b.getAttribute('data-tool') + '」面板');
    });

    /* 导出 */
    var exp = document.getElementById('shi_export_btn');
    if (exp) exp.addEventListener('click', function () {
      S.toast('正在导出高清图…（模拟导出）');
    });
  }

  /* ========== 接口 8：登录处理 ========== */
  /* ========== 接口 11：登录页（POST /api/shi/user/login，token 登录态保持） ========== */
  function shiInitLogin() {
    var form = document.getElementById('shi_login_form');
    if (!form) return;
    var hint = document.getElementById('shi_login_state');
    if (S.auth.isLogin() && hint) {
      var cu = S.auth.user();
      hint.textContent = '当前已登录：' + (cu ? cu.nickname : '') + '（重新登录将替换旧 token）';
    }

    /* 双身份切换（学号 24002120423 石子卉）：管理员用内置账号，普通用户用演示账号 */
    var ADMIN_PHONE = '13900000000', ADMIN_PWD = 'admin123456';
    var tabs = document.querySelectorAll('#shi_role_tabs button');
    var phoneEl = document.getElementById('shi_login_phone');
    var pwdEl = document.getElementById('shi_login_pwd');
    var titleEl = document.getElementById('shi_login_title');
    var tipEl = document.getElementById('shi_role_tip');
    var curRole = 'user';
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('is_active'); });
        tab.classList.add('is_active');
        curRole = tab.getAttribute('data-role');
        if (curRole === 'admin') {
          if (phoneEl) phoneEl.value = ADMIN_PHONE;
          if (pwdEl) pwdEl.value = ADMIN_PWD;
          if (titleEl) titleEl.textContent = '管理员登录';
          if (tipEl) tipEl.textContent = '管理员登录后仅可访问后台管理（PC 端），不可进行前台操作';
        } else {
          if (phoneEl) phoneEl.value = '';
          if (pwdEl) pwdEl.value = '';
          if (titleEl) titleEl.textContent = '手机号登录';
          if (tipEl) tipEl.textContent = '普通用户登录后仅可访问前台（修图 / 灵感 / 我的）';
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var phone = document.getElementById('shi_login_phone');
      var pwd = document.getElementById('shi_login_pwd');
      var okPhone = /^1[3-9]\d{9}$/.test(phone.value.trim());
      var okPwd = pwd.value.length >= 6;
      phone.closest('.shi_form_row').classList.toggle('shi_has_err', !okPhone);
      pwd.closest('.shi_form_row').classList.toggle('shi_has_err', !okPwd);
      if (!okPhone) { S.toast('请输入正确的 11 位手机号'); return; }
      if (!okPwd) { S.toast('密码至少 6 位'); return; }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      console.log('[auth] 登录请求:', phone.value.trim());
      D.request('/api/shi/user/login', null, { method: 'POST', body: { phone: phone.value.trim(), password: pwd.value } })
        .then(function (r) {
          S.auth.set(r.token, r.user); // token + 用户信息持久化，实现登录态保持
          console.log('[auth] 登录成功, token:', r.token.slice(0, 12) + '...');
          /* 双身份分流：管理员进后台（PC 端），普通用户进前台 */
          var isAdmin = r.user && r.user.role === 'admin';
          S.toast('登录成功，欢迎回来 ' + r.user.nickname);
          setTimeout(function () { location.href = isAdmin ? 'admin.html' : 'index.html'; }, 800);
        })
        .catch(function (e) {
          btn.disabled = false;
          pwd.closest('.shi_form_row').classList.add('shi_has_err');
          S.toast(e.message);
          console.warn('[auth] 登录失败:', e.message);
        });
    });
  }

  /* ========== 接口 12：注册页（POST /api/shi/user/register） ========== */
  function shiInitRegister() {
    var form = document.getElementById('shi_register_form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var phone = document.getElementById('shi_reg_phone');
      var nick = document.getElementById('shi_reg_nick');
      var pwd = document.getElementById('shi_reg_pwd');
      var pwd2 = document.getElementById('shi_reg_pwd2');
      var okPhone = /^1[3-9]\d{9}$/.test(phone.value.trim());
      var okNick = nick.value.trim().length >= 2 && nick.value.trim().length <= 12;
      var okPwd = pwd.value.length >= 6;
      var okPwd2 = pwd2.value === pwd.value;
      phone.closest('.shi_form_row').classList.toggle('shi_has_err', !okPhone);
      nick.closest('.shi_form_row').classList.toggle('shi_has_err', !okNick);
      pwd.closest('.shi_form_row').classList.toggle('shi_has_err', !okPwd);
      pwd2.closest('.shi_form_row').classList.toggle('shi_has_err', !okPwd2);
      if (!okPhone) { S.toast('请输入正确的 11 位手机号'); return; }
      if (!okNick) { S.toast('昵称需为 2-12 个字符'); return; }
      if (!okPwd) { S.toast('密码至少 6 位'); return; }
      if (!okPwd2) { S.toast('两次输入的密码不一致'); return; }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      console.log('[auth] 注册请求:', phone.value.trim(), nick.value.trim());
      D.request('/api/shi/user/register', null, {
        method: 'POST',
        body: { phone: phone.value.trim(), nickname: nick.value.trim(), password: pwd.value }
      })
        .then(function (r) {
          console.log('[auth] 注册成功:', r.phone);
          S.toast('注册成功，请登录');
          setTimeout(function () { location.href = 'login.html'; }, 900);
        })
        .catch(function (e) {
          btn.disabled = false;
          S.toast(e.message);
          console.warn('[auth] 注册失败:', e.message);
        });
    });
  }

  /* ========== 接口 13~15：我的页面（profile 获取/修改 + 登出，携带 token 鉴权） ========== */
  function shiInitProfile() {
    var form = document.getElementById('shi_profile_form');
    if (!form) return;
    var nick = document.getElementById('shi_pf_nick');
    var sign = document.getElementById('shi_pf_sign');
    var headName = document.getElementById('shi_pf_head_name');
    var headMeta = document.getElementById('shi_pf_head_meta');
    var avatar = document.getElementById('shi_pf_avatar');
    var btnLogout = document.getElementById('shi_btn_logout');

    function setGuest() {
      if (headName) headName.textContent = '未登录';
      if (headMeta) headMeta.textContent = '登录后可同步资料与作品';
      if (avatar) avatar.textContent = '未';
    }

    /* 设置分组开关 */
    S.$$('.shi_switch input').forEach(function (cb) {
      cb.addEventListener('change', function () {
        S.toast((cb.checked ? '已开启：' : '已关闭：') + cb.getAttribute('data-label'));
      });
    });

    if (!S.auth.isLogin()) { setGuest(); return; }

    /* 接口 13：GET /api/shi/user/profile（需携带 token，401 则回退游客态） */
    D.request('/api/shi/user/profile', null, { headers: S.auth.headers() })
      .then(function (u) {
        console.log('[auth] 用户信息:', u.nickname, u.phone);
        if (headName) headName.textContent = u.nickname;
        if (headMeta) headMeta.textContent = '昵称：' + u.nickname + ' · ' + u.phone;
        if (avatar) avatar.textContent = u.nickname.charAt(0);
        if (nick) nick.value = u.nickname;
        if (sign) sign.value = u.sign || '';

        /* 表单保存 → 接口 14：PUT /api/shi/user/profile */
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var row = nick.closest('.shi_form_row');
          if (nick.value.trim().length < 2) {
            row.classList.add('shi_has_err');
            S.toast('昵称至少 2 个字符');
            return;
          }
          row.classList.remove('shi_has_err');
          D.request('/api/shi/user/profile', null, {
            method: 'PUT',
            headers: S.auth.headers(),
            body: { nickname: nick.value.trim(), sign: sign ? sign.value.trim() : '' }
          })
            .then(function (r) {
              S.toast('资料已保存：' + r.nickname);
              if (headName) headName.textContent = r.nickname;
              if (headMeta) headMeta.textContent = '昵称：' + r.nickname + ' · ' + u.phone;
              if (avatar) avatar.textContent = r.nickname.charAt(0);
            })
            .catch(function (e2) { S.toast(e2.message); });
        });

        /* 接口 15：POST /api/shi/user/logout（注销 token） */
        if (btnLogout) {
          btnLogout.addEventListener('click', function (e) {
            e.preventDefault();
            D.request('/api/shi/user/logout', null, { method: 'POST', headers: S.auth.headers() })
              .then(function () {
                S.auth.clear();
                S.toast('已退出登录');
                setTimeout(function () { location.href = 'login.html'; }, 600);
              })
              .catch(function (e2) { S.toast(e2.message); });
          });
        }
      })
      .catch(function (e) {
        console.warn('[auth] 获取用户信息失败:', e.message);
        S.auth.clear();
        setGuest();
        S.toast('登录已过期，请重新登录');
      });

    /* 后台管理入口 cell */
    var adminCell = document.getElementById('shi_cell_admin');
    if (adminCell) adminCell.addEventListener('click', function () { location.href = 'admin.html'; });
  }

  /* ========== 页面入口 ========== */
  document.addEventListener('DOMContentLoaded', function () {
    S.initTabbar();
    S.initSearch();
    S.initToTop();
    shiInitHomeFeed();
    shiInitHomeExtra();
    shiInitTemplates();
    shiInitWorks();
    shiInitDashboard();
    shiInitDetail();
    shiInitSliders();
    shiInitArticles();
    shiInitEditor();
    shiInitLogin();
    shiInitRegister();
    shiInitProfile();
  });
})();
