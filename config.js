require('dotenv').config();

module.exports = {
  meta: {
    appId:     process.env.META_APP_ID,
    appSecret: process.env.META_APP_SECRET,
  },
  instagram: {
    userId:      process.env.IG_USER_ID,
    accessToken: process.env.IG_ACCESS_TOKEN,
    graphUrl:    'https://graph.instagram.com/v21.0',
  },
  webhook: {
    verifyToken: process.env.WEBHOOK_VERIFY_TOKEN || 'meta_convert_webhook_2026',
  },
  port: parseInt(process.env.PORT || '3000'),

  // ── 키워드 → 응답 링크 규칙 ──────────────────────────
  // keywords: 이 단어 중 하나라도 DM에 포함되면 발동
  // message : 자동 발송할 메시지 (링크 포함)
  // ─────────────────────────────────────────────────────
  rules: [
    {
      keywords: ['링크', 'link', 'ebook', '전자책', '구매', '어디서', '어디'],
      message:
        '안녕하세요! Meta Convert 공식 스토어입니다 😊\n\n' +
        '📚 전체 전자책 라인업 보기\n' +
        '👉 https://smartstore.naver.com/metaconvert\n\n' +
        '궁금한 점 있으면 언제든지 DM 주세요!',
    },
    {
      keywords: ['클로드', 'claude', '클로드코드', 'claudecode'],
      message:
        'Claude Code 완전정복 전자책입니다! 🚀\n\n' +
        '코딩 몰라도 AI로 자동화 프로그램 만드는 법 수록\n' +
        '👉 https://smartstore.naver.com/metaconvert/products/클로드\n\n' +
        '실전 프롬프트 50선 포함입니다 😊',
    },
    {
      keywords: ['퍼플렉시티', 'perplexity', '퍼플'],
      message:
        'Perplexity Pro 완전정복 전자책입니다! 🔍\n\n' +
        '구글 검색을 대체하는 AI 리서치 도구 완벽 가이드\n' +
        '👉 https://smartstore.naver.com/metaconvert/products/퍼플렉시티\n\n' +
        '한국어 전문 가이드는 이 책이 유일합니다 😊',
    },
    {
      keywords: ['마케터', '마케팅', 'marketing'],
      message:
        '마케터를 위한 Claude 완전정복 전자책입니다! 🎯\n\n' +
        '마케터 전용 프롬프트 50선 + 콘텐츠 자동화 워크플로우 수록\n' +
        '👉 https://smartstore.naver.com/metaconvert/products/마케터\n\n' +
        '콘텐츠 1개를 10개로 늘리는 방법 다 담았어요 😊',
    },
    {
      keywords: ['부업', '수익', '돈', 'ai부업', '수익화'],
      message:
        'AI 부업 & 수익화 완전정복 전자책입니다! 💰\n\n' +
        '실제 저자가 전자책 만들면서 번 수익 공개\n' +
        '👉 https://smartstore.naver.com/metaconvert/products/부업\n\n' +
        '월 100만원 로드맵까지 수록되어 있습니다 😊',
    },
  ],

  // 위 규칙에 해당하지 않는 키워드일 때
  defaultMessage:
    '안녕하세요! Meta Convert입니다 😊\n\n' +
    '원하시는 전자책 키워드를 DM으로 보내주세요!\n\n' +
    '🔹 "링크" → 전체 스토어\n' +
    '🔹 "클로드" → Claude Code 완전정복\n' +
    '🔹 "퍼플렉시티" → Perplexity 완전정복\n' +
    '🔹 "마케터" → 마케터를 위한 Claude\n' +
    '🔹 "부업" → AI 부업 수익화',

  // 동일 유저 중복 응답 방지 (초 단위)
  cooldownSeconds: 3600,
};
