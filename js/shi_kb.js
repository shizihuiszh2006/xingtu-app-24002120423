/**
 * shi_kb.js ------ 知识库管理页逻辑：上传 / 列表 / 删除
 * 调用后端接口：POST /api/kb/upload、GET /api/kb/documents、DELETE /api/kb/documents/:id
 * 姓名：石子卉  学号：24002120423  时间：2026-12-05 ~ 2026-12-09
 */
(function () {
  'use strict';

  var API_BASE = window.SHI_LLM_API_BASE || ''; // 同域部署留空（Express 8423 托管）
  var dropEl = document.getElementById('kb_drop');
  var fileEl = document.getElementById('kb_file');
  var progEl = document.getElementById('kb_progress');
  var progFill = document.getElementById('kb_prog_fill');
  var progText = document.getElementById('kb_prog_text');
  var listEl = document.getElementById('kb_list');
  var emptyEl = document.getElementById('kb_list_empty');

  // ---------- 文档列表 ----------
  function fmtSize(n) {
    return n >= 1024 * 1024 ? (n / 1024 / 1024).toFixed(1) + ' MB' : Math.ceil(n / 1024) + ' KB';
  }
  function fmtTime(s) { return (s || '').replace('T', ' ').slice(0, 16); }

  function loadList() {
    console.log('[kb] 拉取文档列表…');
    fetch(API_BASE + '/api/kb/documents')
      .then(function (r) { return r.json(); })
      .then(function (r) {
        console.log('[kb] 文档列表响应:', r);
        if (r.code !== 0) throw new Error(r.msg);
        var docs = r.data || [];
        listEl.innerHTML = '';
        emptyEl.classList.toggle('kb_hidden', docs.length > 0);
        docs.forEach(function (d) {
          var li = document.createElement('li');
          li.innerHTML =
            '<div class="kb_doc_icon">' + (d.filetype === 'pdf' ? 'PDF' : 'TXT') + '</div>' +
            '<div class="kb_doc_info">' +
              '<p class="kb_doc_name" title="' + d.filename.replace(/"/g, '&quot;') + '">' + d.filename + '</p>' +
              '<p class="kb_doc_meta">' + fmtSize(d.size) + ' · ' + d.chunk_count + ' 个片段 · ' + fmtTime(d.created_at) + '</p>' +
            '</div>' +
            '<span class="kb_badge ' + (d.status === 'parsed' ? 'kb_badge_ok' : 'kb_badge_fail') + '">' +
              (d.status === 'parsed' ? '已入库' : '失败') + '</span>';
          var del = document.createElement('button');
          del.className = 'kb_del';
          del.textContent = '删除';
          del.onclick = function () {
            if (!confirm('确定删除文档「' + d.filename + '」及其全部片段？')) return;
            del.disabled = true;
            fetch(API_BASE + '/api/kb/documents/' + d.id, { method: 'DELETE' })
              .then(function (r2) { return r2.json(); })
              .then(function (r2) {
                console.log('[kb] 删除响应:', r2);
                if (r2.code !== 0) throw new Error(r2.msg);
                loadList();
              })
              .catch(function (e) { alert('删除失败：' + e.message); del.disabled = false; });
          };
          li.appendChild(del);
          listEl.appendChild(li);
        });
      })
      .catch(function (e) {
        emptyEl.classList.remove('kb_hidden');
        emptyEl.innerHTML = '加载失败：' + e.message + '<br><small>请确认后端服务已启动（http://localhost:8423）</small>';
        console.error('[kb] 列表加载失败', e);
      });
  }

  // ---------- 上传（含进度模拟：解析在后端完成，前端展示状态） ----------
  function uploadFile(file) {
    var ext = (file.name.split('.').pop() || '').toLowerCase();
    if (['txt', 'md', 'pdf'].indexOf(ext) < 0) { alert('仅支持 .txt / .md / .pdf 文件'); return; }
    if (file.size > 5 * 1024 * 1024) { alert('文件不能超过 5MB'); return; }

    progEl.classList.remove('kb_hidden');
    progFill.style.width = '20%';
    progText.textContent = '上传中：' + file.name;

    var fd = new FormData();
    fd.append('file', file, file.name);
    progFill.style.width = '55%';
    progText.textContent = '已上传，后端解析切分并向量化入库中…';
    console.log('[kb] 上传文件:', file.name, file.size, 'bytes');

    fetch(API_BASE + '/api/kb/upload', { method: 'POST', body: fd })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        console.log('[kb] 上传响应:', r);
        progFill.style.width = '100%';
        if (r.code === 0) {
          progText.textContent = '解析完成：《' + r.data.filename + '》切分为 ' + r.data.chunks + ' 个片段并已入库';
        } else {
          progText.textContent = '失败：' + r.msg;
        }
        setTimeout(function () {
          progEl.classList.add('kb_hidden');
          progFill.style.width = '0';
        }, 2600);
        loadList();
      })
      .catch(function (e) {
        progText.textContent = '上传失败：' + e.message;
        console.error('[kb] 上传失败', e);
        setTimeout(function () { progEl.classList.add('kb_hidden'); }, 2600);
      });
  }

  // ---------- 交互绑定 ----------
  dropEl.addEventListener('click', function () { fileEl.click(); });
  fileEl.addEventListener('change', function () {
    if (fileEl.files.length) uploadFile(fileEl.files[0]);
    fileEl.value = '';
  });
  ['dragenter', 'dragover'].forEach(function (ev) {
    dropEl.addEventListener(ev, function (e) { e.preventDefault(); dropEl.classList.add('kb_drag_over'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    dropEl.addEventListener(ev, function (e) { e.preventDefault(); dropEl.classList.remove('kb_drag_over'); });
  });
  dropEl.addEventListener('drop', function (e) {
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) uploadFile(f);
  });
  document.getElementById('kb_refresh').onclick = loadList;

  loadList();
  console.log('[kb] 知识库管理页已加载');
})();
