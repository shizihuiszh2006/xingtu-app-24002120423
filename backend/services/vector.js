// vector.js ------ RAG 服务模块（姓名：石子卉  学号：24002120423  时间：2026-12-05 ~ 2026-12-09）
// vector.js ------ 本地向量化与相似度检索
// 说明：七牛云 AI 推理平台未提供 /v1/embeddings 向量接口，
// 因此采用本地中文分词 + TF-IDF 词频向量作为向量化方案：
// 文档入库时统计词频（tokens_json），检索时基于全库 IDF 计算
// TF-IDF 权重向量，用余弦相似度召回 Top-K 片段。
const TOP_K = Number(process.env.KB_TOP_K || 4);

// 中文分词：CJK 相邻双字（bigram）+ 英文/数字单词，兼顾中文语义与专有名词
function tokenize(text) {
  const tokens = [];
  const cjkRuns = text.match(/[\u4e00-\u9fa5]+/g) || [];
  for (const run of cjkRuns) {
    const chars = Array.from(run);
    if (chars.length === 1) { tokens.push(chars[0]); continue; }
    for (let i = 0; i < chars.length - 1; i++) tokens.push(chars[i] + chars[i + 1]);
  }
  const latinRuns = text.match(/[A-Za-z0-9_]+/g) || [];
  for (const w of latinRuns) if (w.length > 1) tokens.push(w.toLowerCase());
  return tokens;
}

// 词频统计 -> 存库用的 JSON
function vectorize(text) {
  const freq = Object.create(null);
  for (const t of tokenize(text)) freq[t] = (freq[t] || 0) + 1;
  return JSON.stringify(freq);
}

// 余弦相似度（基于 TF-IDF 权重）
function cosine(queryFreq, docFreq, idf) {
  let dot = 0, qn = 0, dn = 0;
  for (const t in queryFreq) {
    const w = (1 + Math.log(queryFreq[t])) * (idf[t] || 0);
    qn += w * w;
    const d = docFreq[t];
    if (d) dot += w * (1 + Math.log(d)) * (idf[t] || 0);
  }
  for (const t in docFreq) {
    const w = (1 + Math.log(docFreq[t])) * (idf[t] || 0);
    dn += w * w;
  }
  if (!qn || !dn) return 0;
  return dot / Math.sqrt(qn * dn);
}

// chunks: [{ id, docId, seq, content, tokens(JSON 字符串) }]
// 返回按相似度降序的 Top-K 片段（score > 0.02 才视为相关）
function search(chunks, query, topK) {
  const k = topK || TOP_K;
  const queryFreq = JSON.parse(vectorize(query));
  const N = Math.max(chunks.length, 1);
  const df = Object.create(null);
  const docFreqs = [];
  for (const c of chunks) {
    const freq = JSON.parse(c.tokens);
    docFreqs.push({ c, freq });
    for (const t in freq) df[t] = (df[t] || 0) + 1;
  }
  const idf = Object.create(null);
  for (const t in df) idf[t] = Math.log((N + 1) / (df[t] + 1)) + 1;

  const scored = docFreqs
    .map(({ c, freq }) => ({ chunk: c, score: cosine(queryFreq, freq, idf) }))
    .filter(x => x.score > 0.02)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
  return scored;
}

module.exports = { tokenize, vectorize, search };
