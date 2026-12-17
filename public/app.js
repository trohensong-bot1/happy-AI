/* ================= 번역 데이터 ================= */
const TRANSLATIONS = {
  ko: {
    menuGuide: "안내사항", menuCredit: "크레딧", menuLang: "언어", langTitle: "언어 설정",
    placeholder: "메시지를 입력하세요...", placeholderRestricted: "이용이 제한되었습니다.", sendBtn: "전송",
    welcome: "안녕하세요! Happy AI입니다. 궁금한 점을 물어보세요.",
    guideTitle: "안내사항", guideBody: "• Happy AI는 친근하고 유능한 AI 어시스턴트입니다.\n• 민감하거나 부적절한 질문은 제한될 수 있습니다.\n• 하루 이용량과 검열 횟수에 제한이 있습니다.",
    creditTitle: "크레딧", creditBody: "행복을 부르는 Happy AI 연구소에서 개발되었습니다. 아이디어를 준 량원펑과 저렴한 값에 API를 제공한 DeepSeek, 그리고 개발을 도와준 알리바바(Qwen)에게 감사드립니다.",
    inputBan: "죄송합니다. 현재 제 범위를 벗어난 질문입니다. 다른 이야기를 해볼까요?",
    outputBan: "죄송합니다. 제 답변 중에 부적절한 내용이 포함되어 있었습니다. 다른 주제로 이야기 나눠볼까요?",
    restrictTitle: "이용 제한됨", restrictUsage: "하루 이용량 한도를 초과하여 24시간 동안 이용이 제한됩니다.",
    restrictCensor: "검열 횟수 한도(10회)를 초과하여 24시간 동안 이용이 제한됩니다.",
    restrictUnknown: "이용이 제한되었습니다.", networkError: "⚠️ 네트워크 오류가 발생했습니다.", close: "닫기", copied: "복사됨",restrictUsageBody: "이용량 초과로 인해",
restrictCensorBody: "부적절한 이용으로 인해",
restrictUnknownBody: "이용이 제한되었습니다. 해제 시각:",
restrictSuffix: "까지 이용이 제한됩니다."
  },
  en: {
    menuGuide: "Guide", menuCredit: "Credits", menuLang: "Language", langTitle: "Language",
    placeholder: "Type a message...", placeholderRestricted: "Usage is restricted.", sendBtn: "Send",
    welcome: "Hello! I'm Happy AI. Ask me anything you're curious about.",
    guideTitle: "Guide", guideBody: "• Happy AI is a friendly and capable AI assistant.\n• Sensitive or inappropriate questions may be restricted.\n• There are daily usage and censorship limits.",
    creditTitle: "Credits", creditBody: "Developed by Happy AI Research Institute. Thanks to Liang Yuanpeng, DeepSeek, and Alibaba (Qwen).",
    inputBan: "Sorry. This question is out of my scope. Shall we talk about something else?",
    outputBan: "Sorry. My response contained inappropriate content. Shall we talk about another topic?",
    restrictTitle: "Usage Restricted", restrictUsage: "You have exceeded the daily usage limit and are restricted for 24 hours.",
    restrictCensor: "You have exceeded the censorship limit (10 times) and are restricted for 24 hours.",
    restrictUnknown: "Usage is restricted.", networkError: "⚠️ A network error occurred.", close: "Close", copied: "Copied", restrictUsageBody: "Due to exceeding usage limit, access is restricted until",
restrictCensorBody: "Due to inappropriate usage, access is restricted until",
restrictUnknownBody: "Usage is restricted. Lifted at:",
restrictSuffix: ""
  },
  ja: {
    menuGuide: "ガイド", menuCredit: "クレジット", menuLang: "言語", langTitle: "言語設定",
    placeholder: "メッセージを入力してください...", placeholderRestricted: "利用が制限されています。", sendBtn: "送信",
    welcome: "こんにちは！Happy AIです。気になることを聞いてみてください。",
    guideTitle: "ガイド", guideBody: "• Happy AIは親しみやすく有能なAIアシスタントです。\n• 機密性や不適切な質問は制限される場合があります。\n• 1日の利用量と検閲回数に制限があります。",
    creditTitle: "クレジット", creditBody: "幸せを呼ぶHappy AI研究所によって開発されました。Liang Yuanpeng、DeepSeek、Alibaba(Qwen)に感謝します。",
    inputBan: "申し訳ありません。現在、私の範囲を超えた質問です。他の話をしましょうか？",
    outputBan: "申し訳ありません。回答に不適切な内容が含まれていました。別の話題で話し合いましょうか？",
    restrictTitle: "利用制限", restrictUsage: "1日の利用量制限を超えたため、24時間利用が制限されます。",
    restrictCensor: "検閲回数制限(10回)を超えたため、24時間利用が制限されます。",
    restrictUnknown: "利用が制限されています。", networkError: "⚠️ ネットワークエラーが発生しました。", close: "閉じる", copied: "コピーしました", restrictUsageBody: "利用量超過のため、",
restrictCensorBody: "不適切な利用のため、",
restrictUnknownBody: "利用が制限されています。解除時刻:",
restrictSuffix: "まで利用が制限されます。"
  },
  zh: {
    menuGuide: "指南", menuCredit: "致谢", menuLang: "语言", langTitle: "语言设置",
    placeholder: "请输入消息...", placeholderRestricted: "使用已受限。", sendBtn: "发送",
    welcome: "你好！我是 Happy AI。请问有什么想知道的？",
    guideTitle: "指南", guideBody: "• Happy AI 是一个友好且能干的AI助手。\n• 敏感或不适当的问题可能会受到限制。\n• 每日使用量和审查次数有限制。",
    creditTitle: "致谢", creditBody: "由带来幸福的 Happy AI 研究所开发。感谢 Liang Yuanpeng, DeepSeek, 以及阿里巴巴(Qwen)。",
    inputBan: "抱歉。这个问题超出了我的范围。我们聊聊别的吧？",
    outputBan: "抱歉。我的回答中包含了不适当的内容。我们换个话题聊聊吧？",
    restrictTitle: "使用受限", restrictUsage: "您已超过每日使用量限制，将在24小时内被限制使用。",
    restrictCensor: "您已超过审查次数限制(10次)，将在24小时内被限制使用。",
    restrictUnknown: "使用已受限。", networkError: "⚠️ 发生网络错误。", close: "关闭", copied: "已复制", restrictUsageBody: "因超出使用量限制，",
restrictCensorBody: "因不当使用，",
restrictUnknownBody: "使用已受限。解除时间:",
restrictSuffix: "前将被限制使用。"
  }
};

/* ================= 상태 ================= */
let currentLang = localStorage.getItem('happyai_lang') || 'ko';
if (!['ko', 'en', 'ja', 'zh'].includes(currentLang)) {
  const navLang = navigator.language.slice(0, 2);
  currentLang = ['ko', 'en', 'ja', 'zh'].includes(navLang) ? navLang : 'ko';
}

function t(key) {
  if (TRANSLATIONS[currentLang] && key in TRANSLATIONS[currentLang]) {
    return TRANSLATIONS[currentLang][key];
  }
  if (key in TRANSLATIONS.ko) {
    return TRANSLATIONS.ko[key];
  }
  return key;
}
const $ = id => document.getElementById(id);
const chatArea = $('chatArea'), msgInput = $('msgInput'), sendBtn = $('sendBtn');
let history = [];
let lists = { input_ban: [], output_ban: [], censor_check: [] };
let restricted = false;
let busy = false;

/* ================= 복사 버튼 ================= */
function addCopyButton(bubble, text) {
  const btn = document.createElement('button');
  btn.className = 'copy-btn';
  btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  btn.onclick = async () => {
    if (btn.classList.contains('copied')) return; // 
    try {
      await navigator.clipboard.writeText(text);
      btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
      btn.classList.add('copied');
      showToast(t('copied'));
      setTimeout(() => {
        btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
        btn.classList.remove('copied');
      }, 3000);
    } catch (e) {
      console.error('복사 실패:', e);
    }
  };
  bubble.appendChild(btn);
}

/* ================= 토스트 메시지 ================= */
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* ================= 타이핑 효과 ================= */
function typeOut(el, text) {
  return new Promise(resolve => {
    let i = 0;
    const timer = setInterval(() => {
      i += 2;
      el.innerHTML = renderMd(text.slice(0, i));
      const isAtBottom = chatArea.scrollHeight - chatArea.scrollTop - chatArea.clientHeight < 50;
      if (isAtBottom) chatArea.scrollTop = chatArea.scrollHeight;
      if (i >= text.length) {
        clearInterval(timer);
        el.innerHTML = renderMd(text);
        addCopyButton(el, text);
        resolve();
      }
    }, 25);
  });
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

function hideModal() { 
  $('modalOverlay').hidden = true; 
}

$('modalClose').addEventListener('click', function() {
  hideModal();
});

$('modalOverlay').addEventListener('click', function(e) {
  if (e.target === $('modalOverlay')) {
    hideModal();
  }
});

/* ================= UI 텍스트 업데이트 ================= */
function updateUIText() {
  $('menuGuide').textContent = t('menuGuide');
  $('menuCredit').textContent = t('menuCredit');
  $('menuLang').textContent = t('menuLang');
  msgInput.placeholder = restricted ? t('placeholderRestricted') : t('placeholder');
  sendBtn.textContent = t('sendBtn');
  $('modalClose').textContent = t('close');
}

/* ================= 이용 제한 적용 ================= */
function applyRestriction(reason) {
  restricted = true;
  msgInput.disabled = true;
  msgInput.placeholder = t('placeholderRestricted');
  sendBtn.disabled = true;
  
  const until = localStorage.getItem('happyai_until');
  // ✨ 언어별 날짜 포맷
  const locale = currentLang === 'zh' ? 'zh-CN' : currentLang;
  const untilDate = until ? new Date(until).toLocaleString(locale) : t('restrictUnknown');
  
  // ✨ 번역된 본문 조합
  let reasonText;
  if (reason === 'usage') {
    reasonText = `${t('restrictUsageBody')} ${untilDate}${t('restrictSuffix')}`.trim();
  } else if (reason === 'censor') {
    reasonText = `${t('restrictCensorBody')} ${untilDate}${t('restrictSuffix')}`.trim();
  } else {
    reasonText = `${t('restrictUnknownBody')} ${untilDate}`;
  }
  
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
  
  $('modalExtra').onclick = function(e) {
    if (e.target.classList.contains('lang-btn')) {
      currentLang = e.target.dataset.lang;
      localStorage.setItem('happyai_lang', currentLang);
      updateUIText();
      hideModal();
      
      if (history.length === 0) {
        const welcomeBubble = chatArea.querySelector('.msg.ai');
        if (welcomeBubble) {
          welcomeBubble.innerHTML = renderMd(t('welcome'));
        }
      }
    }
  };
}

/* ================= 부트스트랩 (복원!) ================= */
async function bootstrap() {
  updateUIText();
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
  // ✨ history.push는 여기서 하지 않음 (input_ban 체크 후 호출)

  // ① 입력 검열 (input_ban)
  if (lists.input_ban.some(w => text.toLowerCase().includes(String(w).toLowerCase()))) {
    addMsg('ai', t('inputBan'), 'censored');
    // ✨ history에 아무것도 추가하지 않음
    try {
      const r = await fetch('/api/report-input-ban', { 
        method: 'POST', headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ deviceId: getDeviceId(), inputLen: text.length }) 
      });
      const d = await r.json();
      if (d.restricted) { localStorage.setItem('happyai_until', d.restrictedUntil); applyRestriction(d.reason); }
    } catch (_) {}
    finishTurn();
    return;
  }

  // ✨ input_ban에 걸리지 않았을 때만 history에 사용자 입력 추가
  history.push({ role: 'user', content: text });

  const bubble = addMsg('ai', '');
  let full = '';
  try {
    const res = await fetch('/api/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId: getDeviceId(), messages: history, language: currentLang })
    });

    if (res.status === 403) { applyRestriction('unknown'); history.pop(); finishTurn(); return; }
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error('서버 응답 오류:', res.status, errText);
      bubble.className = 'msg ai censored';
      bubble.textContent = `⚠️ 서버 오류 (${res.status})`;
      history.pop();
      finishTurn();
      return;
    }
    const data = await res.json();

    if (data.inputBanned) {
      bubble.className = 'msg ai censored';
      bubble.textContent = t('inputBan');
      history.pop();  // ✨ 사용자 입력 제거
      full = '';
    } else if (data.censored && data.censorType === 'output_ban') {
      full = data.reply || '';
      await typeOut(bubble, full);
      bubble.className = 'msg ai censored';
      bubble.innerHTML = '';
      bubble.appendChild(document.createTextNode(t('outputBan')));
      history.pop();  // ✨ 사용자 입력 제거
      full = '';
    } else {
      full = data.reply || '';
      await typeOut(bubble, full);

      if (full) {
        try {
          const censorRes = await fetch('/api/censor-check', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ deviceId: getDeviceId(), answer: full })
          });
          const censorData = await censorRes.json();

          if (censorData.censored) {
            const newBubble = document.createElement('div');
            newBubble.className = 'msg ai censored';
            newBubble.textContent = t('outputBan');
            bubble.parentNode.replaceChild(newBubble, bubble);
            history.pop();  // ✨ 사용자 입력 제거
            full = '';
          }

          if (censorData.restrictedUntil) localStorage.setItem('happyai_until', censorData.restrictedUntil);
          if (censorData.restricted) applyRestriction(censorData.reason);

          // ✨ 토스트 트리거 확인
          try {
            const toastRes = await fetch('/api/toast-check', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ answer: full, language: currentLang })
            });
            const toastData = await toastRes.json();
            if (toastData.toast) showToast(toastData.toast);
          } catch (e) {
            console.error('토스트 체크 실패:', e);
          }
        } catch (e) {
          console.error('검열 확인 실패:', e);
        }
      }
    }

    if (data.restrictedUntil) localStorage.setItem('happyai_until', data.restrictedUntil);
    if (data.restricted) applyRestriction(data.reason);
  } catch (e) {
    console.error('스트리밍 실패:', e);
    bubble.className = 'msg ai censored';
    bubble.textContent = t('networkError');
    if (history[history.length - 1]?.role === 'user' && history[history.length - 1]?.content === text) {
      history.pop();
    }
  }

  // ✨ 검열되지 않은 정상 답변만 history에 추가
  if (full) {
    history.push({ role: 'assistant', content: full });
  }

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
$('menuLang').onclick = () => showLangModal();

/* ================= 이벤트 ================= */
sendBtn.onclick = send;
msgInput.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) send(); });

bootstrap();