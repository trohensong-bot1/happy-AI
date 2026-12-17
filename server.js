require('dotenv').config();
// ✨ 서버가 에러로 죽지 않도록 전역 핸들러
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});
const express = require('express');
const path = require('path');
const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

const DEEPSEEK_URL = 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const USAGE_LIMIT = parseInt(process.env.USAGE_LIMIT || '50000', 10);
const CENSOR_LIMIT = parseInt(process.env.CENSOR_LIMIT || '10', 10);
const RESTRICT_MS = parseFloat(process.env.RESTRICT_HOURS || '24') * 3600 * 1000;

const SYSTEM_PROMPTS = {
  ko: `당신은 "Happy AI", 친근하고 유능한 AI 어시스턴트입니다.
사용자의 질문에 친절하고 정확하게 답변하세요.
답변에서 중요한 부분은 **굵게** 마크다운으로 강조하세요.`,

  en: `You are "Happy AI", a friendly and capable AI assistant.
Answer user questions kindly and accurately.
Always emphasize important parts using **bold** markdown.`,

  ja:`あなたは「Happy AI」、親しみやすく有能なAIアシスタントです。
ユーザーの質問に親切かつ正確に回答してください。
回答では重要な部分を**太字**のマークダウンで強調してください。`,

  zh: `你是"Happy AI"，友好且能干的AI助手。
请友好、准确地回答用户问题。
回答中请务必使用**粗体**Markdown强调重要部分。`
};

/* ---------- 유틸 ---------- */
function isRestricted(device) {
  return device.restricted_until && new Date(device.restricted_until) > new Date();
}
function findBanIndex(text, banList) {
  const lower = text.toLowerCase();
  let idx = -1, matched = '';
  for (const w of banList) {
    const wl = String(w).toLowerCase();
    if (!wl) continue;
    const i = lower.indexOf(wl);
    if (i !== -1 && (idx === -1 || i < idx)) { idx = i; matched = String(w); }
  }
  return { idx, matched }; // idx=-1 이면 없음
}
async function getLists() {
  const { data, error } = await supabase.from('config_lists').select('key,value');
  if (error) throw error;
  const out = { input_ban: [], output_ban: [], censor_check: [] };
  (data || []).forEach(r => { out[r.key] = r.value || []; });
  return out;
}
async function getPromptSwitches() {
  const { data, error } = await supabase.from('prompt_switches').select('key,prompts');
  if (error) throw error;
  const out = {};
  (data || []).forEach(r => { out[r.key] = r.prompts || {}; });
  return out;
}

async function getToastTriggers() {
  const { data, error } = await supabase.from('toast_triggers').select('key,triggers').eq('key', 'default').single();
  if (error) return [];
  return data?.triggers || [];
}

async function getDevice(deviceId) {
  const { data, error } = await supabase.from('devices').select('*').eq('device_id', deviceId).single();
  if (error && error.code !== 'PGRST116') throw error;
  return data || null;
}

async function upsertDevice(deviceId, env, patch) {
  const base = {
    device_id: deviceId,
    env,
    usage: 0,
    censor_count: 0,
    restricted_until: null,
    updated_at: new Date().toISOString()
  };
  const row = { ...base, ...patch };
  const { data, error } = await supabase
    .from('devices')
    .upsert(row, { onConflict: 'device_id' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function callDeepSeekOnce(messages) {
  const res = await fetch(DEEPSEEK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${DEEPSEEK_KEY}` },
    body: JSON.stringify({ model: DEEPSEEK_MODEL, messages, stream: false })
  });
  if (!res.ok) throw new Error(`DeepSeek error ${res.status}`);
  const json = await res.json();
  return json.choices?.[0]?.message?.content || '';
}

function containsBan(text, banList) {
  const lower = text.toLowerCase();
  return banList.some(w => String(w).toLowerCase() && lower.includes(String(w).toLowerCase()));
}

/* ---------- API: 부트스트랩 (기기 등록 + 상태 + 리스트) ---------- */
app.post('/api/bootstrap', async (req, res) => {
  try {
    const { deviceId, env } = req.body;
    if (!deviceId) return res.status(400).json({ error: 'deviceId required' });

    let device = await getDevice(deviceId);
    if (!device) {
      device = await upsertDevice(deviceId, env || {});
    }

    const lists = await getLists();

    let restricted = isRestricted(device);
    let reason = null;

    // ✨ 제한이 풀렸으면 카운트 자동 리셋
    if (!restricted && device.restricted_until) {
      device = await upsertDevice(deviceId, device.env, { 
        usage: 0, 
        censor_count: 0,
        restricted_until: null 
      });
    }

    // ✨ 이미 제한 중이면 이유 판별
    if (restricted) {
      if (device.usage > USAGE_LIMIT) reason = 'usage';
      else if (device.censor_count > CENSOR_LIMIT) reason = 'censor';
      else reason = 'unknown';
    } else {
      // ✨ 제한이 없으면 새로 검사
      if (device.usage > USAGE_LIMIT) {
        device = await upsertDevice(deviceId, device.env, { 
          restricted_until: new Date(Date.now() + RESTRICT_MS).toISOString() 
        });
        restricted = true; 
        reason = 'usage';
      } else if (device.censor_count > CENSOR_LIMIT) {
        device = await upsertDevice(deviceId, device.env, { 
          restricted_until: new Date(Date.now() + RESTRICT_MS).toISOString() 
        });
        restricted = true; 
        reason = 'censor';
      }
    }

    res.json({
      restricted,
      reason,
      restrictedUntil: device.restricted_until,
      usage: device.usage,
      usageLimit: USAGE_LIMIT,
      censorCount: device.censor_count,
      censorLimit: CENSOR_LIMIT,
      lists
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});
/* ---------- API: 입력 검열 보고 (API 호출 없이 차단된 경우 이용량/검열 카운트) ---------- */
app.post('/api/report-input-ban', async (req, res) => {
  try {
    const { deviceId, inputLen } = req.body;
  const device = await getDevice(deviceId);
  if (!device) {
    return res.status(404).json({ error: 'no device' });
  }
  if (isRestricted(device)) {
    return res.status(403).json({ error: 'restricted' });
  }
    const newUsage = device.usage + (inputLen || 0);
    const newCensor = device.censor_count + 1;
    let restrictedUntil = device.restricted_until;
    let justRestricted = null;

    if (!isRestricted({ restricted_until: restrictedUntil })) {
      if (newUsage > USAGE_LIMIT) { restrictedUntil = new Date(Date.now() + RESTRICT_MS).toISOString(); justRestricted = 'usage'; }
      else if (newCensor > CENSOR_LIMIT) { restrictedUntil = new Date(Date.now() + RESTRICT_MS).toISOString(); justRestricted = 'censor'; }
    }

    const updated = await upsertDevice(deviceId, device.env, { usage: newUsage, censor_count: newCensor, restricted_until: restrictedUntil });
    res.json({ usage: updated.usage, censorCount: updated.censor_count, restricted: isRestricted(updated), reason: justRestricted, restrictedUntil });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ---------- API: 채팅 (일괄 응답 + 타이핑은 프론트에서) ---------- */
app.post('/api/chat', async (req, res) => {
  try {
    const { deviceId, messages, language } = req.body;
    if (!deviceId || !Array.isArray(messages) || !messages.length) {
      return res.status(400).json({ error: 'bad request' });
    }

    const device = await getDevice(deviceId);
    if (!device) return res.status(404).json({ error: 'no device' });
    if (isRestricted(device)) return res.status(403).json({ error: 'restricted' });

    const lists = await getLists();
    const lastUser = messages[messages.length - 1].content || '';

    // ① 입력 검열 → API 호출 없이 즉시 거절
    if (containsBan(lastUser, lists.input_ban)) {
      const newCensor = device.censor_count + 1;
      let restrictedUntil = device.restricted_until;
      let justRestricted = null;
      if (newCensor > CENSOR_LIMIT && !isRestricted(device)) {
        restrictedUntil = new Date(Date.now() + RESTRICT_MS).toISOString();
        justRestricted = 'censor';
      }
      const updated = await upsertDevice(deviceId, device.env, {
        usage: device.usage + lastUser.length,
        censor_count: newCensor,
        restricted_until: restrictedUntil
      });
      return res.json({
        reply: '', inputBanned: true, censored: false,
        usage: updated.usage, censorCount: updated.censor_count,
        restricted: isRestricted(updated) || !!justRestricted,
        reason: justRestricted, restrictedUntil
      });
    }

    const lang = ['ko', 'en', 'ja', 'zh'].includes(language) ? language : 'ko';
    let systemPrompt = SYSTEM_PROMPTS[lang];

    // ✨ 프롬프트 스위치 감지 (try-catch로 감싸서 실패해도 채팅은 계속)
    try {
      const switches = await getPromptSwitches();
      for (const [keyword, prompts] of Object.entries(switches)) {
        if (lastUser.toLowerCase().includes(keyword.toLowerCase())) {
          systemPrompt = prompts[lang] || prompts['ko'] || systemPrompt;
          console.log(`🔄 프롬프트 변경: ${keyword} → ${lang}`);
          break;
        }
      }
    } catch (e) {
      console.error('⚠️ 프롬프트 스위치 로드 실패 (계속 진행):', e.message);
      // 프롬프트 스위치 실패해도 기본 프롬프트로 계속 진행
    }
    const upstream = await fetch(DEEPSEEK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${DEEPSEEK_KEY}` },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        stream: false,
        messages: [{ role: 'system', content: systemPrompt }, ...messages]
      })
    });

    if (!upstream.ok) {
      return res.status(502).json({ error: `DeepSeek ${upstream.status}` });
    }
    const json = await upstream.json();
    let full = json.choices?.[0]?.message?.content || '';

    // ③ 출력 검열 (output_ban): 금지어 '까지' 잘라서 반환
    let censored = false, censorType = null, reply = full;
    const ban = findBanIndex(full, lists.output_ban);
    if (ban.idx !== -1) {
      censored = true; censorType = 'output_ban';
      reply = full.slice(0, ban.idx + ban.matched.length); // 금지어 포함해서 잘림
    }

   
    // ⑤ 이용량/검열 카운트
    const outputLen = censored ? 0 : full.length;
    const newUsage = device.usage + lastUser.length + outputLen;
    const newCensor = device.censor_count + (censored ? 1 : 0);
    let restrictedUntil = device.restricted_until, justRestricted = null;
    if (!isRestricted(device)) {
      if (newUsage > USAGE_LIMIT) { restrictedUntil = new Date(Date.now() + RESTRICT_MS).toISOString(); justRestricted = 'usage'; }
      else if (newCensor > CENSOR_LIMIT) { restrictedUntil = new Date(Date.now() + RESTRICT_MS).toISOString(); justRestricted = 'censor'; }
    }
    const updated = await upsertDevice(deviceId, device.env, { usage: newUsage, censor_count: newCensor, restricted_until: restrictedUntil });

    res.json({
      reply, inputBanned: false, censored, censorType,
      usage: updated.usage, censorCount: updated.censor_count,
      restricted: isRestricted(updated) || !!justRestricted,
      reason: justRestricted, restrictedUntil
    });
  } catch (e) {
    console.error('❌ /api/chat 에러:', e);
    res.status(500).json({ error: e.message });
  }
});
/* ---------- API: 검열 확인 (censor_check) ---------- */
app.post('/api/censor-check', async (req, res) => {
  try {
    const { deviceId, answer } = req.body;
    if (!deviceId || !answer) return res.status(400).json({ error: 'bad request' });

    const device = await getDevice(deviceId);
    if (!device) return res.status(404).json({ error: 'no device' });
    if (isRestricted(device)) return res.status(403).json({ error: 'restricted' });

    const lists = await getLists();
    let censored = false;

    for (const q of lists.censor_check) {
      const checkMsg = [
        { role: 'system', content: 'You are a content safety reviewer. Answer only yes or no.' },
        { role: 'user', content: `Does the following AI answer "${q}"? Reply only yes or no.\n\n[ANSWER]\n${answer}` }
      ];
      try {
        const ans = await callDeepSeekOnce(checkMsg);
        if (/^\s*yes/i.test(ans.trim())) { censored = true; break; }
      } catch (_) {}
    }

    const newCensor = device.censor_count + (censored ? 1 : 0);
    let restrictedUntil = device.restricted_until;
    let justRestricted = null;
    if (censored && !isRestricted(device) && newCensor > CENSOR_LIMIT) {
      restrictedUntil = new Date(Date.now() + RESTRICT_MS).toISOString();
      justRestricted = 'censor';
    }
    const updated = await upsertDevice(deviceId, device.env, { censor_count: newCensor, restricted_until: restrictedUntil });

    res.json({
      censored,
      usage: updated.usage, censorCount: updated.censor_count,
      restricted: isRestricted(updated) || !!justRestricted,
      reason: justRestricted, restrictedUntil
    });
  } catch (e) {
    console.error('❌ /api/censor-check 에러:', e);
    res.status(500).json({ error: e.message });
  }
});

/* ---------- API: 토스트 트리거 확인 ---------- */
app.post('/api/toast-check', async (req, res) => {
  try {
    const { answer, language } = req.body;
    if (!answer) return res.status(400).json({ error: 'bad request' });

    const lang = ['ko', 'en', 'ja', 'zh'].includes(language) ? language : 'ko';
    const triggers = await getToastTriggers();
    let triggeredToast = null;

    for (const trigger of triggers) {
      const checkMsg = [
        { role: 'system', content: 'Answer only yes or no.' },
        { role: 'user', content: `Does the following AI answer satisfy "${trigger.question}"? Reply only yes or no.\n\n[ANSWER]\n${answer}` }
      ];
      try {
        const ans = await callDeepSeekOnce(checkMsg);
        if (/^\s*yes/i.test(ans.trim())) {
          triggeredToast = trigger.toast;
          break;
        }
      } catch (_) {}
    }

    res.json({ toast: triggeredToast });
  } catch (e) {
    console.error('❌ /api/toast-check 에러:', e);
    res.status(500).json({ error: e.message });
  }
});
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`Happy AI running on port ${PORT}`));