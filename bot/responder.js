const { sendMessage } = require('../api/instagram');
const { getResponse } = require('./matcher');
const { isOnCooldown, setCooldown, remainingSeconds } = require('./cooldown');
const dedup = require('../storage/dedup');

async function handleMessage({ senderId, messageId, text }) {
  // 1. 중복 메시지 방지
  if (dedup.has(messageId)) {
    console.log(`[Bot] 중복 메시지 스킵: ${messageId}`);
    return;
  }

  // 2. 쿨다운 확인
  if (isOnCooldown(senderId)) {
    const remaining = Math.ceil(remainingSeconds(senderId) / 60);
    console.log(`[Bot] 쿨다운 중 (${remaining}분 남음) userId: ${senderId}`);
    return;
  }

  // 3. 응답 메시지 결정
  const responseText = getResponse(text);

  // 4. DM 발송
  await sendMessage(senderId, responseText);

  // 5. 상태 저장
  dedup.add(messageId);
  setCooldown(senderId);

  console.log(`[Bot] 응답 완료 → userId: ${senderId}`);
  console.log(`[Bot] 수신: "${text.slice(0, 30)}"`);
  console.log(`[Bot] 발송: "${responseText.slice(0, 50)}..."`);
}

module.exports = { handleMessage };
