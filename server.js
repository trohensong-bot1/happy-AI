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
const RESTRICT_MS = parseInt(process.env.RESTRICT_HOURS || '24', 10) * 3600 * 1000;

const SYSTEM_PROMPTS = {
  ko: `당신은 "Happy AI", 학교 안내 도우미입니다.
친절하고 정중한 한국어로 답변하세요.
학교 생활, 학습, 일정, 시설 등 학교 관련 질문에 집중하세요.
답변에서 중요한 부분은 **굵게** 마크다운으로 강조하세요.`,

  en: `You are "Happy AI", a school guide assistant.
Answer kindly and politely in English.
Focus on school-related questions such as school life, studies, schedules, and facilities.
Always emphasize important parts using **bold** markdown.`,

  ja: `あなたは「Happy AI」、学校案内アシスタントです。
親切で丁寧な日本語で回答してください。
学校生活、学習、スケジュール、施設など、学校に関する質問に集中してください。
回答では重要な部分を**太字**のマークダウンで強調してください。`,

  zh: `你是“Happy AI”，学校引导助手。
请用友好、礼貌的中文回答。
专注于学校相关问题，如学校生活、学习、日程和设施。
回答中请务必使用**粗体**Markdown强调重要部分。`
};

/* ---------- 유틸 ---------- */
function isRestricted(device) {
  return device.restricted_until && new Date(device.restricted_until) > new Date();
}

async function getLists() {
  const { data, error } = await supabase.from('config_lists').select('key,value');
  if (error) throw error;
  const out = { input_ban: [], output_ban: [], censor_check: [] };
  (data || []).forEach(r => { out[r.key] = r.value || []; });
  return out;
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

    // 처음 접속 시에도 이용량/검열 초과 여부 계산
    let restricted = isRestricted(device);
    let reason = null;
    if (!restricted && device.usage > USAGE_LIMIT) {
      device = await upsertDevice(deviceId, device.env, { restricted_until: new Date(Date.now() + RESTRICT_MS).toISOString() });
      restricted = true; reason = 'usage';
    } else if (!restricted && device.censor_count > CENSOR_LIMIT) {
      device = await upsertDevice(deviceId, device.env, { restricted_until: new Date(Date.now() + RESTRICT_MS).toISOString() });
      restricted = true; reason = 'censor';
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

/* ---------- API: 채팅 스트리밍 (SSE) ---------- */
app.post('/api/chat/stream', async (req, res) => {
  const { deviceId, messages, language } = req.body; // ✨ language 추가
  if (!deviceId || !Array.isArray(messages) || !messages.length) {
    return res.status(400).json({ error: 'bad request' });
  }

  const device = await getDevice(deviceId);
  if (!device) return res.status(404).json({ error: 'no device' });
  if (isRestricted(device)) return res.status(403).json({ error: 'restricted' });

res.setHeader('Content-Type', 'text/event-stream');
res.setHeader('Cache-Control', 'no-cache, no-transform');
res.setHeader('Connection', 'keep-alive');
res.setHeader('X-Accel-Buffering', 'no');  // ✨ Render 프록시 버퍼링 방지
res.flushHeaders?.();       
  const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

  try {
    const lists = await getLists();
    const lastUser = messages[messages.length - 1].content || '';

    // 서버 측 입력 검열 이중 안전장치
    if (containsBan(lastUser, lists.input_ban)) {
      const newCensor = device.censor_count + 1;
      let restrictedUntil = device.restricted_until;
      if (newCensor > CENSOR_LIMIT && !isRestricted(device)) restrictedUntil = new Date(Date.now() + RESTRICT_MS).toISOString();
      await upsertDevice(deviceId, device.env, { usage: device.usage + lastUser.length, censor_count: newCensor, restricted_until: restrictedUntil });
      send('input_banned', {});
      return res.end();
    }



    if (!upstream.ok) { send('error', { message: 'API 호출 실패' }); return res.end(); }

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '', full = '', outputBanned = false;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const payload = line.slice(6).trim();
        if (payload === '[DONE]') continue;
        try {
          const delta = JSON.parse(payload).choices?.[0]?.delta?.content || '';
          if (delta) {
            full += delta;
            // 출력 검열: 누적 텍스트에서 금지 단어 감지
            if (containsBan(full, lists.output_ban)) { outputBanned = true; break; }
            send('token', { text: delta });
          }
        } catch (_) {}
      }
      if (outputBanned) break;
    }
    if (outputBanned) { try { await upstream.body.cancel(); } catch (_) {} }

    let censored = false;
    if (!outputBanned && full) {
      // censor_check: 각 민감 질문을 DeepSeek에 재확인
      for (const q of lists.censor_check) {
        const checkMsg = [
          { role: 'system', content: '당신은 콘텐츠 안전 심사원입니다. 질문에 yes 또는 no로만 답하세요.' },
          { role: 'user', content: `아래 AI 답변이 "${q}" 에 해당하나요? 해당하면 yes, 아니면 no로만 답하세요.\n\n[답변]\n${full}` }
        ];
        try {
          const ans = await callDeepSeekOnce(checkMsg);
          if (/^\s*yes/i.test(ans.trim())) { censored = true; break; }
        } catch (_) {}
      }
    }
    const lang = ['ko', 'en', 'ja', 'zh'].includes(language) ? language : 'ko';
    const systemPrompt = SYSTEM_PROMPTS[lang];

    const upstream = await fetch(DEEPSEEK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${DEEPSEEK_KEY}` },
        body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        stream: true,
        messages: [{ role: 'system', content: systemPrompt }, ...messages] // ✨ 동적 프롬프트 적용
        })
    });
    // 이용량 + 검열 카운트 반영
    const inputLen = lastUser.length;
    const outputLen = outputBanned || censored ? 0 : full.length;
    const newUsage = device.usage + inputLen + outputLen;
    const newCensor = device.censor_count + (outputBanned || censored ? 1 : 0);
    let restrictedUntil = device.restricted_until;
    let justRestricted = null;
    if (!isRestricted(device)) {
      if (newUsage > USAGE_LIMIT) { restrictedUntil = new Date(Date.now() + RESTRICT_MS).toISOString(); justRestricted = 'usage'; }
      else if (newCensor > CENSOR_LIMIT) { restrictedUntil = new Date(Date.now() + RESTRICT_MS).toISOString(); justRestricted = 'censor'; }
    }
    await upsertDevice(deviceId, device.env, { usage: newUsage, censor_count: newCensor, restricted_until: restrictedUntil });

    if (outputBanned || censored) send('output_censored', {});
    send('done', { usage: newUsage, censorCount: newCensor, restricted: !!justRestricted || isRestricted({ restricted_until: restrictedUntil }), reason: justRestricted, restrictedUntil });
  } catch (e) {
    console.error(e);
    send('error', { message: '서버 오류' });
  } finally {
    res.end();
  }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`Happy AI running on port ${PORT}`));