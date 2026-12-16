// routes/data.js ------ 主业务数据接口（RESTful，统一响应 {code,msg,data}）
// 学号：24002120423  姓名：石子卉  时间：2026-12-05 ~ 2026-12-09
// 路径 A（真实后端 + MySQL）：列表 / 详情 / 搜索 / 分类 / 统计
const express = require('express');
const { pool } = require('../db');

const router = express.Router();

// 工具：分页参数校验
function pageArgs(q) {
  const page = Math.max(1, parseInt(q.page, 10) || 1);
  const size = Math.min(50, Math.max(1, parseInt(q.size, 10) || 10));
  return { page, size, offset: (page - 1) * size };
}

/* ---------- 1. 首页推荐作品流 ---------- */
// GET /api/shi/feed  列表
router.get('/feed', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, title, author, likes, tag, cover FROM shi_feed ORDER BY likes DESC');
    res.json({ code: 0, msg: 'ok', data: rows });
  } catch (e) { res.json({ code: 5101, msg: '查询失败：' + e.message, data: null }); }
});

// GET /api/shi/feed/:id  详情
router.get('/feed/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM shi_feed WHERE id = ?', [Number(req.params.id)]);
    if (!rows.length) return res.json({ code: 4, msg: '作品不存在', data: null });
    res.json({ code: 0, msg: 'ok', data: rows[0] });
  } catch (e) { res.json({ code: 5102, msg: '查询失败：' + e.message, data: null }); }
});

/* ---------- 2. 模板中心 ---------- */
// GET /api/shi/templates?page=1&size=10&cate=滤镜  分页列表
router.get('/templates', async (req, res) => {
  try {
    const { page, size, offset } = pageArgs(req.query);
    const cate = (req.query.cate || '').trim();
    const where = cate && cate !== '全部' ? 'WHERE category = ?' : '';
    const args = cate && cate !== '全部' ? [cate] : [];
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM shi_templates ${where}`, args);
    const [rows] = await pool.query(
      `SELECT id, name, category, use_count, cover, author FROM shi_templates ${where}
       ORDER BY use_count DESC LIMIT ? OFFSET ?`, args.concat([size, offset]));
    res.json({ code: 0, msg: 'ok', data: { total, page, size, list: rows } });
  } catch (e) { res.json({ code: 5103, msg: '查询失败：' + e.message, data: null }); }
});

// GET /api/shi/templates/search?kw=xx&page=1&size=10  关键词搜索（名称/分类/简介）
router.get('/templates/search', async (req, res) => {
  try {
    const { page, size, offset } = pageArgs(req.query);
    const kw = (req.query.kw || '').trim();
    if (!kw) return res.json({ code: 0, msg: 'ok', data: { total: 0, page, size, list: [] } });
    const like = '%' + kw + '%';
    const [[{ total }]] = await pool.query(
      'SELECT COUNT(*) AS total FROM shi_templates WHERE name LIKE ? OR category LIKE ? OR description LIKE ?',
      [like, like, like]);
    const [rows] = await pool.query(
      `SELECT id, name, category, use_count, cover, author FROM shi_templates
       WHERE name LIKE ? OR category LIKE ? OR description LIKE ?
       ORDER BY use_count DESC LIMIT ? OFFSET ?`,
      [like, like, like, size, offset]);
    res.json({ code: 0, msg: 'ok', data: { total, page, size, list: rows } });
  } catch (e) { res.json({ code: 5104, msg: '搜索失败：' + e.message, data: null }); }
});

// GET /api/shi/templates/:id  详情（含列表没有的 简介/适用场景 字段）
router.get('/templates/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, category, use_count, cover, author, description, tips, created_at FROM shi_templates WHERE id = ?',
      [Number(req.params.id)]);
    if (!rows.length) return res.json({ code: 5, msg: '模板不存在', data: null });
    res.json({ code: 0, msg: 'ok', data: rows[0] });
  } catch (e) { res.json({ code: 5105, msg: '查询失败：' + e.message, data: null }); }
});

/* ---------- 3. 分类 ---------- */
// GET /api/shi/categories  分类列表（栏目导航）
router.get('/categories', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name FROM shi_categories ORDER BY sort ASC');
    res.json({ code: 0, msg: 'ok', data: rows });
  } catch (e) { res.json({ code: 5106, msg: '查询失败：' + e.message, data: null }); }
});

/* ---------- 4. 我的作品 / 教程 / 滤镜 ---------- */
// GET /api/shi/works  我的作品列表
router.get('/works', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, title, updated, size, status, cover FROM shi_works ORDER BY updated DESC');
    res.json({ code: 0, msg: 'ok', data: rows });
  } catch (e) { res.json({ code: 5107, msg: '查询失败：' + e.message, data: null }); }
});

// GET /api/shi/articles  教程资讯列表
router.get('/articles', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, title, date, views, cate FROM shi_articles ORDER BY date DESC');
    res.json({ code: 0, msg: 'ok', data: rows });
  } catch (e) { res.json({ code: 5108, msg: '查询失败：' + e.message, data: null }); }
});

// GET /api/shi/filters  滤镜列表（编辑器）
router.get('/filters', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, css FROM shi_filters');
    res.json({ code: 0, msg: 'ok', data: rows });
  } catch (e) { res.json({ code: 5109, msg: '查询失败：' + e.message, data: null }); }
});

/* ---------- 5. 后台统计（仪表盘数据源） ---------- */
// GET /api/shi/dashboard  统计指标 + 分类排行（由 shi_templates 真实聚合）
router.get('/dashboard', async (req, res) => {
  try {
    // 仪表盘指标全部实时计算，保证后台展示的是库里最新的真实数据
    const [[{ totalUsers }]] = await pool.query('SELECT COUNT(*) AS totalUsers FROM shi_users');
    const [[{ todayActive }]] = await pool.query(
      "SELECT COUNT(*) AS todayActive FROM shi_tokens WHERE expires_at > NOW()");
    const [[{ totalWorks }]] = await pool.query('SELECT COUNT(*) AS totalWorks FROM shi_works');
    const [[{ totalTpl }]] = await pool.query('SELECT COUNT(*) AS totalTpl FROM shi_templates');

    // 周趋势：取最近 14 天 AI 问答消息数（hh 真实使用量）
    const [trend] = await pool.query(
      `SELECT DATE(created_at) AS d, COUNT(*) AS c FROM shi_chat_messages
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
       GROUP BY DATE(created_at)`);
    const days = [], labels = [];
    const fmt = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      days.push(fmt(d));
      labels.push((d.getMonth() + 1) + '-' + d.getDate());
    }
    const trendMap = {};
    trend.forEach(r => { trendMap[fmt(r.d)] = Number(r.c); });

    const [rank] = await pool.query(
      `SELECT category AS name, SUM(use_count) AS count FROM shi_templates
       GROUP BY category ORDER BY count DESC LIMIT 5`);
    const max = rank.length ? rank[0].count : 1;
    const categoryRank = rank.map(r => ({
      name: r.name, count: Number(r.count), percent: Math.round(r.count / max * 100)
    }));
    res.json({
      code: 0, msg: 'ok',
      data: {
        totalUsers: totalUsers,
        todayActive: todayActive,
        totalWorks: totalWorks,
        totalTemplates: totalTpl,
        weekTrend: days.map(k => trendMap[k] || 0),
        weekLabels: labels,
        categoryRank: categoryRank
      }
    });
  } catch (e) { res.json({ code: 5110, msg: '查询失败：' + e.message, data: null }); }
});

module.exports = router;
