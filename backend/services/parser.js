// parser.js ------ RAG 服务模块（姓名：石子卉  学号：24002120423  时间：2026-12-05 ~ 2026-12-09）
// parser.js ------ 文件解析与文本切分
const fs = require('fs');

// 按段落聚合切分：目标 chunkSize 字符，相邻片段重叠 overlap 字符
function splitText(text, chunkSize, overlap) {
  const size = Number(chunkSize) || 500;
  const ov = Number(overlap) || 80;
  const clean = text.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (!clean) return [];
  const chunks = [];
  let start = 0;
  while (start < clean.length) {
    let end = Math.min(start + size, clean.length);
    if (end < clean.length) {
      // 尽量在句子边界断开：在片段尾部 150 字符内找最近的换行/句号/分号
      const zoneStart = Math.max(start + 30, end - 150);
      const zone = clean.slice(zoneStart, end);
      const cut = Math.max(zone.lastIndexOf('\n'), zone.lastIndexOf('。'), zone.lastIndexOf('；'), zone.lastIndexOf('.'));
      if (cut >= 0) end = zoneStart + cut + 1;
    }
    const piece = clean.slice(start, end).trim();
    if (piece.length >= 20) chunks.push(piece);
    if (end >= clean.length) break;
    start = Math.max(end - ov, start + 1);
  }
  return chunks;
}

// 解析上传文件为纯文本（txt/md 直接读取，pdf 用 pdf-parse）
async function parseFile(filePath, filetype) {
  if (filetype === 'pdf') {
    const pdfParse = require('pdf-parse');
    const buf = fs.readFileSync(filePath);
    const res = await pdfParse(buf);
    return res.text || '';
  }
  return fs.readFileSync(filePath, 'utf8');
}

module.exports = { splitText, parseFile };
