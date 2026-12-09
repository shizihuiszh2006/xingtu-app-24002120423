# agents.md —— 工程约定（AI 协作开发规则）

> 学号：24002120423　姓名：石子卉　项目：醒图 App 手机版仿站 + RAG 知识库问答（hh）
> 本文件描述本工程的命名、目录、代码风格与提交约定，人机协作开发时均须遵守。

## 一、项目定位

- 课程：高级网页设计 I 三级项目 + LLM 应用设计实验
- 内容：醒图（手机修图 App）高保真仿站（纯静态多页站点）+ Express/MySQL 真实后端 + 基于七牛云 LLM 的 RAG 知识库问答悬浮球"hh"
- 后端端口：`8423`（学号后三位 423）

## 二、命名约定（强制）

| 对象 | 规则 | 示例 |
| --- | --- | --- |
| 页面文件 | `shi_` 前缀 + 功能名，或语义化英文小写 | `index.html`、`templates.html` |
| JS 文件 | `shi_` 前缀驼峰 | `shi_main.js`、`shi_utils.js` |
| CSS 文件 | `shi_` 前缀 | `shi_style.css` |
| 数据接口层 | `shi_` 前缀 | `data/shi_data.js` |
| 数据库表名 | 本人姓拼音 `shi` 开头 + 下划线 | `shi_users`、`shi_templates`、`shi_kb_documents` |
| 字段名 | 全小写下划线 | `use_count`、`created_at` |
| 全局变量 | `ShiData`（接口层）、`Shi`（工具层）命名空间 | `window.ShiData` |
| DOM id | `shi_` 前缀 + 页面缩写 | `shi_tpl_grid`、`shi_pf_nick` |
| 文档文件 | `学号-姓名拼音-类型.md` | `24002120423-shizihui-interface.md` |
| 文件头注释 | 含项目名 + 学号 + 姓名 | 见各文件第一行 |

**禁止**：中文文件名、拼音与英文混用无规律、无前缀的全局变量污染。

## 三、目录约定

```
醒图手机版App_24002120423_石子卉/
├── index.html          首页（含 hh 悬浮球）
├── templates.html      模板中心（列表/筛选/搜索/分页）
├── detail.html         详情页（URL 传参 ?id=）
├── edit.html           修图页（canvas 滤镜）
├── login.html          登录页
├── register.html       注册页
├── profile.html        个人中心
├── admin.html          后台管理（概览 + 3 实体 CRUD + ECharts 仪表盘）
├── about.html          教程资讯
├── knowledge.html      知识库管理（RAG 文档上传）
├── agents.md           本文件
├── 24002120423-shizihui-interface.md   接口清单
├── 24002120423-shizihui-database.md    数据库设计
├── 24002120423-shizihui-prompt.md      提示词记录（≥10 条）
├── css/  js/  data/    前端静态资源（shi_ 前缀）
└── backend/            Express 后端（禁止提交 .env 与 node_modules）
    ├── server.js       入口（中间件、挂载路由）
    ├── db.js           MySQL 连接 + 建表
    ├── seed.js         种子数据（幂等）
    ├── routes/         ai.js / kb.js / data.js / user.js / admin.js
    └── .env            密钥（密钥只能放这里，绝不写入代码）
```

## 四、代码风格约定

- **HTML**：语义化标签（header/main/section/nav）；`viewport` 必须有；页面 head 注释含学号姓名
- **CSS**：变量集中在 `:root`（`--shi-*`）；类名 `shi_` 前缀 BEM-ish；动画统一 `transition/animation/@keyframes`
- **JS**：ES5 兼容写法（`var`、`function`）保证手机端兼容；严格模式 `'use strict'`；单文件用 IIFE 隔离作用域；不污染全局（只暴露 `Shi` / `ShiData`）
- **接口约定**：统一响应 `{code, msg, data}`，`code=0` 成功；分页返回 `{total, page, size, list}`；鉴权接口未携带有效 token 返回 `code:401`
- **安全**：密码 SHA-256 加盐存储不存明文；LLM 密钥只存 `backend/.env` 由服务端转发；用户输入在服务端校验（系统边界必须校验）
- **数据**：所有页面数据禁止写死，必须走 `data/shi_data.js` 接口层（fetch + MySQL）

## 五、提交约定

- 提交信息格式：`<type>: <简述>`，type ∈ `feat / fix / docs / style / refactor / chore`
- 功能粒度提交：一个功能点（如"登录注册"）至少一次独立 commit
- 禁止一次性提交全部文件；`backend/.env`、`node_modules/`、`backend/uploads/` 永不入库
- 每完成一个功能模块：重启后端 → curl/浏览器实测 → 更新 interface/database 文档 → commit

## 六、AI 协作（本项目的开发方式）

- 使用 LLM 辅助开发时，提示词全文（含时间、模型名）记录到 `24002120423-shizihui-prompt.md`
- AI 生成的代码必须人工走查：命名是否符合第二节、接口是否符合第四节、是否有冗余依赖
- 已知约束：七牛云无 embeddings 接口，向量化采用本地中文分词 TF-IDF + MySQL 存储 + 余弦相似度检索
