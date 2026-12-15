// routes/user.js ------ 用户注册 / 登录 / 登录态保持（token）/ 资料修改
// 学号：24002120423  姓名：石子卉  时间：2026-12-05 ~ 2026-12-09
// 安全设计：密码不存明文 —— 每用户随机 16 字节盐 + SHA-256 哈希；
// 登录成功签发 48 位随机 token（存 shi_tokens，7 天过期），前端携带 Authorization: Bearer 访问受保护接口。
const express = require('express');
const crypto = require('crypto');
const { pool } = require('../db');

const router = express.Router();

// ---------- 工具 ----------
function hashPwd(salt, pwd) {
  return crypto.createHash('sha256').update(salt + String(pwd)).digest('hex');
}
function maskPhone(phone) {
  return phone.slice(0, 3) + '****' + phone.slice(-4);
}

// 登录态校验：无有效 token 时统一返回 401（受保护接口拦截）
async function requireAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  if (!token) return res.json({ code: 401, msg: '未登录或登录已过期', data: null });
  try {
    const [rows] = await pool.query(
      'SELECT token, phone, expires_at FROM shi_tokens WHERE token = ? AND expires_at > NOW()',
      [token]);
    if (!rows.length) return res.json({ code: 401, msg: '登录已过期，请重新登录', data: null });
    // 内置管理员账号放行（不入库，用于双身份演示）
    if (rows[0].phone === '13900000000') {
      req.user = { id: 0, phone: rows[0].phone, nickname: '系统管理员', sign: '', role: 'admin' };
      req.token = token;
      return next();
    }
    const [users] = await pool.query(
      'SELECT id, phone, nickname, sign, created_at FROM shi_users WHERE phone = ?',
      [rows[0].phone]);
    if (!users.length) return res.json({ code: 401, msg: '账号不存在', data: null });
    req.user = users[0];
    req.token = token;
    next();
  } catch (e) {
    res.json({ code: 5201, msg: '鉴权失败：' + e.message, data: null });
  }
}

// POST /api/shi/user/register  注册
router.post('/register', async (req, res) => {
  const { phone, nickname, password } = req.body || {};
  const ph = String(phone || '').trim();
  const nk = String(nickname || '').trim();
  const pw = String(password || '');
  // 输入校验（系统边界：用户输入必须校验）
  if (!/^1[3-9]\d{9}$/.test(ph)) return res.json({ code: 1, msg: '手机号格式不正确', data: null });
  if (nk.length < 2 || nk.length > 12) return res.json({ code: 2, msg: '昵称需为 2-12 个字符', data: null });
  if (pw.length < 6 || pw.length > 20) return res.json({ code: 3, msg: '密码需为 6-20 位', data: null });
  try {
    const [exist] = await pool.query('SELECT id FROM shi_users WHERE phone = ?', [ph]);
    if (exist.length) return res.json({ code: 4, msg: '该手机号已注册，请直接登录', data: null });
    const salt = crypto.randomBytes(16).toString('hex');
    await pool.query(
      'INSERT INTO shi_users (phone, nickname, pwd_salt, pwd_hash) VALUES (?,?,?,?)',
      [ph, nk, salt, hashPwd(salt, pw)]);
    console.log('[user] 注册成功:', ph, nk);
    res.json({ code: 0, msg: '注册成功，请登录', data: { phone: ph, nickname: nk } });
  } catch (e) {
    res.json({ code: 5202, msg: '注册失败：' + e.message, data: null });
  }
});

// POST /api/shi/user/login  登录（签发 token）
router.post('/login', async (req, res) => {
  const { phone, password } = req.body || {};
  const ph = String(phone || '').trim();
  const pw = String(password || '');
  if (!/^1[3-9]\d{9}$/.test(ph)) return res.json({ code: 1, msg: '手机号格式不正确', data: null });
  if (!pw) return res.json({ code: 2, msg: '密码不能为空', data: null });
  try {
    // 内置管理员账号（学号 24002120423 石子卉）：不入库，仅用于双身份演示分流
    const ADMIN_PHONE = '13900000000', ADMIN_PWD = 'admin123456';
    if (ph === ADMIN_PHONE && pw === ADMIN_PWD) {
      await pool.query('DELETE FROM shi_tokens WHERE phone = ? AND expires_at <= NOW()', [ph]);
      const token = crypto.randomBytes(24).toString('hex');
      await pool.query(
        'INSERT INTO shi_tokens (token, phone, expires_at) VALUES (?,?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
        [token, ph]);
      console.log('[user] 管理员登录成功:', ph);
      return res.json({
        code: 0, msg: '登录成功',
        data: { token, user: { phone: maskPhone(ph), nickname: '系统管理员', sign: '', vip: false, role: 'admin' } }
      });
    }
    const [users] = await pool.query('SELECT * FROM shi_users WHERE phone = ?', [ph]);
    if (!users.length) return res.json({ code: 3, msg: '账号不存在，请先注册', data: null });
    const u = users[0];
    if (hashPwd(u.pwd_salt, pw) !== u.pwd_hash) {
      return res.json({ code: 4, msg: '密码错误', data: null });
    }
    // 清理该用户过期 token，签发新 token（7 天）
    await pool.query('DELETE FROM shi_tokens WHERE phone = ? AND expires_at <= NOW()', [ph]);
    const token = crypto.randomBytes(24).toString('hex');
    await pool.query(
      'INSERT INTO shi_tokens (token, phone, expires_at) VALUES (?,?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
      [token, ph]);
    console.log('[user] 登录成功:', ph, 'token:', token.slice(0, 12) + '...');
    res.json({
      code: 0, msg: '登录成功',
      data: { token, user: { phone: maskPhone(ph), nickname: u.nickname, sign: u.sign || '', vip: false, role: 'user' } }
    });
  } catch (e) {
    res.json({ code: 5203, msg: '登录失败：' + e.message, data: null });
  }
});

// GET /api/shi/user/profile  获取当前用户信息（需登录）
router.get('/profile', requireAuth, async (req, res) => {
  const u = req.user;
  res.json({
    code: 0, msg: 'ok',
    data: { phone: maskPhone(u.phone), nickname: u.nickname, sign: u.sign || '', created_at: u.created_at }
  });
});

// PUT /api/shi/user/profile  修改资料（昵称/签名，需登录）
router.put('/profile', requireAuth, async (req, res) => {
  const nk = String((req.body || {}).nickname || '').trim();
  const sign = String((req.body || {}).sign || '').trim().slice(0, 120);
  if (nk.length < 2 || nk.length > 12) return res.json({ code: 1, msg: '昵称需为 2-12 个字符', data: null });
  try {
    await pool.query('UPDATE shi_users SET nickname = ?, sign = ? WHERE phone = ?',
      [nk, sign, req.user.phone]);
    console.log('[user] 资料更新:', req.user.phone, nk);
    res.json({ code: 0, msg: '资料已保存', data: { nickname: nk, sign } });
  } catch (e) {
    res.json({ code: 5204, msg: '保存失败：' + e.message, data: null });
  }
});

// POST /api/shi/user/logout  退出登录（注销 token）
router.post('/logout', requireAuth, async (req, res) => {
  try {
    await pool.query('DELETE FROM shi_tokens WHERE token = ?', [req.token]);
    console.log('[user] 退出登录:', req.user.phone);
    res.json({ code: 0, msg: '已退出登录', data: null });
  } catch (e) {
    res.json({ code: 5205, msg: '退出失败：' + e.message, data: null });
  }
});

module.exports = { router, requireAuth };
