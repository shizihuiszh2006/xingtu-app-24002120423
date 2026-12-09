// server.js ------ Express 中间层入口（端口 8423，学号后三位）
// 姓名：石子卉  学号：24002120423  时间：2026-12-05 ~ 2026-12-09
// 职责：API Key 保管、请求转发、跨域处理、统一响应、请求日志、托管前端静态页面
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { init, initBizTables } = require('./db');
const { seed } = require('./seed');

const app = express();
app.use(cors()); // 允许所有来源
app.use(express.json({ limit: '2mb' }));

// 请求日志：打印方法、路径与请求体，便于取证
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.path}`,
      Object.keys(req.body || {}).length ? JSON.stringify(req.body).slice(0, 300) : '');
  }
  next();
});

app.use('/api/ai', require('./routes/ai'));
app.use('/api/kb', require('./routes/kb'));
app.use('/api/shi', require('./routes/data'));
app.use('/api/shi/user', require('./routes/user').router);
app.use('/api/shi/admin', require('./routes/admin'));

// 托管前端静态页面（仿站根目录）
app.use(express.static(require('path').join(__dirname, '..')));

// 统一 404
app.use((req, res) => res.json({ code: 404, msg: '接口不存在: ' + req.path, data: null }));

const PORT = Number(process.env.PORT || 8423);
init()
  .then(() => initBizTables())
  .then(() => seed()) // 种子数据（幂等：仅空表插入）
  .then(() => {
    app.listen(PORT, () => console.log(`[server] 已启动: http://localhost:${PORT}  (模型: ${process.env.LLM_MODEL})`));
  })
  .catch(e => {
    console.error('[server] MySQL 初始化失败，请检查 backend/.env 数据库配置：', e.message);
    process.exit(1);
  });
