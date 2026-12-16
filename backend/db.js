// db.js ------ MySQL 连接池与初始化建库建表（学号 24002120423  时间：2026-12-05 ~ 2026-12-09）
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'shi_llm_kb',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: true // 本机开发库：允许 caching_sha2_password 非加密握手取公钥
});

// 初始化：库不存在则创建，表不存在则建表（幂等，便于复现）
async function init() {
  const bare = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    allowPublicKeyRetrieval: true // 本机开发库：允许 caching_sha2_password 非加密握手取公钥
  });
  await bare.query(
    `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'shi_llm_kb'}\`
     DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await bare.end();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS shi_kb_documents (
      id INT AUTO_INCREMENT PRIMARY KEY,
      filename VARCHAR(255) NOT NULL COMMENT '原始文件名',
      filetype VARCHAR(20)  NOT NULL COMMENT 'txt/md/pdf',
      size INT NOT NULL DEFAULT 0 COMMENT '字节数',
      chunk_count INT NOT NULL DEFAULT 0 COMMENT '切分片段数',
      status VARCHAR(20) NOT NULL DEFAULT 'parsed' COMMENT 'parsing/parsed/failed',
      saved_path VARCHAR(255) NULL COMMENT '磁盘存储文件名',
      error TEXT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文档表'
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS shi_kb_chunks (
      id INT AUTO_INCREMENT PRIMARY KEY,
      doc_id INT NOT NULL COMMENT '所属文档 id',
      seq INT NOT NULL DEFAULT 0 COMMENT '片段序号',
      content MEDIUMTEXT NOT NULL COMMENT '片段原文',
      tokens_json MEDIUMTEXT NOT NULL COMMENT '向量化结果（词频 JSON）',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_doc (doc_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库片段与向量表'
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS shi_chat_sessions (
      id VARCHAR(64) PRIMARY KEY COMMENT '前端生成的会话 id',
      title VARCHAR(128) NOT NULL DEFAULT '新会话',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会话表'
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS shi_chat_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      session_id VARCHAR(64) NOT NULL COMMENT '所属会话 id',
      role ENUM('user','assistant') NOT NULL COMMENT '消息角色',
      content MEDIUMTEXT NOT NULL COMMENT '消息内容',
      sources_json TEXT NULL COMMENT '引用来源 JSON（assistant 专用）',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_session (session_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息表'
  `);

  console.log('[db] MySQL 初始化完成：' + (process.env.DB_NAME || 'shi_llm_kb'));
}

// 主业务数据表（学号 24002120423，表名以姓拼音 shi_ 开头）
async function initBizTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shi_feed (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(128) NOT NULL COMMENT '作品标题',
      author VARCHAR(64) NOT NULL COMMENT '作者',
      likes INT NOT NULL DEFAULT 0 COMMENT '收藏数',
      tag VARCHAR(32) NOT NULL COMMENT '标签',
      cover VARCHAR(32) NOT NULL COMMENT '封面色板 key',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='首页推荐作品流'
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shi_templates (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(128) NOT NULL COMMENT '模板名',
      category VARCHAR(32) NOT NULL COMMENT '分类',
      use_count INT NOT NULL DEFAULT 0 COMMENT '使用量',
      cover VARCHAR(32) NOT NULL COMMENT '封面色板 key',
      author VARCHAR(64) NOT NULL DEFAULT '官方模板库' COMMENT '创作者',
      description TEXT NULL COMMENT '模板简介（详情页展示）',
      tips VARCHAR(255) NULL COMMENT '适用场景（详情页展示）',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_cate (category)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='模板中心'
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shi_works (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(128) NOT NULL COMMENT '作品名',
      updated DATE NOT NULL COMMENT '更新时间',
      size VARCHAR(16) NOT NULL COMMENT '文件大小',
      status VARCHAR(16) NOT NULL DEFAULT '草稿' COMMENT '已导出/草稿',
      cover VARCHAR(32) NOT NULL COMMENT '封面色板 key',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='我的作品'
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shi_articles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(128) NOT NULL COMMENT '教程标题',
      date DATE NOT NULL COMMENT '发布日期',
      views INT NOT NULL DEFAULT 0 COMMENT '阅读量',
      cate VARCHAR(32) NOT NULL COMMENT '教程分类',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教程资讯'
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shi_filters (
      id VARCHAR(32) PRIMARY KEY COMMENT '滤镜 id',
      name VARCHAR(32) NOT NULL COMMENT '滤镜名',
      css VARCHAR(128) NULL COMMENT 'CSS filter 滤镜参数'
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='滤镜列表（编辑器用）'
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shi_categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(32) NOT NULL UNIQUE COMMENT '分类名',
      sort INT NOT NULL DEFAULT 0 COMMENT '排序'
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='模板分类'
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shi_stats (
      id INT AUTO_INCREMENT PRIMARY KEY,
      metric VARCHAR(64) NOT NULL UNIQUE COMMENT '指标 key',
      value BIGINT NOT NULL DEFAULT 0 COMMENT '指标值'
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='后台统计指标'
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shi_users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      phone VARCHAR(11) NOT NULL UNIQUE COMMENT '手机号（登录账号）',
      nickname VARCHAR(32) NOT NULL COMMENT '昵称',
      sign VARCHAR(120) NULL COMMENT '个性签名',
      pwd_salt VARCHAR(32) NOT NULL COMMENT '密码盐',
      pwd_hash CHAR(64) NOT NULL COMMENT 'SHA-256 加盐哈希（不存明文）',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表'
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shi_tokens (
      token CHAR(48) PRIMARY KEY COMMENT '登录令牌',
      phone VARCHAR(11) NOT NULL COMMENT '所属用户',
      expires_at DATETIME NOT NULL COMMENT '过期时间（7 天）',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_phone (phone)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录态 token 表'
  `);
  console.log('[db] 业务数据表检查完成');
}

module.exports = { pool, init, initBizTables };
