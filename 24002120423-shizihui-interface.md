# 接口清单（24002120423-shizihui-interface.md）

> 学号：24002120423　姓名：石子卉　项目：醒图 App 仿站 + RAG 知识库问答
> 后端地址：`http://localhost:8423`（端口 = 学号后三位 423）
> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": { } }`，code 为 0 表示成功。

---

## 0. 主业务数据接口（路径 A：真实后端 + MySQL，表名以姓拼音 shi_ 开头）

前端接口层 `data/shi_data.js` 统一调用以下接口（共 10 处调用，含列表/详情/搜索）：

### GET /api/shi/feed —— 首页推荐作品列表

```json
{ "code": 0, "msg": "ok", "data": [
  { "id": 1, "title": "春日氛围感人像调色", "author": "光影小鹿", "likes": 12840, "tag": "调色", "cover": "home1" }
] }
```

### GET /api/shi/feed/:id —— 推荐作品详情

```json
{ "code": 0, "msg": "ok", "data": { "id": 1, "title": "春日氛围感人像调色", "author": "光影小鹿", "likes": 12840, "tag": "调色", "cover": "home1" } }
```

### GET /api/shi/templates?page=1&size=6&cate=滤镜 —— 模板分页列表

```json
{ "code": 0, "msg": "ok", "data": { "total": 3, "page": 1, "size": 6, "list": [
  { "id": 101, "name": "胶片复古", "category": "滤镜", "use_count": 88210, "cover": "tpl1", "author": "胶片日记" }
] } }
```

### GET /api/shi/templates/search?kw=胶片&page=1&size=6 —— 模板搜索（名称/分类/简介模糊匹配）

```json
{ "code": 0, "msg": "ok", "data": { "total": 1, "page": 1, "size": 6, "list": [ { "id": 101, "name": "胶片复古", ... } ] } }
```

### GET /api/shi/templates/:id —— 模板详情（比列表多 简介 description / 适用场景 tips 字段）

```json
{ "code": 0, "msg": "ok", "data": { "id": 101, "name": "胶片复古", "category": "滤镜", "use_count": 88210,
  "cover": "tpl1", "author": "胶片日记",
  "description": "模拟柯达胶片的颗粒感与暖调偏色……", "tips": "旅行记录 / 街拍 / 复古写真" } }
```

### GET /api/shi/categories —— 模板分类列表（栏目导航）

```json
{ "code": 0, "msg": "ok", "data": [ { "id": 1, "name": "滤镜" }, { "id": 2, "name": "人像" } ] }
```

### GET /api/shi/works —— 我的作品列表

```json
{ "code": 0, "msg": "ok", "data": [ { "id": 201, "title": "毕业照精修", "updated": "2026-09-28", "size": "3.2MB", "status": "已导出", "cover": "work1" } ] }
```

### GET /api/shi/articles —— 教程资讯列表

```json
{ "code": 0, "msg": "ok", "data": [ { "id": 301, "title": "新手必看：醒图五大核心功能详解", "date": "2026-09-30", "views": 15200, "cate": "入门教程" } ] }
```

### GET /api/shi/filters —— 滤镜列表（编辑器）

```json
{ "code": 0, "msg": "ok", "data": [ { "id": "film", "name": "胶片", "css": "sepia(.4) saturate(1.2)" } ] }
```

### GET /api/shi/dashboard —— 后台统计（统计卡片 + 分类聚合排行，供仪表盘真实数据驱动）

```json
{ "code": 0, "msg": "ok", "data": { "totalUsers": 128450, "todayActive": 23410, "totalWorks": 876320,
  "totalTemplates": 10, "weekTrend": [12030,14220,13560,16890,18320,21040,23410],
  "weekLabels": ["周一","周二","周三","周四","周五","周六","周日"],
  "categoryRank": [ { "name": "滤镜", "count": 205660, "percent": 100 } ] } }
```

> 种子数据由 `backend/seed.js` 提供（幂等，仅空表插入，`server.js` 启动时自动执行）。

---

## 0.1 用户认证接口（注册 / 登录 / token 登录态 / 资料修改）

> 安全设计：密码**不存明文**——每用户随机 16 字节盐 + SHA-256 哈希（`pwd_salt` / `pwd_hash`）；
> 登录签发 48 位随机 token 存 `shi_tokens` 表（7 天过期），受保护接口未携带有效 token 统一返回 `{code:401}`。

### POST /api/shi/user/register —— 注册

```json
// 请求
{ "phone": "13800002423", "nickname": "石子卉", "password": "123456" }
// 响应
{ "code": 0, "msg": "注册成功，请登录", "data": { "phone": "13800002423", "nickname": "石子卉" } }
```

错误码：`1` 手机号格式不正确；`2` 昵称 2-12 字符；`3` 密码 6-20 位；`4` 手机号已注册。

### POST /api/shi/user/login —— 登录（签发 token）

```json
// 请求
{ "phone": "13800002423", "password": "123456" }
// 响应
{ "code": 0, "msg": "登录成功", "data": {
  "token": "6942db1c62b71f6c...（48 位）",
  "user": { "phone": "138****2423", "nickname": "石子卉", "sign": "...", "vip": false }
} }
```

### GET /api/shi/user/profile —— 获取当前用户信息（需登录）

请求头：`Authorization: Bearer <token>`；未携带/过期返回 `{ "code": 401, "msg": "未登录或登录已过期" }`。

```json
{ "code": 0, "msg": "ok", "data": { "phone": "138****2423", "nickname": "石子卉", "sign": "用镜头记录生活…", "created_at": "..." } }
```

### PUT /api/shi/user/profile —— 修改资料（昵称/签名，需登录）

```json
// 请求（携带 token）
{ "nickname": "修图小石Pro", "sign": "用镜头记录生活" }
// 响应
{ "code": 0, "msg": "资料已保存", "data": { "nickname": "修图小石Pro", "sign": "用镜头记录生活" } }
```

### POST /api/shi/user/logout —— 退出登录（注销 token，需登录）

```json
{ "code": 0, "msg": "已退出登录", "data": null }
```

---

## 0.2 后台管理接口（3 实体 × 列表/新增/编辑/删除 = 12 个，全部需登录）

> 路由前缀 `/api/shi/admin`，**所有接口经 `requireAuth` 中间件拦截**：未携带有效 token 统一返回
> `{ "code": 401, "msg": "未登录或登录已过期", "data": null }`。前端页面同时做登录态拦截。

| 实体 | 接口 | 说明 |
| --- | --- | --- |
| 模板 | GET /api/shi/admin/templates?page&size&kw | 分页列表，kw 模糊搜索名称/分类/创作者 |
| 模板 | POST /api/shi/admin/templates | 新增（name/category 必填，其余缺省填默认值） |
| 模板 | PUT /api/shi/admin/templates/:id | 编辑（仅更新传入字段） |
| 模板 | DELETE /api/shi/admin/templates/:id | 删除 |
| 作品 | GET/POST /api/shi/admin/works、PUT/DELETE .../:id | 同上（title 必填，日期缺省填当天） |
| 教程 | GET/POST /api/shi/admin/articles、PUT/DELETE .../:id | 同上（title 必填） |

```json
// GET /api/shi/admin/templates?page=1&size=3（携带 token）
{ "code": 0, "msg": "ok", "data": { "total": 10, "page": 1, "size": 3, "list": [ { "id": 101, "name": "胶片复古", ... } ] } }
// POST 新增
{ "code": 0, "msg": "新增成功", "data": { "id": 111 } }
// PUT 更新
{ "code": 0, "msg": "更新成功", "data": { "id": 111 } }
// DELETE 删除（id 不存在时返回 code 4）
{ "code": 0, "msg": "删除成功", "data": { "id": 111 } }
```

---

## 1. AI 问答

### POST /api/ai/chat —— 检索增强问答（RAG，支持 SSE 流式）

| 项目 | 说明 |
| --- | --- |
| 方法 | POST |
| Content-Type | application/json |
| 请求参数 | `sessionId`（string，前端生成的会话 id）、`message`（string，≤1000 字）、`stream`（boolean，可选） |

请求示例：

```json
{ "sessionId": "hh-abc123", "message": "醒图会员多少钱一个月？", "stream": false }
```

响应示例（stream=false）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "reply": "- 醒图会员每月 18 元。\n- 支持随时取消。\n\n来源：《xingtu-guide.txt》(#1)",
    "sources": [
      { "filename": "xingtu-guide.txt", "seq": 1, "score": 0.181 },
      { "filename": "xingtu-guide.txt", "seq": 0, "score": 0.0589 }
    ]
  }
}
```

`stream=true` 时返回 `text/event-stream`：

```
data: {"delta":"醒图会员"}
data: {"delta":"每月 18 元"}
...
data: {"done":true,"sources":[...]}
```

错误码：`1` 参数缺失；`5001` 大模型调用失败（含限流自动重试与备用模型降级）。

### GET /api/ai/history?sessionId=xxx —— 会话历史回放

```json
{ "code": 0, "msg": "ok", "data": [
  { "id": 1, "role": "user", "content": "你好", "sources_json": null, "created_at": "..." }
] }
```

### DELETE /api/ai/history?sessionId=xxx —— 清空会话

```json
{ "code": 0, "msg": "ok", "data": null }
```

### GET /api/ai/health —— 健康检查（含数据库连通性）

```json
{ "code": 0, "msg": "ok", "data": { "db": "up", "model": "qiniu/conatus-free" } }
```

---

## 2. 知识库管理（RAG 选题必做模块）

### POST /api/kb/upload —— 上传 + 解析 + 切分 + 向量化入库

| 项目 | 说明 |
| --- | --- |
| 方法 | POST（multipart/form-data） |
| 表单字段 | `file`：.txt / .md / .pdf，≤5MB |
| 后端处理 | pdf-parse 解析 → 按 500 字符（80 重叠）句子边界切分 → 中文分词 TF-IDF 词频向量化（tokens_json）→ 写入 kb_documents / kb_chunks |

响应示例：

```json
{ "code": 0, "msg": "ok", "data": { "id": 1, "filename": "醒图使用说明.txt", "chunks": 2 } }
```

错误码：`1` 未收到文件；`2` 解析后无文本；`5002` 解析失败。

### GET /api/kb/documents —— 文档列表

```json
{ "code": 0, "msg": "ok", "data": [
  { "id": 1, "filename": "xingtu-guide.txt", "filetype": "txt", "size": 1890,
    "chunk_count": 2, "status": "parsed", "error": null, "created_at": "..." }
] }
```

### GET /api/kb/documents/:id/chunks —— 查看文档片段（调试用）

```json
{ "code": 0, "msg": "ok", "data": [ { "id": 1, "seq": 0, "content": "..." } ] }
```

### DELETE /api/kb/documents/:id —— 删除文档及其全部片段与磁盘文件

```json
{ "code": 0, "msg": "ok", "data": { "id": 1 } }
```

错误码：`3` 文档不存在；`5005` 删除失败。
