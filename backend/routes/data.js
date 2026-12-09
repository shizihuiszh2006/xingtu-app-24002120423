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
    const [stats] = await pool.query('SELECT metric, value FROM shi_stats');
    const m = {};
    stats.forEach(r => { m[r.metric] = r.value; });
    const [rank] = await pool.query(
      `SELECT category AS name, SUM(use_count) AS count FROM shi_templates
       GROUP BY category ORDER BY count DESC LIMIT 5`);
    const [[{ totalTpl }]] = await pool.query('SELECT COUNT(*) AS totalTpl FROM shi_templates');
    const max = rank.length ? rank[0].count : 1;
    const categoryRank = rank.map(r => ({
      name: r.name, count: Number(r.count), percent: Math.round(r.count / max * 100)
    }));
    res.json({
      code: 0, msg: 'ok',
      data: {
        totalUsers: Number(m.total_users || 0),
        todayActive: Number(m.today_active || 0),
        totalWorks: Number(m.total_works || 0),
        totalTemplates: totalTpl,
        weekTrend: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map(k => Number(m[k] || 0)),
        weekLabels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        categoryRank: categoryRank
      }
    });
  } catch (e) { res.json({ code: 5110, msg: '查询失败：' + e.message, data: null }); }
});

module.exports = router;
