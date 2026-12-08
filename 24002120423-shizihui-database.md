# 数据库设计（24002120423-shizihui-database.md）

> 学号：24002120423　姓名：石子卉　数据库名：`shi_llm_kb`（utf8mb4）
> 环境要求：MySQL 8.0；凭据配置在 `backend/.env`（DB_HOST / DB_PORT / DB_USER / DB_PASS / DB_NAME）。
> 后端启动时自动建库建表（`backend/db.js` 的 `init()`，幂等），也可手动执行下方 SQL。

## 一、建表 SQL

```sql
CREATE DATABASE IF NOT EXISTS shi_llm_kb DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE shi_llm_kb;

-- 知识库文档表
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文档表';

-- 知识库片段与向量表
CREATE TABLE IF NOT EXISTS shi_kb_chunks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  doc_id INT NOT NULL COMMENT '所属文档 id',
  seq INT NOT NULL DEFAULT 0 COMMENT '片段序号',
  content MEDIUMTEXT NOT NULL COMMENT '片段原文',
  tokens_json MEDIUMTEXT NOT NULL COMMENT '向量化结果（词频 JSON）',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_doc (doc_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库片段与向量表';

-- 会话表
CREATE TABLE IF NOT EXISTS shi_chat_sessions (
  id VARCHAR(64) PRIMARY KEY COMMENT '前端生成的会话 id',
  title VARCHAR(128) NOT NULL DEFAULT '新会话',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会话表';

-- 消息表
CREATE TABLE IF NOT EXISTS shi_chat_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id VARCHAR(64) NOT NULL COMMENT '所属会话 id',
  role ENUM('user','assistant') NOT NULL COMMENT '消息角色',
  content MEDIUMTEXT NOT NULL COMMENT '消息内容',
  sources_json TEXT NULL COMMENT '引用来源 JSON（assistant 专用）',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_session (session_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息表';
```

## 二、向量化方案说明

七牛云 AI 推理平台（api.qnaigc.com）未提供 `/v1/embeddings` 向量接口（实测 404），
因此采用**本地向量化**：中文按相邻双字（bigram）、英文/数字按单词分词，统计词频存入
`shi_kb_chunks.tokens_json`；检索时基于全库 IDF 计算 TF-IDF 权重向量，用余弦相似度召回 Top-K。

## 三、测试数据（≥8 条）

以下 SQL 可直接执行复现测试环境（`xingtu-guide.txt` 为示例知识文档，上传后自动切分入库）。

```sql
-- 1~2. 知识库文档（2 条）
INSERT INTO shi_kb_documents (id, filename, filetype, size, chunk_count, status) VALUES
(1, 'xingtu-guide.txt', 'txt', 1890, 2, 'parsed'),
(2, '醒图功能介绍.pdf', 'pdf', 84521, 3, 'parsed');

-- 3~7. 知识库片段（5 条，tokens_json 为词频向量示意）
INSERT INTO shi_kb_chunks (id, doc_id, seq, content, tokens_json) VALUES
(1, 1, 0, '醒图是一款图片编辑类手机 App，提供人像精修、智能抠图、滤镜调色、智能拼图等核心功能。', '{"醒图":2,"图片":1,"编辑":1,"手机":1,"App":2,"人像":1,"精修":1,"智能":2,"抠图":1,"滤镜":1,"调色":1,"拼图":1,"核心":1,"功能":1}'),
(2, 1, 1, '部分高级滤镜与素材需要开通会员，会员每月 18 元，可随时取消。', '{"部分":1,"高级":1,"滤镜":1,"素材":1,"会员":3,"开通":1,"每月":1,"18":1,"元":1,"随时":1,"取消":1}'),
(3, 1, 2, '导出照片模糊怎么办？请在导出设置中选择"高清画质"，会员可导出 4K。', '{"导出":3,"照片":1,"模糊":1,"设置":1,"高清":1,"画质":1,"会员":1,"4K":1}'),
(4, 2, 0, '智能抠图支持自动识别主体，并可手动涂抹补充选区。', '{"智能":1,"抠图":1,"自动":1,"识别":1,"主体":1,"手动":1,"涂抹":1,"选区":1}'),
(5, 2, 1, '模板拼图内置 30 种版式，自由拼图支持手动调整位置与大小。', '{"模板":1,"拼图":2,"内置":1,"30":1,"版式":1,"自由":1,"手动":1,"调整":1,"位置":1,"大小":1}');

-- 8~9. 会话（2 条）
INSERT INTO shi_chat_sessions (id, title) VALUES
('hh-test001', '会员价格咨询'),
('hh-test002', '导出画质问题');

-- 10~13. 消息（4 条）
INSERT INTO shi_chat_messages (session_id, role, content, sources_json) VALUES
('hh-test001', 'user', '醒图会员多少钱一个月？', NULL),
('hh-test001', 'assistant', '醒图会员每月 18 元，支持随时取消。', '[{"filename":"xingtu-guide.txt","seq":1,"score":0.181}]'),
('hh-test002', 'user', '导出照片模糊怎么办？', NULL),
('hh-test002', 'assistant', '请在导出设置中选择"高清画质"，会员可导出 4K。', '[{"filename":"xingtu-guide.txt","seq":1,"score":0.09}]');
```

> 说明：通过页面上传文档后 `shi_kb_documents` / `shi_kb_chunks` 会由后端写入真实数据；
> `shi_chat_messages` 在每次悬浮球 hh 对话后自动落库，均可替代上述测试数据。

## 四、主业务数据表（路径 A：真实接口，表名以姓拼音 shi_ 开头）

由 `backend/db.js` 的 `initBizTables()` 自动创建，`backend/seed.js` 幂等灌入测试数据（仅空表插入）。

| 表名 | 说明 | 字段 | 测试数据 |
| --- | --- | --- | --- |
| shi_feed | 首页推荐作品流 | id/title/author/likes/tag/cover | 6 条 |
| shi_templates | 模板中心 | id/name/category/use_count/cover/author/description/tips | 10 条 |
| shi_works | 我的作品 | id/title/updated/size/status/cover | 5 条 |
| shi_articles | 教程资讯 | id/title/date/views/cate | 5 条 |
| shi_filters | 滤镜（编辑器） | id/name/css | 6 条 |
| shi_categories | 模板分类 | id/name/sort | 5 条 |
| shi_stats | 后台统计指标 | id/metric/value | 10 条 |
| shi_users | 用户（密码 SHA-256 加盐存储，不存明文） | id/phone/nickname/sign/pwd_salt/pwd_hash | 2 条（13800002423 / 13900000001，密码均 123456） |
| shi_tokens | 登录态 token（7 天过期） | token/phone/expires_at | 登录时自动生成 |

完整 DDL 见 `backend/db.js`（启动时自动执行）；对应接口见 `24002120423-shizihui-interface.md` 第 0 / 0.1 / 0.2 节。
