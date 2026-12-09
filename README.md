# 醒图 App 手机版仿站 —— 高级网页设计 I 期末试题

> 学号：**24002120423**　　姓名：**石子卉**
> 选题原型：醒图 App（图片编辑类手机 App）　　模仿形式：**手机版 App 界面**
> 代码仓库：<https://github.com/shizihuiszh2006/xingtu-app-24002120423>（公开）
> 备份仓库：<https://gitee.com/neusoft_wangyao_jsj/web-project-shizihui>

---

## 一、项目介绍

本项目按期末试题第 1 条要求，完成一个**手机 APP 形态**的模仿与设计——对图片编辑类 App
「醒图」进行移动端界面还原。网站整体以**手机屏幕布局**呈现：桌面浏览器访问时居中显示
430px 宽的手机外框（含模拟状态栏与机身圆角），手机访问时自动全屏，还原真实 App 观感。

核心 App 特征设计：
- **底部 Tab 导航栏**：首页 / 模板 / 编辑（中央凸起大按钮）/ 我的 / 登录，App 最典型的导航形态
- **模拟手机状态栏**：时间、信号、电量，强化手机 App 沉浸感
- **移动端优先布局**：双列瀑布流、横向滑动卡片条、下拉筛选 Chips、底部弹出交互逻辑
- **页面层级**：首页（一级）→ 模板中心（二级栏目页）→ 模板详情（三级内容页），层级清晰

醒图是一款图片编辑工具，核心功能包括人像精修、智能抠图、滤镜调色、智能拼图等。
本仿站提取其品牌主色（活力橙 `#ff6b35`）与深色影调风格。

---

## 二、技术架构

| 层级 | 技术选型 | 说明 |
| --- | --- | --- |
| 结构层 | 原生 HTML5 | 语义化标签，8 个页面，首页命名 index.html |
| 表现层 | 原生 CSS3 | CSS 变量统一主题、Grid/Flex 布局、移动端优先媒体查询 |
| 行为层 | 原生 JavaScript (ES5+) | IIFE 模块化封装，无 jQuery / Vue / React 依赖 |
| 数据层 | 本地 Mock 数据源 | `js/shi_data.js` 6 张数据表 + `shiFetch()` 统一异步接口 |
| 图形层 | 运行时 SVG 绘制 | 全部封面、图标、图表由代码实时生成，零位图资源 |

**明确未使用**（试题第 10 条）：表格布局、Bootstrap、Flash、jQuery、Vue、react、tailwind。
**全部资源本地化**（试题第 9 条）：无网络图片 / CSS / JS / 字体，图形用 SVG 技术实现。

---

## 三、目录结构

```
shi-xingtu-app/
├── index.html          首页（一级页面）
├── templates.html      模板中心（二级栏目页）
├── detail.html         模板详情（三级内容页）
├── edit.html           修图编辑器（内容页面）
├── profile.html        我的（个人设置）
├── admin.html          后台管理页面
├── login.html          登录页
├── about.html          关于我们
├── README.md           项目说明文档（本文件）
├── css/
│   └── shi_style.css   全局样式表（移动端优先）
├── js/
│   ├── shi_data.js     Mock 数据源（6 张数据表 + 异步接口）
│   ├── shi_utils.js    通用工具库（SVG 生成器 / 图表 / Toast）
│   └── shi_main.js     页面业务逻辑
└── images/             图片独立目录（预留，项目图形均由 SVG 代码生成）
```

---

## 四、页面清单（8 页）与数据接口（8 处）

| 序号 | 文件 | 页面类型 | 说明 |
| --- | --- | --- | --- |
| 1 | index.html | 一级 · 首页 | Hero、功能宫格、横滑模板条、推荐瀑布流 |
| 2 | templates.html | 二级 · 栏目页 | 分类筛选 + 分页 |
| 3 | detail.html | 三级 · 内容页 | 详情、调色滑块、收藏/使用 |
| 4 | edit.html | 内容页 | 修图编辑器：实时滤镜预览 |
| 5 | profile.html | 个人设置（我的） | 作品列表、设置表单、开关 |
| 6 | admin.html | 后台管理 | 统计卡片、折线图、环形图、数据表 |
| 7 | login.html | 登录页 | 手机号+密码校验 |
| 8 | about.html | 关于页 | 品牌介绍、技术说明 |

| 接口序号 | 数据表 | 调用页面 | 数据量 |
| --- | --- | --- | --- |
| 1 | shiFeed 首页推荐流 | index.html | 6 条 |
| 2 | shiTemplates 模板 | templates.html / index.html | 10 条 |
| 3 | shiWorks 我的作品 | profile.html | 5 条 |
| 4 | shiDashboard 后台统计 | admin.html | 4 组统计+趋势+排名 |
| 5 | shiFeed+shiTemplates 组合查询 | detail.html | 16 条合并 |
| 6 | shiArticles 教程资讯 | index.html | 5 条 |
| 7 | shiFilters 滤镜列表 | edit.html | 6 条 |
| 8 | shiFeed 画布复用 | edit.html | 1 条 |

---

## 五、命名规范（试题第 3、4 条）

- **选择器前缀 `shi_`**：取姓名"石"的拼音，全部 id / class 均以 `shi` 开头，示例：

| 选择器 | 含义 |
| --- | --- |
| `#shi_app` | 手机屏幕容器 |
| `#shi_header` / `#shi_tabbar` / `#shi_statusbar` | 顶栏 / 底部导航 / 状态栏 |
| `#shi_home_feed` | 首页推荐流 |
| `#shi_tpl_grid` / `#shi_tpl_chips` / `#shi_tpl_pager` | 模板网格 / 筛选 / 分页 |
| `#shi_detail_title` / `#shi_detail_cover` | 详情页标题 / 封面 |
| `#shi_stat_grid` / `#shi_week_chart` / `#shi_rank_list` | 后台统计 / 折线图 / 排行 |
| `#shi_login_form` / `#shi_pf_nick` | 登录表单 / 昵称字段 |
| `#shi_toast` / `#shi_totop` | 轻提示 / 返回顶部 |

- 首页命名为 `index.html`；目录名与文件名全部英文；图片有独立 `images/` 目录。
- 每个页面 `<title>` 与注释均包含完整学号 **24002120423** 和姓名 **石子卉**。

---

## 六、JavaScript 效果清单（共 16 项，超过 6 项下限）

1. 底部 Tab 栏自动高亮当前页
2. 顶部实时搜索（防抖）
3. 骨架屏加载动画
4. 8 处异步接口动态渲染
5. 模板分类实时筛选（Chips）
6. 分页组件（边界禁用态）
7. 详情页调色滑块实时联动
8. 编辑器滤镜实时预览（CSS filter 切换）
9. 数字滚动动画（缓动 + 兜底）
10. SVG 折线图绘制
11. SVG 环形占比图
12. 排名条进度动画
13. 卡片入场淡入动画
14. 登录表单正则校验（手机号/密码）
15. 自定义开关 Switch 组件
16. 轻提示 Toast + 返回顶部

---

## 七、运行指南

1. 进入项目根目录，**双击 `index.html`** 用 Chrome / Edge 打开即可，无需联网、无需安装依赖。
2. 桌面浏览时页面显示为居中手机外框；按 F12 切换设备模拟可体验真实手机比例。
3. 可选：本地服务器访问——在根目录执行 `python -m http.server 8080` 后访问 `http://localhost:8080`。

浏览器要求：Chrome 90+ / Edge 90+ / Firefox 88+ / Safari 14+（需支持 CSS Grid、CSS 变量、aspect-ratio）。

---

## 八、Git 提交规范示例

```
feat: 初始化手机版App项目结构，建立css/js/data/images分层
feat: 完成首页index.html，含底部Tab栏与状态栏App形态
feat: 完成模板中心templates.html，实现分类筛选与分页
feat: 完成模板详情detail.html与修图编辑器edit.html
feat: 完成个人设置profile.html与登录页login.html
feat: 完成后台管理admin.html，实现统计图表
style: 补充移动端适配与桌面手机外框
docs: 补充README项目说明文档
```

---

## 六、LLM 应用设计实验（RAG 知识库问答，选型 2）

在原仿站基础上，按《LLM 应用设计实验指导书》完成 **知识库管理（RAG）** 方向：
基于本地文件（TXT / MD / PDF）的上传与解析，构建醒图 App 专属智能客服。

### 6.1 功能清单

- **hh 悬浮球**：首页 / 模板中心 / 模板详情三个页面右下角的橙色圆形悬浮球，
  可随时**拖动**（位置记忆在 localStorage），点击展开聊天面板
- **RAG 问答**：提问 → 向量检索知识库 Top-K 片段 → 拼装提示词 → 七牛云大模型生成 →
  回答末尾标注**引用来源**（文档名 + 片段序号），SSE 流式输出
- **知识库管理页**（knowledge.html）：文件上传（支持拖拽，.txt/.md/.pdf ≤5MB）、
  解析切分、向量化入库、文档列表、删除
- **多轮上下文**：会话 id + 最近 6 条历史消息持久化在 MySQL，可清空会话

### 6.2 技术架构（四层）

| 层次 | 技术实现 |
| --- | --- |
| 表现层 | 原生 HTML/CSS/JS：悬浮球 `css/shi_hh.css` + `js/shi_hh.js`，知识库页 `css/shi_kb.css` + `js/shi_kb.js` |
| 中间层 | Node.js + Express（端口 **8423**，学号后三位），API Key 仅存服务端 `.env`，统一响应 `{code,msg,data}` |
| 模型服务层 | 七牛云 AI 大模型推理（OpenAI 兼容 `https://api.qnaigc.com/v1`，模型 `qiniu/conatus-free`，限流时自动降级备用模型） |
| 数据层 | MySQL 8.0（`shi_llm_kb` 库：kb_documents / kb_chunks / chat_sessions / chat_messages） |

> 向量化说明：七牛云未提供 embeddings 接口（实测 /v1/embeddings 404），
> 故由 Node 后端本地向量化——中文双字分词 + TF-IDF 词频向量存 MySQL，检索时余弦相似度召回 Top-K。

### 6.3 启动步骤

```bash
# 1. 安装后端依赖
cd backend
npm install

# 2. 配置 backend/.env（LLM_API_KEY / LLM_BASE_URL / LLM_MODEL / DB_* / PORT=8423）

# 3. 启动（自动建库建表 shi_llm_kb，并托管前端静态页面）
npm start
# => http://localhost:8423

# 4. 浏览器访问
#    首页（含 hh 悬浮球）：http://localhost:8423/index.html
#    知识库管理：http://localhost:8423/knowledge.html
```

接口清单见 `24002120423-shizihui-interface.md`，建表 SQL 与测试数据见 `24002120423-shizihui-database.md`，
提示词记录见 `24002120423-shizihui-prompt.md`，工程约定见 `agents.md`。注意：`backend/.env`、`node_modules/` 已加入 `.gitignore`，
API Key 不出现在任何前端代码与提交记录中。

---

**学号：24002120423　　姓名：石子卉　　日期：2026 年 10 月**
