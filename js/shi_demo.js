// js/shi_demo.js —— GitHub Pages 静态演示层（仅外网域名生效，本地 8423 完整功能不受影响）
// 学号：24002120423  姓名：石子卉  时间：2026-12-05 ~ 2026-12-11
// 说明：Express + MySQL + LLM 后端无法托管在静态 Pages 上。本文件在非 localhost 域名下
//       拦截 /api/ 请求，返回与 backend/seed.js 一致的内置数据，保证页面结构与交互可预览；
//       涉及真实数据库与 LLM 的能力（上传解析/RAG 问答）会给出"请本地运行"提示。
(function (global) {
  'use strict';

  var isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (isLocal) return; // 本地环境：完全走真实后端，本文件不介入

  /* ================= 内置演示数据（与 backend/seed.js 一致） ================= */
  var FEED = [
    { id: 1, title: '春日氛围感人像调色', author: '光影小鹿', likes: 12840, tag: '调色', cover: 'home1' },
    { id: 2, title: '一键磨皮·自然裸妆教程', author: '修图研究所', likes: 9632, tag: '人像', cover: 'home2' },
    { id: 3, title: '胶片风滤镜参数全公开', author: '胶片日记', likes: 7415, tag: '滤镜', cover: 'home3' },
    { id: 4, title: '夜景人像这样修才高级', author: '夜行摄影', likes: 6288, tag: '夜景', cover: 'home4' },
    { id: 5, title: '证件照换底色保姆级教程', author: '办公小能手', likes: 5103, tag: '实用', cover: 'home5' },
    { id: 6, title: '夏日清爽清新色调', author: '柠檬汽水', likes: 4890, tag: '调色', cover: 'home6' }
  ];
  var TEMPLATES = [
    { id: 101, name: '胶片复古', category: '滤镜', use_count: 88210, cover: 'tpl1', author: '胶片日记', description: '模拟柯达胶片的颗粒感与暖调偏色，高光泛黄、阴影偏青，适合旅行与街拍照片，一键即可还原胶片时代的氛围。', tips: '旅行记录 / 街拍 / 复古写真' },
    { id: 102, name: '奶油质感', category: '滤镜', use_count: 65120, cover: 'tpl2', author: '修图研究所', description: '降低对比度并提亮中间调，整体呈现奶油般的柔滑质感，特别适合美食、静物与室内人像。', tips: '美食拍摄 / 静物 / 室内人像' },
    { id: 103, name: '极简白底证件照', category: '实用工具', use_count: 120400, cover: 'tpl3', author: '官方模板库', description: '智能识别背景并替换为标准白底，自动裁切一寸/二寸比例，支持微调曝光保证面部均匀。', tips: '证件照 / 简历照片 / 签证照' },
    { id: 104, name: '日系小清新', category: '滤镜', use_count: 52330, cover: 'tpl4', author: '柠檬汽水', description: '偏青绿的冷调与轻微过曝，营造日系写真的通透感，建议搭配低饱和调色使用。', tips: '日常记录 / 校园写真 / 郊游' },
    { id: 105, name: '赛博朋克霓虹', category: '特效', use_count: 41200, cover: 'tpl5', author: '夜行摄影', description: '高饱和紫青撞色叠加霓虹光晕，暗部提亮并加轻微色偏，让夜景照片瞬间拥有未来感。', tips: '夜景 / 城市地标 / 演唱会' },
    { id: 106, name: '人像精修套装', category: '人像', use_count: 97760, cover: 'tpl6', author: '修图研究所', description: '包含磨皮、瘦脸、大眼、美白四步精修流程，参数已按亚洲人肤色调校，可逐项微调强度。', tips: '人像写真 / 自拍精修 / 证件照' },
    { id: 107, name: '老照片修复', category: '实用工具', use_count: 38870, cover: 'tpl7', author: '光影小鹿', description: 'AI 增强分辨率并修复折痕划痕，自动还原褪色区域的色彩，让老照片重获新生。', tips: '家庭老照片 / 纪念照 / 历史资料' },
    { id: 108, name: '油画艺术风', category: '特效', use_count: 29450, cover: 'tpl8', author: '胶片日记', description: '将照片转为厚涂油画笔触效果，边缘保留主体轮廓，色彩层次接近印象派画风。', tips: '风景照 / 宠物照 / 创意头像' },
    { id: 109, name: '九宫格拼图', category: '拼图', use_count: 71230, cover: 'tpl9', author: '官方模板库', description: '九张照片按经典九宫格排布，支持单格替换与整体边距调节，导出即为标准社交尺寸。', tips: '社交媒体 / 探店合集 / 周记' },
    { id: 110, name: '海报边框', category: '拼图', use_count: 33910, cover: 'tpl10', author: '办公小能手', description: '内置 12 款电影感海报边框，自动留白排布标题区域，适合制作封面与节日海报。', tips: '封面图 / 海报 / 节日祝福' }
  ];
  var WORKS = [
    { id: 201, title: '毕业照精修', updated: '2026-09-28', size: '3.2MB', status: '已导出', cover: 'work1' },
    { id: 202, title: '旅行vlog封面', updated: '2026-09-25', size: '2.8MB', status: '草稿', cover: 'work2' },
    { id: 203, title: '证件照-蓝底', updated: '2026-09-20', size: '1.1MB', status: '已导出', cover: 'work3' },
    { id: 204, title: '美食探店九宫格', updated: '2026-09-15', size: '5.6MB', status: '已导出', cover: 'work4' },
    { id: 205, title: '老照片修复-全家福', updated: '2026-09-08', size: '4.3MB', status: '草稿', cover: 'work5' }
  ];
  var ARTICLES = [
    { id: 301, title: '新手必看：醒图五大核心功能详解', date: '2026-09-30', views: 15200, cate: '入门教程' },
    { id: 302, title: '如何用醒图做出杂志封面质感', date: '2026-09-27', views: 9830, cate: '进阶技巧' },
    { id: 303, title: '批量修图效率提升指南', date: '2026-09-24', views: 7660, cate: '效率工具' },
    { id: 304, title: '色彩理论基础与人像调色', date: '2026-09-20', views: 6410, cate: '进阶技巧' },
    { id: 305, title: '证件照一键换底色的正确姿势', date: '2026-09-16', views: 11240, cate: '实用功能' }
  ];
  var FILTERS = [
    { id: 'none', name: '原图', css: '' },
    { id: 'film', name: '胶片', css: 'sepia(.4) saturate(1.2)' },
    { id: 'cream', name: '奶油', css: 'brightness(1.1) saturate(.85)' },
    { id: 'fresh', name: '清新', css: 'saturate(1.3) hue-rotate(8deg)' },
    { id: 'cyber', name: '赛博', css: 'hue-rotate(280deg) saturate(1.6)' },
    { id: 'oil', name: '油画', css: 'contrast(1.25) saturate(1.35)' }
  ];
  var CATEGORIES = [
    { name: '滤镜', sort: 1 }, { name: '人像', sort: 2 }, { name: '特效', sort: 3 },
    { name: '拼图', sort: 4 }, { name: '实用工具', sort: 5 }
  ];
  var DASHBOARD = (function () {
    var sum = {};
    TEMPLATES.forEach(function (t) { sum[t.category] = (sum[t.category] || 0) + t.use_count; });
    var rank = Object.keys(sum).map(function (k) { return { name: k, count: sum[k] }; })
      .sort(function (a, b) { return b.count - a.count; });
    var max = rank.length ? rank[0].count : 1;
    rank.forEach(function (r) { r.percent = Math.round(r.count / max * 100); });
    return {
      totalUsers: 128450, todayActive: 23410, totalWorks: 876320, totalTemplates: TEMPLATES.length,
      weekLabels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      weekTrend: [12030, 14220, 13560, 16890, 18320, 21040, 23410],
      categoryRank: rank
    };
  })();

  /* ================= 演示用户 / 会话 / 后台改动（localStorage 持久化） ================= */
  function lsGet(k, def) { try { return JSON.parse(localStorage.getItem(k)) || def; } catch (e) { return def; } }
  function lsSet(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  var DEMO_USERS = [
    { phone: '13800002423', nickname: '石子卉', sign: '用镜头记录生活，用醒图留住色彩。', password: '123456' },
    { phone: '13900000001', nickname: '演示用户', sign: '醒图真好用！', password: '123456' },
    { phone: '13711112222', nickname: '测试小新', sign: '学习中…', password: '123456' }
  ];
  function usersAll() { return lsGet('shi_demo_users', DEMO_USERS); }
  function store() { return lsGet('shi_demo_admin', null) || { templates: TEMPLATES.slice(), works: WORKS.slice(), articles: ARTICLES.slice() }; }
  function saveStore(s) { lsSet('shi_demo_admin', s); }
  function nextId(arr) { return arr.reduce(function (m, x) { return Math.max(m, x.id); }, 100) + 1; }
  function tokenStr(headers) {
    var h = headers && (headers['Authorization'] || headers['authorization']) || '';
    var t = h.replace(/^Bearer\s+/i, '');
    var tokens = lsGet('shi_demo_tokens', []);
    return (t && tokens.indexOf(t) >= 0) ? t : '';
  }
  function userByToken(headers) {
    var t = tokenStr(headers);
    if (!t) return null;
    var phone = lsGet('shi_demo_tokenmap', {})[t];
    return usersAll().filter(function (x) { return x.phone === phone; })[0] || null;
  }
  function masked(phone) { return phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2'); }

  function paged(list, q) {
    var page = Math.max(1, parseInt(q.page || 1, 10)), size = Math.max(1, parseInt(q.size || 10, 10));
    return { total: list.length, page: page, size: size, list: list.slice((page - 1) * size, page * size) };
  }
  function ok(data) { return { code: 0, msg: 'ok', data: data }; }
  function resp(body, status, headers) {
    return new Response(JSON.stringify(body), {
      status: status || 200,
      headers: headers || { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  /* ================= /api/ 路由拦截 ================= */
  function parseUrl(u) {
    var q = {};
    var i = u.indexOf('?');
    if (i >= 0) {
      u.slice(i + 1).split('&').forEach(function (kv) {
        var p = kv.split('=');
        q[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' '));
      });
      u = u.slice(0, i);
    }
    return { path: u, q: q };
  }

  function handleApi(method, rawUrl, headers, body) {
    var u = parseUrl(rawUrl), p = u.path, q = u.q, m;
    var RESP_FALSE = Promise.resolve(resp({ code: 1, msg: '演示模式：该功能需本地启动后端体验（node server.js，端口 8423）' }));

    /* —— AI 问答 / 知识库：静态页用内置问答库模拟 RAG（本地后端才有真实大模型检索） —— */
    if (p.indexOf('/api/ai/') === 0) {
      if (p === '/api/ai/chat' && method === 'POST') {
        var FAQ = [
          { k: ['证件照', '白底', '蓝底', '一寸', '二寸'], a: '修证件照用「极简白底证件照」模板（模板中心可搜到）：智能识别背景换标准白底/蓝底，自动裁切一寸/二寸比例，再微调曝光保证面部均匀即可。' },
          { k: ['抠图', '抠出', '背景', '换底'], a: '智能抠图在修图页工具栏：导入照片 → 点「智能抠图」→ 自动识别人像/物体主体 → 可手动涂抹微调边缘 → 换背景或导出 PNG 透明底。' },
          { k: ['滤镜', '调色', '胶片', '复古', '风格'], a: '灵感页的模板按「滤镜/人像/特效/拼图」分类，点开任意模板（如「胶片复古11」）一键套用；修图页也支持 canvas 实时滤镜预览。' },
          { k: ['会员', 'vip', 'VIP', '收费', '价格'], a: '醒图会员可解锁 4K 高清导出、全部高级模板与批量修图；免费版日常修图（滤镜、抠图、拼图）完全够用。' },
          { k: ['拼图', '九宫格', '长图'], a: '首页点「拼图」进入：选 2~9 张照片 → 选模板布局（宫格/长图/自由）→ 调整间距圆角 → 导出分享。' },
          { k: ['闪退', '卡', '保存失败', '导出失败'], a: '导出失败一般是原图过大：先在设置里开启「导出画质优化」，或裁剪后再修；闪退可尝试清理缓存后重进。' },
          { k: ['批量', '多张'], a: '批量修图支持一次导入最多 30 张照片套用同一套调色参数：修图页 → 批量修图 → 选图 → 统一滤镜 → 逐张微调导出。' }
        ];
        var text = String(body && body.message || '');
        var hitFaq = null, bestHit = 0;
        FAQ.forEach(function (f) {
          var c = 0;
          f.k.forEach(function (kw) { if (text.indexOf(kw) >= 0) c++; });
          if (c > bestHit) { bestHit = c; hitFaq = f; }
        });
        var reply = hitFaq
          ? '**静态演示模式回答**（线上托管页内置问答库）\n\n' + hitFaq.a + '\n\n> 完整 RAG 知识库问答需本地启动后端体验：`cd backend && npm start` 后访问 http://localhost:8423'
          : '**静态演示模式**\n\n这个问题超出了线上内置问答库的范围。完整 AI 问答（RAG 知识库检索 + 七牛云大模型流式回答 + 引用来源）需本地启动后端：\n\n- `cd backend && npm start`\n- 访问 http://localhost:8423 打开首页即可体验\n\n线上我也能答这些：证件照、抠图、滤镜调色、拼图、批量修图、会员、导出失败';
        var tip = 'data: ' + JSON.stringify({ done: true, sources: [], reply: reply }) + '\n\n';
        return Promise.resolve(new Response(tip, { headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } }));
      }
      return RESP_FALSE;
    }
    if (p.indexOf('/api/kb/') === 0) return RESP_FALSE;

    /* —— 用户注册 / 登录 / 资料 —— */
    if (p === '/api/shi/user/register' && method === 'POST') {
      var users = usersAll();
      if (!/^1[3-9]\d{9}$/.test(body.phone || '')) return Promise.resolve(resp({ code: 1, msg: '手机号格式不正确' }));
      if (users.some(function (x) { return x.phone === body.phone; })) return Promise.resolve(resp({ code: 1, msg: '该手机号已注册' }));
      users.push({ phone: body.phone, nickname: body.nickname, sign: '', password: body.password });
      lsSet('shi_demo_users', users);
      return Promise.resolve(resp(ok({ phone: body.phone })));
    }
    if (p === '/api/shi/user/login' && method === 'POST') {
      /* 内置管理员账号（学号 24002120423 石子卉）：不入库，仅演示双身份分流 */
      var ADMIN_PHONE = '13900000000', ADMIN_PWD = 'admin123456';
      if (body.phone === ADMIN_PHONE && body.password === ADMIN_PWD) {
        var atk = 'demo-admin-' + Date.now().toString(36);
        var ats = lsGet('shi_demo_tokens', []); ats.push(atk); lsSet('shi_demo_tokens', ats);
        var atm = lsGet('shi_demo_tokenmap', {}); atm[atk] = ADMIN_PHONE; lsSet('shi_demo_tokenmap', atm);
        return Promise.resolve(resp(ok({ token: atk, user: { phone: masked(ADMIN_PHONE), nickname: '系统管理员', sign: '', role: 'admin' } })));
      }
      var hit = usersAll().filter(function (x) { return x.phone === body.phone && x.password === body.password; })[0];
      if (!hit) return Promise.resolve(resp({ code: 1, msg: '手机号或密码错误' }));
      var tk = 'demo-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      var tokens = lsGet('shi_demo_tokens', []); tokens.push(tk); lsSet('shi_demo_tokens', tokens);
      var tm = lsGet('shi_demo_tokenmap', {}); tm[tk] = hit.phone; lsSet('shi_demo_tokenmap', tm);
      return Promise.resolve(resp(ok({ token: tk, user: { phone: masked(hit.phone), nickname: hit.nickname, sign: hit.sign, role: 'user' } })));
    }
    if (p === '/api/shi/user/profile' && method === 'GET') {
      var cur = userByToken(headers);
      if (!cur) return Promise.resolve(resp({ code: 401, msg: '未登录或登录已过期' }, 401));
      return Promise.resolve(resp(ok({ phone: masked(cur.phone), nickname: cur.nickname, sign: cur.sign })));
    }
    if (p === '/api/shi/user/profile' && method === 'PUT') {
      var cur2 = userByToken(headers);
      if (!cur2) return Promise.resolve(resp({ code: 401, msg: '未登录或登录已过期' }, 401));
      var all = usersAll();
      var ui = all.map(function (x) { return x.phone; }).indexOf(cur2.phone);
      all[ui].nickname = body.nickname || all[ui].nickname;
      all[ui].sign = body.sign || '';
      lsSet('shi_demo_users', all);
      return Promise.resolve(resp(ok({ nickname: all[ui].nickname, sign: all[ui].sign })));
    }
    if (p === '/api/shi/user/logout' && method === 'POST') return Promise.resolve(resp(ok({ logout: true })));

    /* —— 业务数据（只读） —— */
    if (method === 'GET') {
      if (p === '/api/shi/feed') return Promise.resolve(resp(ok(FEED)));
      m = p.match(/^\/api\/shi\/feed\/(\d+)$/);
      if (m) return Promise.resolve(resp(ok(FEED.filter(function (x) { return x.id == m[1]; })[0])));
      if (p === '/api/shi/works') return Promise.resolve(resp(ok(WORKS)));
      if (p === '/api/shi/articles') return Promise.resolve(resp(ok(ARTICLES)));
      if (p === '/api/shi/filters') return Promise.resolve(resp(ok(FILTERS)));
      if (p === '/api/shi/categories') return Promise.resolve(resp(ok(CATEGORIES)));
      if (p === '/api/shi/dashboard') return Promise.resolve(resp(ok(DASHBOARD)));
      if (p === '/api/shi/templates/search') {
        var kw = (q.kw || '').trim();
        var hit2 = TEMPLATES.filter(function (t) {
          return (t.name + t.category + t.author).indexOf(kw) >= 0;
        });
        return Promise.resolve(resp(ok(paged(hit2, q))));
      }
      m = p.match(/^\/api\/shi\/templates\/(\d+)$/);
      if (m) {
        var td = TEMPLATES.filter(function (x) { return x.id == m[1]; })[0];
        if (!td) return Promise.resolve(resp({ code: 1, msg: '记录不存在' }));
        return Promise.resolve(resp(ok(Object.assign({ created_at: '2026-12-08T06:01:13.000Z' }, td))));
      }
      if (p === '/api/shi/templates') {
        var list = q.cate ? TEMPLATES.filter(function (t) { return t.category === q.cate; }) : TEMPLATES.slice();
        return Promise.resolve(resp(ok(paged(list, q))));
      }
    }

    /* —— 后台管理 CRUD（需演示 token；改动存 localStorage） —— */
    m = p.match(/^\/api\/shi\/admin\/(templates|works|articles)$/);
    if (m) {
      if (!tokenStr(headers)) return Promise.resolve(resp({ code: 401, msg: '未登录或登录已过期' }, 401));
      var ent = m[1], st = store();
      if (method === 'GET') {
        var kw2 = (q.kw || '').trim();
        var rows = !kw2 ? st[ent] : st[ent].filter(function (r) {
          return Object.keys(r).map(function (k) { return String(r[k]); }).join('|').indexOf(kw2) >= 0;
        });
        return Promise.resolve(resp(ok(paged(rows, q))));
      }
      if (method === 'POST') {
        var add = Object.assign({}, body); add.id = nextId(st[ent]);
        if (ent === 'templates' && add.use_count === undefined) add.use_count = 0;
        if (ent === 'articles' && add.views === undefined) add.views = 0;
        st[ent].unshift(add); saveStore(st);
        return Promise.resolve(resp(ok({ id: add.id })));
      }
    }
    m = p.match(/^\/api\/shi\/admin\/(templates|works|articles)\/(\d+)$/);
    if (m) {
      if (!tokenStr(headers)) return Promise.resolve(resp({ code: 401, msg: '未登录或登录已过期' }, 401));
      var ent2 = m[1], id2 = parseInt(m[2], 10), st2 = store();
      var idx = st2[ent2].map(function (r) { return r.id; }).indexOf(id2);
      if (idx < 0) return Promise.resolve(resp({ code: 1, msg: '记录不存在' }));
      if (method === 'PUT') { Object.assign(st2[ent2][idx], body); saveStore(st2); return Promise.resolve(resp(ok({ id: id2 }))); }
      if (method === 'DELETE') { st2[ent2].splice(idx, 1); saveStore(st2); return Promise.resolve(resp(ok({ id: id2 }))); }
    }
    return Promise.resolve(resp({ code: 1, msg: '演示模式：接口不可用（' + method + ' ' + rawUrl + '）' }));
  }

  /* ================= 劫持 fetch（仅 /api/ 路径） ================= */
  var rawFetch = global.fetch.bind(global);
  global.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var method = ((init && init.method) || 'GET').toUpperCase();
    if (url.indexOf('/api/') >= 0) {
      var body = {};
      if (init && init.body) { try { body = JSON.parse(init.body); } catch (e) { body = {}; } }
      return handleApi(method, url.replace(/^https?:\/\/[^/]+/, ''), (init && init.headers) || {}, body);
    }
    return rawFetch(input, init);
  };

  /* ================= 演示模式横幅 ================= */
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('div');
    b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#1d4265;color:#fff;' +
      'font:12px/1.4 "Microsoft YaHei",sans-serif;text-align:center;padding:5px 8px;';
    b.innerHTML = '当前为静态演示页（内置示例数据）。完整功能（真实数据库 / 登录 / 后台 / RAG 问答）请按 README 本地运行：<code>node server.js</code> → http://localhost:8423';
    document.body.appendChild(b);
    console.log('[shi_demo] 静态演示层已启用（数据与 backend/seed.js 一致）');
  });
})(window);
