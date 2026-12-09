// routes/kb.js ------ 知识库文件上传 / 文档列表 / 删除（RAG 选题必做模块）
// 姓名：石子卉  学号：24002120423  时间：2026-12-05 ~ 2026-12-09
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { pool } = require('../db');
const { splitText, parseFile } = require('../services/parser');
const { vectorize } = require('../services/vector');

const router = express.Router();

const ALLOWED = { '.txt': 'txt', '.md': 'txt', '.pdf': 'pdf' };
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + Math.random().toString(36).slice(2, 8) + path.extname(file.originalname || '').toLowerCase())
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED[ext]) return cb(new Error('仅支持 .txt / .md / .pdf 文件'));
    cb(null, true);
  }
});

// POST /api/kb/upload  上传 + 解析 + 切分 + 向量化入库
router.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.json({ code: 1, msg: '未收到文件', data: null });
  const ext = path.extname(req.file.originalname).toLowerCase();
  const filetype = ALLOWED[ext];
  const original = Buffer.from(req.file.originalname, 'latin1').toString('utf8'); // 中文文件名修正
  try {
    const text = await parseFile(req.file.path, filetype);
    const chunks = splitText(text, process.env.KB_CHUNK_SIZE, process.env.KB_CHUNK_OVERLAP);
    if (!chunks.length) {
      fs.unlinkSync(req.file.path);
      return res.json({ code: 2, msg: '文件解析后没有可用文本内容', data: null });
    }
    const [docRes] = await pool.query(
      'INSERT INTO shi_kb_documents (filename, filetype, size, chunk_count, status, saved_path) VALUES (?,?,?,?,?,?)',
      [original, filetype, req.file.size, chunks.length, 'parsed', req.file.filename]
    );
    const docId = docRes.insertId;
    const rows = chunks.map((content, seq) => [docId, seq, content, vectorize(content)]);
    for (let i = 0; i < rows.length; i += 50) {
      await pool.query(
        'INSERT INTO shi_kb_chunks (doc_id, seq, content, tokens_json) VALUES ' +
        rows.slice(i, i + 50).map(() => '(?,?,?,?)').join(','),
        rows.slice(i, i + 50).flat()
      );
    }
    console.log(`[kb] 文档入库：${original} -> ${chunks.length} 个片段`);
    res.json({ code: 0, msg: 'ok', data: { id: docId, filename: original, chunks: chunks.length } });
  } catch (e) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    console.error('[kb] 解析失败：', e.message);
    res.json({ code: 5002, msg: '文件解析失败：' + e.message, data: null });
  }
});

// GET /api/kb/documents  文档列表（含片段数与状态）
router.get('/documents', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, filename, filetype, size, chunk_count, status, error, created_at FROM shi_kb_documents ORDER BY id DESC'    );
    res.json({ code: 0, msg: 'ok', data: rows });
  } catch (e) {
    res.json({ code: 5003, msg: '查询失败：' + e.message, data: null });
  }
});

// GET /api/kb/documents/:id/chunks  查看某文档的片段（调试/演示用）
router.get('/documents/:id/chunks', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, seq, content FROM shi_kb_chunks WHERE doc_id = ? ORDER BY seq ASC',
      [Number(req.params.id)]
    );
    res.json({ code: 0, msg: 'ok', data: rows });
  } catch (e) {
    res.json({ code: 5004, msg: '查询失败：' + e.message, data: null });
  }
});

// DELETE /api/kb/documents/:id  删除文档及其片段与磁盘文件
router.delete('/documents/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    const [docs] = await pool.query('SELECT id, saved_path FROM shi_kb_documents WHERE id = ?', [id]);
    if (!docs.length) return res.json({ code: 3, msg: '文档不存在', data: null });
    await pool.query('DELETE FROM shi_kb_chunks WHERE doc_id = ?', [id]);
    await pool.query('DELETE FROM shi_kb_documents WHERE id = ?', [id]);
    const fp = path.join(uploadDir, docs[0].saved_path || '');
    if (docs[0].saved_path && fs.existsSync(fp)) fs.unlinkSync(fp);
    res.json({ code: 0, msg: 'ok', data: { id } });
  } catch (e) {
    res.json({ code: 5005, msg: '删除失败：' + e.message, data: null });
  }
});

module.exports = router;
