/* ================= 상태 ================= */
const $ = id => document.getElementById(id);
const chatArea = $('chatArea'), msgInput = $('msgInput'), sendBtn = $('sendBtn');
let history = [];
let lists = { input_ban: [], output_ban: [], censor_check: [] };
let restricted = false;
let busy = false;

// ✨ 언어 설정 (로컬스토리지에서 불러오기, 없으면 브라우저 언어 기반)
let currentLang = localStorage.getItem('happyai_lang') || 'ko';
if (!['ko', 'en', 'ja', 'zh'].includes(currentLang)) {
  const navLang = navigator.language.slice(0, 2);
  currentLang = ['ko', 'en', 'ja', 'zh'].includes(navLang) ? navLang : 'ko';
}

/* ================= 기기 지문 ================= */
function getDeviceId() {
  let id = localStorage.getItem('happyai_device');
  if (!id) {
    const env = navigator.userAgent + screen.width + 'x' + screen.height + Intl.DateTimeFormat().resolvedOptions().timeZone + navigator.language;
    id = 'dev_' + Array.from(new TextEncoder().encode(env)).reduce((h, b) => (h * 31 + b) >>> 0, 7).toString(36) + '_' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('happyai_device', id);
  }
  return id;
}
function getEnv() {
  return { userAgent: navigator.userAgent, screen: `${screen.width}x${screen.height}`, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, language: navigator.language, platform: navigator.platform, lang: currentLang };
}

/* ================= 마크다운 (굵게) ================= */
function escapeHtml(s) { return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function renderMd(s) {
  return escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
}

/* ================= 메시지 렌더 ================= */
function addMsg(role, text, cls = '') {
  const div = document.createElement('div');
  div.className = `msg ${role} ${cls}`.trim();
  div.innerHTML = renderMd(text);
  chatArea.appendChild(div);
  chatArea.scrollTop = chatArea.scrollHeight;
  return div;
}

/* ================= 모달 ================= */
function showModal(title, body, extraHtml = '') {
  $('modalTitle').textContent = title;
  $('modalBody').textContent = body;
  $('modalExtra').innerHTML = extraHtml;
  $('modalOverlay').hidden = false;
}
function hideModal() { $('modalOverlay').hidden = true; }
$('modalClose').onclick = hideModal;
$('modalOverlay').addEventListener('click', e => { if (e.target === $('modalOverlay')) hideModal(); });

/* ================= UI 텍스트 업데이트 ================= */
function updateUIText() {
  $('menuGuide').textContent = t('menuGuide');
  $('menuCredit').textContent = t('menuCredit');
  $('menuLang').textContent = t('menuLang');
  msgInput.placeholder = restricted ? t('placeholderRestricted') : t('placeholder');
  sendBtn.textContent = t('sendBtn');
  $('modalClose').textContent = '✕'; // 닫기 버튼은 아이콘으로 통일하거나 t('close') 사용
}

/* ================= 이용 제한 적용 ================= */
function applyRestriction(reason) {
  restricted = true;
  msgInput.disabled = true;
  msgInput.placeholder = t('placeholderRestricted');
  sendBtn.disabled = true;
  const reasonText = reason === 'usage' ? t('restrictUsage') : reason === 'censor' ? t('restrictCensor') : t('restrictUnknown');
  showModal(t('restrictTitle'), reasonText);
}

/* ================= 언어 선택 모달 ================= */
function showLangModal() {
  const langs = [
    { code: 'ko', name: '한국어' },
    { code: 'en', name: 'English' },
    { code: 'ja', name: '日本語' },
    { code: 'zh', name: '中文' }
  ];
  const buttons = langs.map(l => 
    `<button class="lang-btn ${l.code === currentLang ? 'active' : ''}" data-lang="${l.code}">${l.name}</button>`
  ).join('');
  
  showModal(t('langTitle'), '', `<div class="lang-grid">${buttons}</div>`);
  
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.onclick = () => {
      currentLang = btn.dataset.lang;
      localStorage.setItem('happyai_lang', currentLang);
      updateUIText();
      hideModal();
      // 언어 변경 시 AI에게 알리기 위해 히스토리에 시스템 메시지 추가 (선택사항)
    };
  });
}

/* ================= 부트스트랩 ================= */
async function bootstrap() {
  updateUIText(); // ✨ 초기 UI 텍스트 설정
  addMsg('ai', t('welcome'));
  
  try {
    const res = await fetch('/api/bootstrap', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId: getDeviceId(), env: getEnv() })
    });
    const data = await res.json();
    lists = data.lists || lists;
    if (data.restrictedUntil) localStorage.setItem('happyai_until', data.restrictedUntil);
    if (data.restricted) applyRestriction(data.reason || 'unknown');
  } catch (e) { console.error(e); }

  if (!localStorage.getItem('happyai_guide_seen') && !restricted) {
    showModal(t('guideTitle'), t('guideBody'));
    localStorage.setItem('happyai_guide_seen', '1');
  }
}

/* ================= 전송 로직 ================= */
async function send() {
  const text = msgInput.value.trim();
  if (!text || busy || restricted) return;
  busy = true;
  sendBtn.disabled = true;
  msgInput.value = '';
  addMsg('user', text);
  history.push({ role: 'user', content: text });

  if (lists.input_ban.some(w => text.toLowerCase().includes(String(w).toLowerCase()))) {
    addMsg('ai', t('inputBan'), 'plain');
    history.push({ role: 'assistant', content: t('inputBan') });
    try {
      const r = await fetch('/api/report-input-ban', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ deviceId: getDeviceId(), inputLen: text.length }) });
      const d = await r.json();
      if (d.restricted) { localStorage.setItem('happyai_until', d.restrictedUntil); applyRestriction(d.reason); }
    } catch (_) {}
    finishTurn();
    return;
  }

  const bubble = addMsg('ai', '');
  let full = '';
  try {
    const res = await fetch('/api/chat/stream', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId: getDeviceId(), messages: history, language: currentLang }) // ✨ 언어 전송
    });
    if (res.status === 403) { applyRestriction('unknown'); finishTurn(); return; }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';
    let mode = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop();
      for (const line of lines) {
        if (line.startsWith('event: ')) mode = line.slice(7).trim();
        else if (line.startsWith('data: ')) {
          const payload = JSON.parse(line.slice(6));
          if (mode === 'token') {
            full += payload.text;
            bubble.innerHTML = renderMd(full);
            chatArea.scrollTop = chatArea.scrollHeight;
          } else if (mode === 'input_banned') {
            bubble.className = 'msg ai plain';
            bubble.textContent = t('inputBan');
            full = t('inputBan');
          } else if (mode === 'output_censored') {
            bubble.className = 'msg ai plain';
            bubble.textContent = t('outputBan');
            full = t('outputBan');
          } else if (mode === 'done') {
            if (payload.restrictedUntil) localStorage.setItem('happyai_until', payload.restrictedUntil);
            if (payload.restricted) applyRestriction(payload.reason);
          } else if (mode === 'error') {
            bubble.textContent = t('networkError');
          }
        }
      }
    }
  } catch (e) {
    bubble.textContent = t('networkError');
  }
  history.push({ role: 'assistant', content: full });
  finishTurn();
}

function finishTurn() {
  busy = false;
  if (!restricted) sendBtn.disabled = false;
}

/* ================= 메뉴 ================= */
$('menuBtn').onclick = e => { e.stopPropagation(); $('dropdown').hidden = !$('dropdown').hidden; };
document.addEventListener('click', () => { $('dropdown').hidden = true; });
$('menuGuide').onclick = () => showModal(t('guideTitle'), t('guideBody'));
$('menuCredit').onclick = () => showModal(t('creditTitle'), t('creditBody'));
$('menuLang').onclick = () => showLangModal(); // ✨ 언어 모달

/* ================= 이벤트 ================= */
sendBtn.onclick = send;
msgInput.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) send(); });

bootstrap();