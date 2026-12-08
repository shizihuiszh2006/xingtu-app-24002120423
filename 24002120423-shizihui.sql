-- MySQL dump 10.13  Distrib 8.0.30, for Win64 (x86_64)
--
-- Host: localhost    Database: shi_llm_kb
-- ------------------------------------------------------
-- Server version	8.0.30

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `shi_llm_kb`
--

/*!40000 DROP DATABASE IF EXISTS `shi_llm_kb`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `shi_llm_kb` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `shi_llm_kb`;

--
-- Table structure for table `shi_articles`
--

DROP TABLE IF EXISTS `shi_articles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shi_articles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(128) NOT NULL COMMENT '教程标题',
  `date` date NOT NULL COMMENT '发布日期',
  `views` int NOT NULL DEFAULT '0' COMMENT '阅读量',
  `cate` varchar(32) NOT NULL COMMENT '教程分类',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=307 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='教程资讯';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shi_articles`
--

LOCK TABLES `shi_articles` WRITE;
/*!40000 ALTER TABLE `shi_articles` DISABLE KEYS */;
INSERT INTO `shi_articles` VALUES (301,'新手必看：醒图五大核心功能详解','2026-09-30',15200,'入门教程','2026-12-08 14:01:13'),(302,'如何用醒图做出杂志封面质感','2026-09-27',9830,'进阶技巧','2026-12-08 14:01:13'),(303,'批量修图效率提升指南','2026-09-24',7660,'效率工具','2026-12-08 14:01:13'),(304,'色彩理论基础与人像调色','2026-09-20',6410,'进阶技巧','2026-12-08 14:01:13'),(305,'证件照一键换底色的正确姿势','2026-09-16',11240,'实用功能','2026-12-08 14:01:13');
/*!40000 ALTER TABLE `shi_articles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shi_categories`
--

DROP TABLE IF EXISTS `shi_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shi_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(32) NOT NULL COMMENT '分类名',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序',
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='模板分类';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shi_categories`
--

LOCK TABLES `shi_categories` WRITE;
/*!40000 ALTER TABLE `shi_categories` DISABLE KEYS */;
INSERT INTO `shi_categories` VALUES (1,'滤镜',1),(2,'人像',2),(3,'特效',3),(4,'拼图',4),(5,'实用工具',5);
/*!40000 ALTER TABLE `shi_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shi_chat_messages`
--

DROP TABLE IF EXISTS `shi_chat_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shi_chat_messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `session_id` varchar(64) NOT NULL COMMENT '所属会话 id',
  `role` enum('user','assistant') NOT NULL COMMENT '消息角色',
  `content` mediumtext NOT NULL COMMENT '消息内容',
  `sources_json` text COMMENT '引用来源 JSON（assistant 专用）',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_session` (`session_id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='消息表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shi_chat_messages`
--

LOCK TABLES `shi_chat_messages` WRITE;
/*!40000 ALTER TABLE `shi_chat_messages` DISABLE KEYS */;
INSERT INTO `shi_chat_messages` VALUES (1,'test-001','user','你好，你是谁？',NULL,'2026-12-06 11:36:42'),(2,'test-001','assistant','你好，我是 **hh**，醒图 App 的智能客服。  \n\n我可以帮你解答醒图 App 的使用问题，比如：\n\n- 人像精修、智能抠图、滤镜调色  \n- 智能拼图、模板中心  \n- 功能规则与操作建议  \n\n有什么醒图相关的问题，都可以问我～','[]','2026-12-06 11:37:13'),(3,'test-002','user','醒图会员多少钱一个月？能随时取消吗？',NULL,'2026-12-06 11:40:58'),(4,'test-002','user','醒图会员多少钱一个月？能随时取消吗？',NULL,'2026-12-06 11:41:28'),(5,'test-002','assistant','- 醒图会员每月 **18 元**。\n- 支持 **随时取消**，开通后可按需关闭，不会产生额外绑定问题。\n\n来源：《xingtu-guide.txt》(#1 六-1)','[{\"filename\":\"xingtu-guide.txt\",\"seq\":1,\"score\":0.181},{\"filename\":\"xingtu-guide.txt\",\"seq\":0,\"score\":0.0589}]','2026-12-06 11:41:29'),(6,'hh-mxbarl2x-9wxk78','user','醒图会员多少钱一个月？',NULL,'2026-12-06 11:43:58'),(7,'hh-mxbarl2x-9wxk78','assistant','醒图会员每月 **18元**，可以随时取消～ 😊\n\n来源：xingtu-guide.txt(片段1)','[{\"filename\":\"xingtu-guide.txt\",\"seq\":1,\"score\":0.1331},{\"filename\":\"xingtu-guide.txt\",\"seq\":0,\"score\":0.0931}]','2026-12-06 11:44:03'),(8,'hh-mxbaypsd-bwdjwu','user','醒图会员一个月多少钱',NULL,'2026-12-06 11:49:31'),(9,'hh-mxbaypsd-bwdjwu','assistant','醒图会员是 **18 元/月**，开通后可使用部分高级滤镜和素材，且 **可随时取消**。\n\n来源：《xingtu-guide.txt》(片段1)','[{\"filename\":\"xingtu-guide.txt\",\"seq\":1,\"score\":0.1331},{\"filename\":\"xingtu-guide.txt\",\"seq\":0,\"score\":0.0931}]','2026-12-06 11:49:32'),(10,'s-rename-test','user','会员多少钱一个月？',NULL,'2026-12-08 14:40:22'),(11,'s-rename-test','assistant','醒图会员每月 **18 元**，可随时取消。\n\n来源：xingtu-guide.txt(片段1)','[{\"filename\":\"xingtu-guide.txt\",\"seq\":1,\"score\":0.1883}]','2026-12-08 14:40:24');
/*!40000 ALTER TABLE `shi_chat_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shi_chat_sessions`
--

DROP TABLE IF EXISTS `shi_chat_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shi_chat_sessions` (
  `id` varchar(64) NOT NULL COMMENT '前端生成的会话 id',
  `title` varchar(128) NOT NULL DEFAULT '新会话',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='会话表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shi_chat_sessions`
--

LOCK TABLES `shi_chat_sessions` WRITE;
/*!40000 ALTER TABLE `shi_chat_sessions` DISABLE KEYS */;
INSERT INTO `shi_chat_sessions` VALUES ('hh-mxbarl2x-9wxk78','醒图会员多少钱一个月？','2026-12-06 11:43:58'),('hh-mxbaypsd-bwdjwu','醒图会员一个月多少钱','2026-12-06 11:49:31'),('s-rename-test','会员多少钱一个月？','2026-12-08 14:40:22'),('test-001','你好，你是谁？','2026-12-06 11:36:42'),('test-002','醒图会员多少钱一个月？能随时取消吗？','2026-12-06 11:40:58');
/*!40000 ALTER TABLE `shi_chat_sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shi_feed`
--

DROP TABLE IF EXISTS `shi_feed`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shi_feed` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(128) NOT NULL COMMENT '作品标题',
  `author` varchar(64) NOT NULL COMMENT '作者',
  `likes` int NOT NULL DEFAULT '0' COMMENT '收藏数',
  `tag` varchar(32) NOT NULL COMMENT '标签',
  `cover` varchar(32) NOT NULL COMMENT '封面色板 key',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='首页推荐作品流';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shi_feed`
--

LOCK TABLES `shi_feed` WRITE;
/*!40000 ALTER TABLE `shi_feed` DISABLE KEYS */;
INSERT INTO `shi_feed` VALUES (1,'春日氛围感人像调色','光影小鹿',12840,'调色','home1','2026-12-08 14:01:13'),(2,'一键磨皮·自然裸妆教程','修图研究所',9632,'人像','home2','2026-12-08 14:01:13'),(3,'胶片风滤镜参数全公开','胶片日记',7415,'滤镜','home3','2026-12-08 14:01:13'),(4,'夜景人像这样修才高级','夜行摄影',6288,'夜景','home4','2026-12-08 14:01:13'),(5,'证件照换底色保姆级教程','办公小能手',5103,'实用','home5','2026-12-08 14:01:13'),(6,'夏日清爽清新色调','柠檬汽水',4890,'调色','home6','2026-12-08 14:01:13');
/*!40000 ALTER TABLE `shi_feed` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shi_filters`
--

DROP TABLE IF EXISTS `shi_filters`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shi_filters` (
  `id` varchar(32) NOT NULL COMMENT '滤镜 id',
  `name` varchar(32) NOT NULL COMMENT '滤镜名',
  `css` varchar(128) DEFAULT NULL COMMENT 'CSS filter 滤镜参数',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='滤镜列表（编辑器用）';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shi_filters`
--

LOCK TABLES `shi_filters` WRITE;
/*!40000 ALTER TABLE `shi_filters` DISABLE KEYS */;
INSERT INTO `shi_filters` VALUES ('cream','奶油','brightness(1.1) saturate(.85)'),('cyber','赛博','hue-rotate(280deg) saturate(1.6)'),('film','胶片','sepia(.4) saturate(1.2)'),('fresh','清新','saturate(1.3) hue-rotate(8deg)'),('none','原图',''),('oil','油画','contrast(1.25) saturate(1.35)');
/*!40000 ALTER TABLE `shi_filters` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shi_kb_chunks`
--

DROP TABLE IF EXISTS `shi_kb_chunks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shi_kb_chunks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `doc_id` int NOT NULL COMMENT '所属文档 id',
  `seq` int NOT NULL DEFAULT '0' COMMENT '片段序号',
  `content` mediumtext NOT NULL COMMENT '片段原文',
  `tokens_json` mediumtext NOT NULL COMMENT '向量化结果（词频 JSON）',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_doc` (`doc_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='知识库片段与向量表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shi_kb_chunks`
--

LOCK TABLES `shi_kb_chunks` WRITE;
/*!40000 ALTER TABLE `shi_kb_chunks` DISABLE KEYS */;
INSERT INTO `shi_kb_chunks` VALUES (3,2,0,'醒图 App 使用说明（测试知识文档）\n\n一、关于醒图\n醒图是一款图片编辑类手机 App，提供人像精修、智能抠图、滤镜调色、智能拼图等核心功能。\nApp 主色调为活力橙色，界面包含修图、灵感、我的三个底部标签页。\n\n二、人像精修\n1. 进入修图页选择一张照片后，点击底部工具栏的\"人像\"按钮。\n2. 可使用磨皮、瘦脸、大眼、美白等功能，拖动滑块调节强度，取值 0-100。\n3. 建议磨皮强度不超过 60，避免皮肤失去质感。\n\n三、智能抠图\n1. 选择照片后点击\"抠图\"功能，App 会自动识别主体。\n2. 支持手动涂抹补充选区，或使用橡皮擦除多余部分。\n3. 抠图完成后可以更换背景，内置纯色、渐变与风景三类背景素材。\n\n四、滤镜调色\n1. 底部\"滤镜\"页签提供美食、风景、人像、胶片等 6 大类共 48 款滤镜。\n2. 点击\"调色\"可手动调节亮度、对比度、饱和度、色温、锐化 5 个参数。\n3. 滤镜可叠加使用，长按滤镜图标可对比原图效果。\n\n五、智能拼图\n1. 最多支持 9 张照片拼图，提供模板拼图、自由拼图、拼接长图三种模式。\n2.','{\"48\":1,\"60\":1,\"100\":1,\"醒图\":3,\"使用\":4,\"用说\":1,\"说明\":1,\"测试\":1,\"试知\":1,\"知识\":1,\"识文\":1,\"文档\":1,\"一\":1,\"关于\":1,\"于醒\":1,\"图是\":1,\"是一\":1,\"一款\":1,\"款图\":1,\"图片\":1,\"片编\":1,\"编辑\":1,\"辑类\":1,\"类手\":1,\"手机\":1,\"提供\":3,\"供人\":1,\"人像\":4,\"像精\":2,\"精修\":2,\"智能\":4,\"能抠\":2,\"抠图\":4,\"滤镜\":6,\"镜调\":2,\"调色\":3,\"能拼\":2,\"拼图\":5,\"图等\":1,\"等核\":1,\"核心\":1,\"心功\":1,\"功能\":3,\"主色\":1,\"色调\":1,\"调为\":1,\"为活\":1,\"活力\":1,\"力橙\":1,\"橙色\":1,\"界面\":1,\"面包\":1,\"包含\":1,\"含修\":1,\"修图\":2,\"灵感\":1,\"我的\":1,\"的三\":1,\"三个\":1,\"个底\":1,\"底部\":3,\"部标\":1,\"标签\":1,\"签页\":1,\"二\":1,\"进入\":1,\"入修\":1,\"图页\":1,\"页选\":1,\"选择\":2,\"择一\":1,\"一张\":1,\"张照\":2,\"照片\":3,\"片后\":2,\"点击\":3,\"击底\":1,\"部工\":1,\"工具\":1,\"具栏\":1,\"栏的\":1,\"按钮\":1,\"可使\":1,\"用磨\":1,\"磨皮\":2,\"瘦脸\":1,\"大眼\":1,\"美白\":1,\"白等\":1,\"等功\":1,\"拖动\":1,\"动滑\":1,\"滑块\":1,\"块调\":1,\"调节\":2,\"节强\":1,\"强度\":2,\"取值\":1,\"建议\":1,\"议磨\":1,\"皮强\":1,\"度不\":1,\"不超\":1,\"超过\":1,\"避免\":1,\"免皮\":1,\"皮肤\":1,\"肤失\":1,\"失去\":1,\"去质\":1,\"质感\":1,\"三\":1,\"择照\":1,\"后点\":1,\"会自\":1,\"自动\":1,\"动识\":1,\"识别\":1,\"别主\":1,\"主体\":1,\"支持\":2,\"持手\":1,\"手动\":2,\"动涂\":1,\"涂抹\":1,\"抹补\":1,\"补充\":1,\"充选\":1,\"选区\":1,\"或使\":1,\"用橡\":1,\"橡皮\":1,\"皮擦\":1,\"擦除\":1,\"除多\":1,\"多余\":1,\"余部\":1,\"部分\":1,\"图完\":1,\"完成\":1,\"成后\":1,\"后可\":1,\"可以\":1,\"以更\":1,\"更换\":1,\"换背\":1,\"背景\":2,\"内置\":1,\"置纯\":1,\"纯色\":1,\"渐变\":1,\"变与\":1,\"与风\":1,\"风景\":2,\"景三\":1,\"三类\":1,\"类背\":1,\"景素\":1,\"素材\":1,\"四\":1,\"页签\":1,\"签提\":1,\"供美\":1,\"美食\":1,\"胶片\":1,\"片等\":1,\"大类\":1,\"类共\":1,\"款滤\":1,\"可手\":1,\"动调\":1,\"节亮\":1,\"亮度\":1,\"对比\":2,\"比度\":1,\"饱和\":1,\"和度\":1,\"色温\":1,\"锐化\":1,\"个参\":1,\"参数\":1,\"镜可\":1,\"可叠\":1,\"叠加\":1,\"加使\":1,\"长按\":1,\"按滤\":1,\"镜图\":1,\"图标\":1,\"标可\":1,\"可对\":1,\"比原\":1,\"原图\":1,\"图效\":1,\"效果\":1,\"五\":1,\"最多\":1,\"多支\":1,\"片拼\":1,\"供模\":1,\"模板\":1,\"板拼\":1,\"自由\":1,\"由拼\":1,\"拼接\":1,\"接长\":1,\"长图\":1,\"图三\":1,\"三种\":1,\"种模\":1,\"模式\":1,\"app\":4}','2026-12-06 11:40:50'),(4,2,1,'个参数。\n3. 滤镜可叠加使用，长按滤镜图标可对比原图效果。\n\n五、智能拼图\n1. 最多支持 9 张照片拼图，提供模板拼图、自由拼图、拼接长图三种模式。\n2. 模板拼图内置 30 种版式，自由拼图支持手动调整每张照片的位置与大小。\n\n六、会员与隐私\n1. 部分高级滤镜与素材需要开通会员，会员每月 18 元，可随时取消。\n2. 所有照片默认仅保存在本地，不会自动上传云端。\n3. 用户可以在\"我的-设置-隐私中心\"申请导出或删除全部数据。\n\n七、常见问题\n1. 导出照片模糊怎么办？请在导出设置中选择\"高清画质\"，会员可导出 4K。\n2. 为什么找不到某款滤镜？部分滤镜已下架或调整为会员专享，可在滤镜页搜索。\n3. App 闪退怎么办？请升级到最新版本，或清理手机内存后重试。','{\"18\":1,\"30\":1,\"个参\":1,\"参数\":1,\"滤镜\":6,\"镜可\":1,\"可叠\":1,\"叠加\":1,\"加使\":1,\"使用\":1,\"长按\":1,\"按滤\":1,\"镜图\":1,\"图标\":1,\"标可\":1,\"可对\":1,\"对比\":1,\"比原\":1,\"原图\":1,\"图效\":1,\"效果\":1,\"五\":1,\"智能\":1,\"能拼\":1,\"拼图\":6,\"最多\":1,\"多支\":1,\"支持\":2,\"张照\":2,\"照片\":4,\"片拼\":1,\"提供\":1,\"供模\":1,\"模板\":2,\"板拼\":2,\"自由\":2,\"由拼\":2,\"拼接\":1,\"接长\":1,\"长图\":1,\"图三\":1,\"三种\":1,\"种模\":1,\"模式\":1,\"图内\":1,\"内置\":1,\"种版\":1,\"版式\":1,\"图支\":1,\"持手\":1,\"手动\":1,\"动调\":1,\"调整\":2,\"整每\":1,\"每张\":1,\"片的\":1,\"的位\":1,\"位置\":1,\"置与\":1,\"与大\":1,\"大小\":1,\"六\":1,\"会员\":5,\"员与\":1,\"与隐\":1,\"隐私\":2,\"部分\":2,\"分高\":1,\"高级\":1,\"级滤\":1,\"镜与\":1,\"与素\":1,\"素材\":1,\"材需\":1,\"需要\":1,\"要开\":1,\"开通\":1,\"通会\":1,\"员每\":1,\"每月\":1,\"元\":1,\"可随\":1,\"随时\":1,\"时取\":1,\"取消\":1,\"所有\":1,\"有照\":1,\"片默\":1,\"默认\":1,\"认仅\":1,\"仅保\":1,\"保存\":1,\"存在\":1,\"在本\":1,\"本地\":1,\"不会\":1,\"会自\":1,\"自动\":1,\"动上\":1,\"上传\":1,\"传云\":1,\"云端\":1,\"用户\":1,\"户可\":1,\"可以\":1,\"以在\":1,\"我的\":1,\"设置\":2,\"私中\":1,\"中心\":1,\"申请\":1,\"请导\":1,\"导出\":4,\"出或\":1,\"或删\":1,\"删除\":1,\"除全\":1,\"全部\":1,\"部数\":1,\"数据\":1,\"七\":1,\"常见\":1,\"见问\":1,\"问题\":1,\"出照\":1,\"片模\":1,\"模糊\":1,\"糊怎\":1,\"怎么\":2,\"么办\":2,\"请在\":1,\"在导\":1,\"出设\":1,\"置中\":1,\"中选\":1,\"选择\":1,\"高清\":1,\"清画\":1,\"画质\":1,\"员可\":1,\"可导\":1,\"为什\":1,\"什么\":1,\"么找\":1,\"找不\":1,\"不到\":1,\"到某\":1,\"某款\":1,\"款滤\":1,\"分滤\":1,\"镜已\":1,\"已下\":1,\"下架\":1,\"架或\":1,\"或调\":1,\"整为\":1,\"为会\":1,\"员专\":1,\"专享\":1,\"可在\":1,\"在滤\":1,\"镜页\":1,\"页搜\":1,\"搜索\":1,\"闪退\":1,\"退怎\":1,\"请升\":1,\"升级\":1,\"级到\":1,\"到最\":1,\"最新\":1,\"新版\":1,\"版本\":1,\"或清\":1,\"清理\":1,\"理手\":1,\"手机\":1,\"机内\":1,\"内存\":1,\"存后\":1,\"后重\":1,\"重试\":1,\"4k\":1,\"app\":1}','2026-12-06 11:40:50');
/*!40000 ALTER TABLE `shi_kb_chunks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shi_kb_documents`
--

DROP TABLE IF EXISTS `shi_kb_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shi_kb_documents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `filename` varchar(255) NOT NULL COMMENT '原始文件名',
  `filetype` varchar(20) NOT NULL COMMENT 'txt/md/pdf',
  `size` int NOT NULL DEFAULT '0' COMMENT '字节数',
  `chunk_count` int NOT NULL DEFAULT '0' COMMENT '切分片段数',
  `status` varchar(20) NOT NULL DEFAULT 'parsed' COMMENT 'parsing/parsed/failed',
  `saved_path` varchar(255) DEFAULT NULL COMMENT '磁盘存储文件名',
  `error` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='知识库文档表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shi_kb_documents`
--

LOCK TABLES `shi_kb_documents` WRITE;
/*!40000 ALTER TABLE `shi_kb_documents` DISABLE KEYS */;
INSERT INTO `shi_kb_documents` VALUES (2,'xingtu-guide.txt','txt',1890,2,'parsed','1796528450619-vpcbed.txt',NULL,'2026-12-06 11:40:50');
/*!40000 ALTER TABLE `shi_kb_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shi_stats`
--

DROP TABLE IF EXISTS `shi_stats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shi_stats` (
  `id` int NOT NULL AUTO_INCREMENT,
  `metric` varchar(64) NOT NULL COMMENT '指标 key',
  `value` bigint NOT NULL DEFAULT '0' COMMENT '指标值',
  PRIMARY KEY (`id`),
  UNIQUE KEY `metric` (`metric`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='后台统计指标';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shi_stats`
--

LOCK TABLES `shi_stats` WRITE;
/*!40000 ALTER TABLE `shi_stats` DISABLE KEYS */;
INSERT INTO `shi_stats` VALUES (1,'total_users',128450),(2,'today_active',23410),(3,'total_works',876320),(4,'mon',12030),(5,'tue',14220),(6,'wed',13560),(7,'thu',16890),(8,'fri',18320),(9,'sat',21040),(10,'sun',23410);
/*!40000 ALTER TABLE `shi_stats` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shi_templates`
--

DROP TABLE IF EXISTS `shi_templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shi_templates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(128) NOT NULL COMMENT '模板名',
  `category` varchar(32) NOT NULL COMMENT '分类',
  `use_count` int NOT NULL DEFAULT '0' COMMENT '使用量',
  `cover` varchar(32) NOT NULL COMMENT '封面色板 key',
  `author` varchar(64) NOT NULL DEFAULT '官方模板库' COMMENT '创作者',
  `description` text COMMENT '模板简介（详情页展示）',
  `tips` varchar(255) DEFAULT NULL COMMENT '适用场景（详情页展示）',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cate` (`category`)
) ENGINE=InnoDB AUTO_INCREMENT=114 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='模板中心';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shi_templates`
--

LOCK TABLES `shi_templates` WRITE;
/*!40000 ALTER TABLE `shi_templates` DISABLE KEYS */;
INSERT INTO `shi_templates` VALUES (101,'胶片复古','滤镜',88210,'tpl1','胶片日记','模拟柯达胶片的颗粒感与暖调偏色，高光泛黄、阴影偏青，适合旅行与街拍照片，一键即可还原胶片时代的氛围。','旅行记录 / 街拍 / 复古写真','2026-12-08 14:01:13'),(102,'奶油质感','滤镜',65120,'tpl2','修图研究所','降低对比度并提亮中间调，整体呈现奶油般的柔滑质感，特别适合美食、静物与室内人像。','美食拍摄 / 静物 / 室内人像','2026-12-08 14:01:13'),(103,'极简白底证件照','实用工具',120400,'tpl3','官方模板库','智能识别背景并替换为标准白底，自动裁切一寸/二寸比例，支持微调曝光保证面部均匀。','证件照 / 简历照片 / 签证照','2026-12-08 14:01:13'),(104,'日系小清新','滤镜',52330,'tpl4','柠檬汽水','偏青绿的冷调与轻微过曝，营造日系写真的通透感，建议搭配低饱和调色使用。','日常记录 / 校园写真 / 郊游','2026-12-08 14:01:13'),(105,'赛博朋克霓虹','特效',41200,'tpl5','夜行摄影','高饱和紫青撞色叠加霓虹光晕，暗部提亮并加轻微色偏，让夜景照片瞬间拥有未来感。','夜景 / 城市地标 / 演唱会','2026-12-08 14:01:13'),(106,'人像精修套装','人像',97760,'tpl6','修图研究所','包含磨皮、瘦脸、大眼、美白四步精修流程，参数已按亚洲人肤色调校，可逐项微调强度。','人像写真 / 自拍精修 / 证件照','2026-12-08 14:01:13'),(107,'老照片修复','实用工具',38870,'tpl7','光影小鹿','AI 增强分辨率并修复折痕划痕，自动还原褪色区域的色彩，让老照片重获新生。','家庭老照片 / 纪念照 / 历史资料','2026-12-08 14:01:13'),(108,'油画艺术风','特效',29450,'tpl8','胶片日记','将照片转为厚涂油画笔触效果，边缘保留主体轮廓，色彩层次接近印象派画风。','风景照 / 宠物照 / 创意头像','2026-12-08 14:01:13'),(109,'九宫格拼图','拼图',71230,'tpl9','官方模板库','九张照片按经典九宫格排布，支持单格替换与整体边距调节，导出即为标准社交尺寸。','社交媒体 / 探店合集 / 周记','2026-12-08 14:01:13'),(110,'海报边框','拼图',33910,'tpl10','办公小能手','内置 12 款电影感海报边框，自动留白排布标题区域，适合制作封面与节日海报。','封面图 / 海报 / 节日祝福','2026-12-08 14:01:13');
/*!40000 ALTER TABLE `shi_templates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shi_tokens`
--

DROP TABLE IF EXISTS `shi_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shi_tokens` (
  `token` char(48) NOT NULL COMMENT '登录令牌',
  `phone` varchar(11) NOT NULL COMMENT '所属用户',
  `expires_at` datetime NOT NULL COMMENT '过期时间（7 天）',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`token`),
  KEY `idx_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='登录态 token 表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shi_tokens`
--

LOCK TABLES `shi_tokens` WRITE;
/*!40000 ALTER TABLE `shi_tokens` DISABLE KEYS */;
INSERT INTO `shi_tokens` VALUES ('18b14bcad013507b127c107add805c522118b4083ad6028f','13800002423','2026-12-15 14:22:27','2026-12-08 14:22:27'),('24f18f9168640b468775beca4c9fac296675bab8610c3c19','13800002423','2026-12-15 14:22:17','2026-12-08 14:22:17'),('5361361fcbcaf5cf883d4ca78ee6dc0a88db1faa1e15155c','13800002423','2026-12-15 14:20:59','2026-12-08 14:20:59'),('63536ba14f563614c303353199f4b6745011692a04023c39','13800002423','2026-12-15 14:19:10','2026-12-08 14:19:10'),('82fd65aa46059bcf30ca443f2db10c8997d7ca00eef01b63','13800002423','2026-12-15 14:19:33','2026-12-08 14:19:33'),('91fca143efb50396ebc055ae80441f2f606deb3e4d4a2a95','13800002423','2026-12-15 14:19:27','2026-12-08 14:19:27'),('e5eaab0be87e442fd5c2c9043d96ffb694e9536ebf2e0444','13800002423','2026-12-15 14:19:21','2026-12-08 14:19:21');
/*!40000 ALTER TABLE `shi_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shi_users`
--

DROP TABLE IF EXISTS `shi_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shi_users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `phone` varchar(11) NOT NULL COMMENT '手机号（登录账号）',
  `nickname` varchar(32) NOT NULL COMMENT '昵称',
  `sign` varchar(120) DEFAULT NULL COMMENT '个性签名',
  `pwd_salt` varchar(32) NOT NULL COMMENT '密码盐',
  `pwd_hash` char(64) NOT NULL COMMENT 'SHA-256 加盐哈希（不存明文）',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `phone` (`phone`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shi_users`
--

LOCK TABLES `shi_users` WRITE;
/*!40000 ALTER TABLE `shi_users` DISABLE KEYS */;
INSERT INTO `shi_users` VALUES (1,'13800002423','修图小石Pro','用镜头记录生活，用醒图留住色彩。','67c25d1f0e8b58f5be72c2c0857eae95','96ba584ddf192f02315941ed227508f97b4c5cef8a8b42194dd036fd0487ef82','2026-12-08 14:09:32'),(2,'13900000001','演示用户','醒图真好用！','ab6adf3c9a1526e995c504ed0c84cc8a','94322957af673452d6dd3c09162f49f31c55b017c45beb55c81bf23095c57b22','2026-12-08 14:09:32'),(3,'13711112222','测试小新',NULL,'0604ff312e147c637b76e65d340ddb5d','702e4963136293cea6acc10d6f1bd306490295fa91e2a2be46e042a629a46d90','2026-12-08 14:09:45');
/*!40000 ALTER TABLE `shi_users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shi_works`
--

DROP TABLE IF EXISTS `shi_works`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shi_works` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(128) NOT NULL COMMENT '作品名',
  `updated` date NOT NULL COMMENT '更新时间',
  `size` varchar(16) NOT NULL COMMENT '文件大小',
  `status` varchar(16) NOT NULL DEFAULT '草稿' COMMENT '已导出/草稿',
  `cover` varchar(32) NOT NULL COMMENT '封面色板 key',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=207 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='我的作品';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shi_works`
--

LOCK TABLES `shi_works` WRITE;
/*!40000 ALTER TABLE `shi_works` DISABLE KEYS */;
INSERT INTO `shi_works` VALUES (201,'毕业照精修','2026-09-28','3.2MB','已导出','work1','2026-12-08 14:01:13'),(202,'旅行vlog封面','2026-09-25','2.8MB','草稿','work2','2026-12-08 14:01:13'),(203,'证件照-蓝底','2026-09-20','1.1MB','已导出','work3','2026-12-08 14:01:13'),(204,'美食探店九宫格','2026-09-15','5.6MB','已导出','work4','2026-12-08 14:01:13'),(205,'老照片修复-全家福','2026-09-08','4.3MB','草稿','work5','2026-12-08 14:01:13');
/*!40000 ALTER TABLE `shi_works` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-08 14:40:32
