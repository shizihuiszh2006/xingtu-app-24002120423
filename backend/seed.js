// seed.js ------ 业务数据种子（幂等：仅当对应表为空时插入，与 data/shi_data.js 原始数据一致）
// 学号：24002120423  姓名：石子卉  时间：2026-12-05 ~ 2026-12-09
const { pool } = require('./db');

async function seed() {
  // 1. 首页推荐作品流
  const [[f]] = await pool.query('SELECT COUNT(*) AS n FROM shi_feed');
  if (!f.n) {
    await pool.query(`INSERT INTO shi_feed (id, title, author, likes, tag, cover) VALUES
      (1,'春日氛围感人像调色','光影小鹿',12840,'调色','home1'),
      (2,'一键磨皮·自然裸妆教程','修图研究所',9632,'人像','home2'),
      (3,'胶片风滤镜参数全公开','胶片日记',7415,'滤镜','home3'),
      (4,'夜景人像这样修才高级','夜行摄影',6288,'夜景','home4'),
      (5,'证件照换底色保姆级教程','办公小能手',5103,'实用','home5'),
      (6,'夏日清爽清新色调','柠檬汽水',4890,'调色','home6')`);
    console.log('[seed] shi_feed 已插入 6 条');
  }

  // 2. 模板中心（详情页比列表多：作者/简介/适用场景）
  const [[t]] = await pool.query('SELECT COUNT(*) AS n FROM shi_templates');
  if (!t.n) {
    await pool.query(`INSERT INTO shi_templates (id, name, category, use_count, cover, author, description, tips) VALUES
      (101,'胶片复古','滤镜',88210,'tpl1','胶片日记','模拟柯达胶片的颗粒感与暖调偏色，高光泛黄、阴影偏青，适合旅行与街拍照片，一键即可还原胶片时代的氛围。','旅行记录 / 街拍 / 复古写真'),
      (102,'奶油质感','滤镜',65120,'tpl2','修图研究所','降低对比度并提亮中间调，整体呈现奶油般的柔滑质感，特别适合美食、静物与室内人像。','美食拍摄 / 静物 / 室内人像'),
      (103,'极简白底证件照','实用工具',120400,'tpl3','官方模板库','智能识别背景并替换为标准白底，自动裁切一寸/二寸比例，支持微调曝光保证面部均匀。','证件照 / 简历照片 / 签证照'),
      (104,'日系小清新','滤镜',52330,'tpl4','柠檬汽水','偏青绿的冷调与轻微过曝，营造日系写真的通透感，建议搭配低饱和调色使用。','日常记录 / 校园写真 / 郊游'),
      (105,'赛博朋克霓虹','特效',41200,'tpl5','夜行摄影','高饱和紫青撞色叠加霓虹光晕，暗部提亮并加轻微色偏，让夜景照片瞬间拥有未来感。','夜景 / 城市地标 / 演唱会'),
      (106,'人像精修套装','人像',97760,'tpl6','修图研究所','包含磨皮、瘦脸、大眼、美白四步精修流程，参数已按亚洲人肤色调校，可逐项微调强度。','人像写真 / 自拍精修 / 证件照'),
      (107,'老照片修复','实用工具',38870,'tpl7','光影小鹿','AI 增强分辨率并修复折痕划痕，自动还原褪色区域的色彩，让老照片重获新生。','家庭老照片 / 纪念照 / 历史资料'),
      (108,'油画艺术风','特效',29450,'tpl8','胶片日记','将照片转为厚涂油画笔触效果，边缘保留主体轮廓，色彩层次接近印象派画风。','风景照 / 宠物照 / 创意头像'),
      (109,'九宫格拼图','拼图',71230,'tpl9','官方模板库','九张照片按经典九宫格排布，支持单格替换与整体边距调节，导出即为标准社交尺寸。','社交媒体 / 探店合集 / 周记'),
      (110,'海报边框','拼图',33910,'tpl10','办公小能手','内置 12 款电影感海报边框，自动留白排布标题区域，适合制作封面与节日海报。','封面图 / 海报 / 节日祝福')`);
    console.log('[seed] shi_templates 已插入 10 条');
  }

  // 3. 我的作品
  const [[w]] = await pool.query('SELECT COUNT(*) AS n FROM shi_works');
  if (!w.n) {
    await pool.query(`INSERT INTO shi_works (id, title, updated, size, status, cover) VALUES
      (201,'毕业照精修','2026-09-28','3.2MB','已导出','work1'),
      (202,'旅行vlog封面','2026-09-25','2.8MB','草稿','work2'),
      (203,'证件照-蓝底','2026-09-20','1.1MB','已导出','work3'),
      (204,'美食探店九宫格','2026-09-15','5.6MB','已导出','work4'),
      (205,'老照片修复-全家福','2026-09-08','4.3MB','草稿','work5')`);
    console.log('[seed] shi_works 已插入 5 条');
  }

  // 4. 教程资讯
  const [[a]] = await pool.query('SELECT COUNT(*) AS n FROM shi_articles');
  if (!a.n) {
    await pool.query(`INSERT INTO shi_articles (id, title, date, views, cate) VALUES
      (301,'新手必看：醒图五大核心功能详解','2026-09-30',15200,'入门教程'),
      (302,'如何用醒图做出杂志封面质感','2026-09-27',9830,'进阶技巧'),
      (303,'批量修图效率提升指南','2026-09-24',7660,'效率工具'),
      (304,'色彩理论基础与人像调色','2026-09-20',6410,'进阶技巧'),
      (305,'证件照一键换底色的正确姿势','2026-09-16',11240,'实用功能')`);
    console.log('[seed] shi_articles 已插入 5 条');
  }

  // 5. 滤镜列表（编辑器用，css 为 CSS filter 参数）
  const [[fl]] = await pool.query('SELECT COUNT(*) AS n FROM shi_filters');
  if (!fl.n) {
    await pool.query(`INSERT INTO shi_filters (id, name, css) VALUES
      ('none','原图',''),
      ('film','胶片','sepia(.4) saturate(1.2)'),
      ('cream','奶油','brightness(1.1) saturate(.85)'),
      ('fresh','清新','saturate(1.3) hue-rotate(8deg)'),
      ('cyber','赛博','hue-rotate(280deg) saturate(1.6)'),
      ('oil','油画','contrast(1.25) saturate(1.35)')`);
    console.log('[seed] shi_filters 已插入 6 条');
  }

  // 6. 模板分类
  const [[c]] = await pool.query('SELECT COUNT(*) AS n FROM shi_categories');
  if (!c.n) {
    await pool.query(`INSERT INTO shi_categories (name, sort) VALUES
      ('滤镜',1),('人像',2),('特效',3),('拼图',4),('实用工具',5)`);
    console.log('[seed] shi_categories 已插入 5 条');
  }

  // 7. 后台统计指标（weekTrend 供折线图，其余为统计卡片）
  const [[s]] = await pool.query('SELECT COUNT(*) AS n FROM shi_stats');
  if (!s.n) {
    await pool.query(`INSERT INTO shi_stats (metric, value) VALUES
      ('total_users',128450),('today_active',23410),('total_works',876320),
      ('mon',12030),('tue',14220),('wed',13560),('thu',16890),('fri',18320),('sat',21040),('sun',23410)`);
    console.log('[seed] shi_stats 已插入 10 条');
  }

  // 8. 测试用户（密码为 SHA-256 加盐哈希，明文仅用于演示提示）
  const [[u]] = await pool.query('SELECT COUNT(*) AS n FROM shi_users');
  if (!u.n) {
    const crypto = require('crypto');
    const mk = pwd => {
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = crypto.createHash('sha256').update(salt + pwd).digest('hex');
      return [salt, hash];
    };
    const [s1, h1] = mk('123456');
    const [s2, h2] = mk('123456');
    await pool.query(
      'INSERT INTO shi_users (phone, nickname, sign, pwd_salt, pwd_hash) VALUES (?,?,?,?,?),(?,?,?,?,?)',
      ['13800002423', '石子卉', '用镜头记录生活，用醒图留住色彩。', s1, h1,
       '13900000001', '演示用户', '醒图真好用！', s2, h2]);
    console.log('[seed] shi_users 已插入 2 条（13800002423 / 13900000001，密码均为 123456）');
  }
}

module.exports = { seed };
