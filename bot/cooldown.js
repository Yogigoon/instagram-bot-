const config = require('../config');

// userId → 마지막 응답 시각 (ms)
const cooldownMap = new Map();

function isOnCooldown(userId) {
  const last = cooldownMap.get(userId);
  if (!last) return false;
  return Date.now() - last < config.cooldownSeconds * 1000;
}

function setCooldown(userId) {
  cooldownMap.set(userId, Date.now());
}

function remainingSeconds(userId) {
  const last = cooldownMap.get(userId);
  if (!last) return 0;
  const elapsed = (Date.now() - last) / 1000;
  return Math.max(0, config.cooldownSeconds - elapsed);
}

// 24시간마다 만료된 항목 정리
setInterval(() => {
  const threshold = Date.now() - 24 * 60 * 60 * 1000;
  for (const [userId, ts] of cooldownMap.entries()) {
    if (ts < threshold) cooldownMap.delete(userId);
  }
}, 60 * 60 * 1000);

module.exports = { isOnCooldown, setCooldown, remainingSeconds };
