require('dotenv').config();
const express = require('express');
const config = require('./config');
const { verifySignature } = require('./auth/verify');
const { parseMessages } = require('./api/webhookParser');
const { handleMessage } = require('./bot/responder');

const app = express();

// rawBody 보존 (서명 검증에 필요)
app.use(express.json({
  verify: (req, _res, buf) => { req.rawBody = buf; },
}));

// ── GET /webhook — Instagram 웹훅 인증 ──────────────────
app.get('/webhook', (req, res) => {
  const mode      = req.query['hub.mode'];
  const token     = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === config.webhook.verifyToken) {
    console.log('[Webhook] 인증 성공');
    res.status(200).send(challenge);
  } else {
    console.warn('[Webhook] 인증 실패 — 토큰 불일치');
    res.sendStatus(403);
  }
});

// ── POST /webhook — 메시지 수신 ─────────────────────────
app.post('/webhook', async (req, res) => {
  // 1. 서명 검증
  if (config.meta.appSecret && !verifySignature(req)) {
    console.warn('[Webhook] 서명 검증 실패 — 위조 요청 거부');
    return res.sendStatus(401);
  }

  // Instagram은 200을 빠르게 받아야 함 (5초 초과 시 재전송)
  res.sendStatus(200);

  // 2. 메시지 이벤트 파싱
  const messages = parseMessages(req.body);
  if (messages.length === 0) return;

  console.log(`[Webhook] 메시지 ${messages.length}건 수신`);

  // 3. 각 메시지 처리 (비동기, 순차 처리)
  for (const msg of messages) {
    try {
      await handleMessage(msg);
    } catch (e) {
      console.error('[Bot] 처리 오류:', e.response?.data || e.message);
    }
  }
});

// ── GET /health — 서버 상태 확인 ────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    igUserId: config.instagram.userId,
    time: new Date().toLocaleString('ko-KR'),
  });
});

// ── 시작 ─────────────────────────────────────────────────
app.listen(config.port, () => {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Meta Convert Instagram DM 봇 시작');
  console.log(`  포트: ${config.port}`);
  console.log(`  IG ID: ${config.instagram.userId}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  키워드 규칙:');
  config.rules.forEach(r => {
    console.log(`  [${r.keywords.join('/')}] → 링크 발송`);
  });
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
});
