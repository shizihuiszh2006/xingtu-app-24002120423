/**
 * shi_hh.js ------ 智能客服悬浮球 hh（可拖动圆形悬浮球 + RAG 知识库问答面板）
 * 依赖后端：http://localhost:8423 提供的 /api/ai/chat 接口（Express 中间层代理七牛云大模型）
 * 悬浮球位置记忆在 localStorage，拖动后刷新仍保持原位。
 * 姓名：石子卉  学号：24002120423  时间：2026-12-05 ~ 2026-12-09
 */
(function () {
  'use strict';

  var API_BASE = window.SHI_LLM_API_BASE || ''; // 同域部署留空即可（Express 8423 托管）
  var LS_POS = 'hh_ball_pos_v1';
  var LS_SESSION = 'hh_session_id_v1';

  // ---------- 会话 id（多轮上下文） ----------
  function getSessionId() {
    var id = localStorage.getItem(LS_SESSION);
    if (!id) {
      id = 'hh-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
      localStorage.setItem(LS_SESSION, id);
    }
    return id;
  }

  // ---------- 轻量 Markdown 渲染（转义后再解析，防注入） ----------
  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function renderMd(text) {
    var s = esc(text);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    var lines = s.split('\n');
    var html = '', inList = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/);
      if (m) {
        if (!inList) { html += '<ul>'; inList = true; }
        html += '<li>' + m[1] + '</li>';
      } else {
        if (inList) { html += '</ul>'; inList = false; }
        html += lines[i] ? lines[i] + '<br>' : '';
      }
    }
    if (inList) html += '</ul>';
    return html;
  }

  // ---------- 构建悬浮球与面板 DOM ----------
  var ball = document.createElement('div');
  ball.id = 'hh_ball';
  ball.title = '智能客服 hh（可拖动）';
  ball.innerHTML = '<span>hh</span>';

  var panel = document.createElement('div');
  panel.id = 'hh_panel';
  panel.innerHTML =
    '<div class="hh_head">' +
      '<div class="hh_avatar">hh</div>' +
      '<div><div class="hh_head_title">hh · 醒图智能客服</div>' +
      '<div class="hh_head_sub">基于知识库 RAG 问答</div></div>' +
      '<div class="hh_head_btns">' +
        '<button class="hh_icon_btn" id="hh_clear" title="清空会话">🗑</button>' +
        '<button class="hh_icon_btn" id="hh_close" title="收起">✕</button>' +
      '</div>' +
    '</div>' +
    '<div class="hh_msgs" id="hh_msgs">' +
      '<div class="hh_empty">你好呀，我是醒图智能客服 <b>hh</b>～<br>问我任何关于醒图 App 的问题吧！<br>（回答依据知识库内容，并标注来源）</div>' +
    '</div>' +
    '<div class="hh_input_row">' +
      '<textarea id="hh_input" placeholder="输入问题，Enter 发送…" rows="1"></textarea>' +
      '<button id="hh_send">发送</button>' +
    '</div>' +
    '<div class="hh_foot_tip">hh 回答基于知识库检索（RAG），仅供参考</div>';
  document.body.appendChild(ball);
  document.body.appendChild(panel);

  var msgsEl = document.getElementById('hh_msgs');
  var inputEl = document.getElementById('hh_input');
  var sendEl = document.getElementById('hh_send');

  // ---------- 位置记忆与拖动 ----------
  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
  function restorePos() {
    var x = window.innerWidth - 76, y = window.innerHeight - 96;
    try {
      var saved = JSON.parse(localStorage.getItem(LS_POS) || 'null');
      if (saved) { x = clamp(saved.x, 8, window.innerWidth - 62); y = clamp(saved.y, 8, window.innerHeight - 62); }
    } catch (e) {}
    ball.style.left = x + 'px';
    ball.style.top = y + 'px';
    placePanel();
  }
  function placePanel() {
    var bx = parseFloat(ball.style.left) || 0;
    var by = parseFloat(ball.style.top) || 0;
    var pw = panel.offsetWidth || 330, ph = panel.offsetHeight || 460;
    var px = clamp(bx + 27 - pw / 2, 10, window.innerWidth - pw - 10);
    var py = by > window.innerHeight / 2 ? clamp(by - ph - 14, 10, window.innerHeight - ph - 10) : clamp(by + 64, 10, window.innerHeight - ph - 10);
    panel.style.left = px + 'px';
    panel.style.top = py + 'px';
  }
  window.addEventListener('resize', restorePos);

  var drag = null;
  ball.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    drag = { sx: e.clientX, sy: e.clientY, ox: parseFloat(ball.style.left), oy: parseFloat(ball.style.top), moved: false };
    ball.classList.add('hh_dragging');
    ball.setPointerCapture(e.pointerId);
  });
  ball.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) drag.moved = true;
    if (drag.moved) {
      ball.style.left = clamp(drag.ox + dx, 8, window.innerWidth - 62) + 'px';
      ball.style.top = clamp(drag.oy + dy, 8, window.innerHeight - 62) + 'px';
    }
  });
  ball.addEventListener('pointerup', function (e) {
    ball.classList.remove('hh_dragging');
    if (!drag) return;
    if (drag.moved) {
      localStorage.setItem(LS_POS, JSON.stringify({ x: parseFloat(ball.style.left), y: parseFloat(ball.style.top) }));
      placePanel();
    } else {
      togglePanel();
    }
    drag = null;
  });

  // ---------- 面板开关 ----------
  function togglePanel() {
    var open = panel.classList.toggle('hh_open');
    if (open) { placePanel(); inputEl.focus(); }
  }
  document.getElementById('hh_close').onclick = function () { panel.classList.remove('hh_open'); };
  document.getElementById('hh_clear').onclick = function () {
    fetch(API_BASE + '/api/ai/history?sessionId=' + encodeURIComponent(getSessionId()), { method: 'DELETE' })
      .then(function () {
        msgsEl.innerHTML = '<div class="hh_empty">会话已清空，继续问我吧～</div>';
        console.log('[hh] 会话已清空');
      })
      .catch(function (e) { console.error('[hh] 清空失败', e); });
  };

  // ---------- 消息渲染 ----------
  function addMsg(role, html) {
    var empty = msgsEl.querySelector('.hh_empty');
    if (empty) empty.remove();
    var wrap = document.createElement('div');
    wrap.className = 'hh_msg ' + (role === 'user' ? 'hh_msg_user' : 'hh_msg_ai');
    var bubble = document.createElement('div');
    bubble.className = 'hh_bubble';
    bubble.innerHTML = html;
    wrap.appendChild(bubble);
    msgsEl.appendChild(wrap);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return bubble;
  }
  function addSources(bubble, sources) {
    if (!sources || !sources.length) return;
    var box = document.createElement('div');
    box.className = 'hh_sources';
    sources.forEach(function (s) {
      var chip = document.createElement('span');
      chip.className = 'hh_src';
      chip.title = '相关度 ' + s.score;
      chip.textContent = '来源：《' + s.filename + '》#' + (s.seq + 1);
      box.appendChild(chip);
    });
    bubble.appendChild(box);
    msgsEl.scrollTop = msgsEl.scrollHeight;
  }

  // ---------- 发送（SSE 流式接收） ----------
  var sending = false;
  function send() {
    var text = (inputEl.value || '').trim();
    if (!text || sending) return;
    sending = true;
    sendEl.disabled = true;
    inputEl.value = '';
    console.log('[hh] 发送给 LLM 的问题:', text);

    addMsg('user', renderMd(text));
    var bubble = addMsg('ai', '<span class="hh_dot">●</span> hh 正在检索知识库…');

    var acc = '';
    fetch(API_BASE + '/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: getSessionId(), message: text, stream: true })
    })
      .then(function (res) { return res.body.getReader(); })
      .then(function (reader) {
        var dec = new TextDecoder();
        function pump() {
          return reader.read().then(function (r) {
            if (r.done) { finish(); return; }
            var parts = dec.decode(r.value, { stream: true }).split('\n\n');
            for (var i = 0; i < parts.length; i++) {
              var line = parts[i].trim();
              if (line.indexOf('data: ') === 0) {
                try {
                  var evt = JSON.parse(line.slice(6));
                  if (evt.delta) {
                    if (!acc) bubble.innerHTML = '';
                    acc += evt.delta;
                    bubble.innerHTML = renderMd(acc);
                    msgsEl.scrollTop = msgsEl.scrollHeight;
                  }
                  if (evt.done) {
                    if (!acc && evt.reply) acc = evt.reply, bubble.innerHTML = renderMd(acc);
                    window.__hh_sources = evt.sources;
                    finish();
                    return;
                  }
                } catch (e) { console.warn('[hh] SSE 片段解析跳过:', e.message); }
              }
            }
            return pump();
          });
        }
        return pump();
      })
      .catch(function (e) {
        bubble.innerHTML = '网络异常，请确认后端服务已启动（http://localhost:8423）：<br><code>' + esc(e.message) + '</code>';
        sending = false;
        sendEl.disabled = false;
        console.error('[hh] 请求失败', e);
      });

    function finish() {
      addSources(bubble, window.__hh_sources);
      window.__hh_sources = null;
      console.log('[hh] 模型返回:', acc);
      sending = false;
      sendEl.disabled = false;
    }
  }
  sendEl.onclick = send;
  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });

  restorePos();
  console.log('[hh] 悬浮球已加载（RAG 知识库问答）');
})();
