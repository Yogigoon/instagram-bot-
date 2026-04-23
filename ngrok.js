require('dotenv').config();
const ngrok = require('@ngrok/ngrok');
const config = require('./config');

(async () => {
  const listener = await ngrok.forward({
    addr: config.port,
    authtoken: process.env.NGROK_AUTHTOKEN,
  });

  const url = listener.url();
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  ngrok 터널 시작');
  console.log(`  공개 URL: ${url}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\nMeta App Dashboard → Webhooks에 아래 URL 등록:');
  console.log(`  Callback URL: ${url}/webhook`);
  console.log(`  Verify Token: ${config.webhook.verifyToken}`);
  console.log('\n서버를 먼저 실행한 후 이 스크립트를 실행하세요.');
})();
