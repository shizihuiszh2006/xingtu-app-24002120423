/**
 * 醒图 App 手机版仿站 —— 数据接口层（路径 A：真实后端 + MySQL）
 * 学号：24002120423  姓名：石子卉  时间：2026-12-05 ~ 2026-12-09
 * 说明：所有数据通过 Express 中间层（http://localhost:8423）访问 MySQL 数据库，
 *       统一响应 {code,msg,data}；本文件只做 HTTP 封装与字段适配，不再内置任何数据。
 */
(function (global) {
  'use strict';

  var API = global.SHI_LLM_API_BASE || ''; // 同域部署留空（Express 8423 托管）

  /**
   * request —— 统一请求封装：拼接参数、校验响应格式、统一错误
   * opts: { method, headers, body }（body 为对象时自动 JSON 序列化）
   * @returns {Promise<any>} data 字段
   */
  function request(path, params, opts) {
    opts = opts || {};
    var qs = '';
    if (params) {
      var parts = [];
      Object.keys(params).forEach(function (k) {
        if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
          parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
        }
      });
      qs = parts.length ? '?' + parts.join('&') : '';
    }
    var headers = opts.headers || {};
    if (opts.body) headers['Content-Type'] = 'application/json';
    return fetch(API + path + qs, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    })
      .then(function (res) { return res.json(); })
      .then(function (r) {
        if (r.code !== 0) throw new Error(r.msg || ('接口错误 code=' + r.code));
        return r.data;
      });
  }

  /* 缓存：同一数据表在一次会话内只请求一次 */
  var cache = {};

  /**
   * fetch —— 兼容旧调用方式的列表接口（shi_main.js 各页面使用）
   * @param {string} key 数据表名
   * @returns {Promise<Array|Object>}
   */
  function shiFetch(key) {
    var map = {
      shiFeed: '/api/shi/feed',
      shiWorks: '/api/shi/works',
      shiArticles: '/api/shi/articles',
      shiFilters: '/api/shi/filters',
      shiDashboard: '/api/shi/dashboard'
    };
    if (!map[key]) return Promise.reject(new Error('[ShiData] 未知数据表: ' + key));
    if (!cache[key]) cache[key] = request(map[key]);
    return cache[key];
  }

  /* ============ 新增：真实业务接口（列表/详情/搜索/分类） ============ */

  /** 模板分页列表 GET /api/shi/templates?page&size&cate -> {total,page,size,list} */
  function templates(params) {
    return request('/api/shi/templates', params);
  }

  /** 模板搜索 GET /api/shi/templates/search?kw&page&size -> {total,page,size,list} */
  function templateSearch(kw, page, size) {
    return request('/api/shi/templates/search', { kw: kw, page: page, size: size });
  }

  /** 模板详情 GET /api/shi/templates/:id -> 单条（含 description/tips） */
  function templateDetail(id) {
    return request('/api/shi/templates/' + encodeURIComponent(id));
  }

  /** 首页推荐作品详情 GET /api/shi/feed/:id */
  function feedDetail(id) {
    return request('/api/shi/feed/' + encodeURIComponent(id));
  }

  /** 模板分类列表 GET /api/shi/categories */
  function categories() {
    if (!cache.categories) cache.categories = request('/api/shi/categories');
    return cache.categories;
  }

  global.ShiData = {
    fetch: shiFetch,
    templates: templates,
    templateSearch: templateSearch,
    templateDetail: templateDetail,
    feedDetail: feedDetail,
    categories: categories,
    request: request
  };
})(window);
