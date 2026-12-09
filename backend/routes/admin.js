// routes/admin.js ------ 后台管理接口（3 个实体 × 列表/新增/编辑/删除，全部需登录，未登录返回 401）
// 学号：24002120423  姓名：石子卉  时间：2026-12-05 ~ 2026-12-09
// 实体：模板(shi_templates) / 我的作品(shi_works) / 教程资讯(shi_articles)
const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('./user');

const router = express.Router();

// 所有管理接口均需有效 token（未登录统一 401）
router.use(requireAuth);

// 分页参数
function pageArgs(q) {
  const page = Math.max(1, parseInt(q.page, 10) || 1);
  const size = Math.min(20, Math.max(1, parseInt(q.size, 10) || 6));
  return { page, size, offset: (page - 1) * size };
}
// 字段类型整理：int 转 Number，date 校验 YYYY-MM-DD
function coerce(type, v) {
  if (type === 'int') return Number(v) || 0;
  if (type === 'date') return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
  return String(v == null ? '' : v).trim().slice(0, 500);
}

/**
 * 实体 CRUD 工厂
 * cfg: { name, table, search:[列...], order, fields:{列: {type, req}}, required:[列...] }
 */
function makeCrud(cfg) {
  // GET 列表：?page&size&kw（kw 对 search 列做 LIKE 模糊搜索）
  router.get('/' + cfg.name, async (req, res) => {
    try {
      const { page, size, offset } = pageArgs(req.query);
      const kw = (req.query.kw || '').trim();
      const where = kw ? ' WHERE ' + cfg.search.map(c => c + ' LIKE ?').join(' OR ') : '';
      const args = kw ? cfg.search.map(() => '%' + kw + '%') : [];
      const [[{ total }]] = await pool.query(
        'SELECT COUNT(*) AS total FROM ' + cfg.table + where, args);
      const [rows] = await pool.query(
        `SELECT * FROM ${cfg.table}${where} ORDER BY ${cfg.order} LIMIT ? OFFSET ?`,
        args.concat([size, offset]));
      console.log(`[admin] GET /${cfg.name} page=${page} kw=${kw || '-'} -> ${total} 条`);
      res.json({ code: 0, msg: 'ok', data: { total, page, size, list: rows } });
    } catch (e) { res.json({ code: 5301, msg: '查询失败：' + e.message, data: null }); }
  });

  // POST 新增
  router.post('/' + cfg.name, async (req, res) => {
    try {
      const body = req.body || {};
      const cols = [], marks = [], vals = [];
      for (const [col, def] of Object.entries(cfg.fields)) {
        if (body[col] === undefined || body[col] === '') {
          if (def.req) return res.json({ code: 1, msg: `缺少必填字段：${def.label}`, data: null });
          // 可选字段缺省：日期填当天，数值填 0，其余填空串（避免 NOT NULL 列报错）
          if (def.type === 'date') { cols.push(col); marks.push('?'); vals.push(new Date().toISOString().slice(0, 10)); }
          else { cols.push(col); marks.push('?'); vals.push(def.type === 'int' ? 0 : ''); }
          continue;
        }
        const v = coerce(def.type, body[col]);
        if (def.type === 'date' && !v) return res.json({ code: 2, msg: `日期格式应为 YYYY-MM-DD：${def.label}`, data: null });
        cols.push(col); marks.push('?'); vals.push(v);
      }
      if (!cols.length) return res.json({ code: 3, msg: '没有可保存的字段', data: null });
      const [r] = await pool.query(
        `INSERT INTO ${cfg.table} (${cols.join(',')}) VALUES (${marks.join(',')})`, vals);
      console.log(`[admin] POST /${cfg.name} -> 新增 id=${r.insertId}`, JSON.stringify(body));
      res.json({ code: 0, msg: '新增成功', data: { id: r.insertId } });
    } catch (e) { res.json({ code: 5302, msg: '新增失败：' + e.message, data: null }); }
  });

  // PUT 编辑
  router.put('/' + cfg.name + '/:id', async (req, res) => {
    try {
      const body = req.body || {};
      const sets = [], vals = [];
      for (const [col, def] of Object.entries(cfg.fields)) {
        if (body[col] === undefined) continue;
        const v = coerce(def.type, body[col]);
        if (def.type === 'date' && !v) return res.json({ code: 2, msg: `日期格式应为 YYYY-MM-DD：${def.label}`, data: null });
        if (def.req && v === '') return res.json({ code: 1, msg: `缺少必填字段：${def.label}`, data: null });
        sets.push(col + ' = ?'); vals.push(v);
      }
      if (!sets.length) return res.json({ code: 3, msg: '没有可更新的字段', data: null });
      const [r] = await pool.query(
        `UPDATE ${cfg.table} SET ${sets.join(',')} WHERE id = ?`,
        vals.concat([Number(req.params.id)]));
      if (!r.affectedRows) return res.json({ code: 4, msg: '记录不存在', data: null });
      console.log(`[admin] PUT /${cfg.name}/${req.params.id}`, JSON.stringify(body));
      res.json({ code: 0, msg: '更新成功', data: { id: Number(req.params.id) } });
    } catch (e) { res.json({ code: 5303, msg: '更新失败：' + e.message, data: null }); }
  });

  // DELETE 删除
  router.delete('/' + cfg.name + '/:id', async (req, res) => {
    try {
      const [r] = await pool.query('DELETE FROM ' + cfg.table + ' WHERE id = ?', [Number(req.params.id)]);
      if (!r.affectedRows) return res.json({ code: 4, msg: '记录不存在', data: null });
      console.log(`[admin] DELETE /${cfg.name}/${req.params.id} -> 删除成功`);
      res.json({ code: 0, msg: '删除成功', data: { id: Number(req.params.id) } });
    } catch (e) { res.json({ code: 5304, msg: '删除失败：' + e.message, data: null }); }
  });
}

makeCrud({
  name: 'templates', table: 'shi_templates', search: ['name', 'category', 'author'], order: 'id ASC',
  fields: {
    name: { type: 'string', req: true, label: '模板名' },
    category: { type: 'string', req: true, label: '分类' },
    use_count: { type: 'int', label: '使用量' },
    cover: { type: 'string', label: '封面 key' },
    author: { type: 'string', label: '创作者' },
    description: { type: 'string', label: '简介' },
    tips: { type: 'string', label: '适用场景' }
  }
});

makeCrud({
  name: 'works', table: 'shi_works', search: ['title', 'status'], order: 'updated DESC',
  fields: {
    title: { type: 'string', req: true, label: '作品名' },
    updated: { type: 'date', label: '更新时间' },
    size: { type: 'string', label: '文件大小' },
    status: { type: 'string', label: '状态' },
    cover: { type: 'string', label: '封面 key' }
  }
});

makeCrud({
  name: 'articles', table: 'shi_articles', search: ['title', 'cate'], order: 'date DESC',
  fields: {
    title: { type: 'string', req: true, label: '教程标题' },
    date: { type: 'date', label: '发布日期' },
    views: { type: 'int', label: '阅读量' },
    cate: { type: 'string', label: '分类' }
  }
});

module.exports = router;
