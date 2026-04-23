// Instagram webhook payload에서 메시지 이벤트 추출
function parseMessages(body) {
  const events = [];

  const entries = body.entry || [];
  for (const entry of entries) {
    const messaging = entry.messaging || [];
    for (const msg of messaging) {
      // 에코(본인이 보낸 메시지) 제외
      if (msg.message?.is_echo) continue;
      // 텍스트 메시지만 처리
      if (!msg.message?.text) continue;

      events.push({
        senderId:  msg.sender?.id,       // 보낸 사람 IGSID
        messageId: msg.message?.mid,     // 메시지 ID (중복 방지용)
        text:      msg.message?.text,    // 메시지 내용
        timestamp: msg.timestamp,
      });
    }
  }

  return events;
}

module.exports = { parseMessages };
