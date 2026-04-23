const axios = require('axios');
const fs = require('fs');
const path = require('path');
const config = require('../config');

const ENV_FILE = path.join(__dirname, '../.env');

// Graph API Explorer 발급 토큰(EAA...) → 장기 토큰 교환 (60일)
// 엔드포인트: graph.facebook.com (instagram.com 아님)
async function exchangeToLongLived(shortToken) {
  const res = await axios.get('https://graph.facebook.com/oauth/access_token', {
    params: {
      grant_type:       'fb_exchange_token',
      client_id:        config.meta.appId,
      client_secret:    config.meta.appSecret,
      fb_exchange_token: shortToken,
    },
  });
  return res.data; // { access_token, token_type, expires_in }
}

// 장기 토큰 갱신
async function refreshLongLived(token) {
  const res = await axios.get('https://graph.facebook.com/oauth/access_token', {
    params: {
      grant_type:       'fb_exchange_token',
      client_id:        config.meta.appId,
      client_secret:    config.meta.appSecret,
      fb_exchange_token: token,
    },
  });
  return res.data;
}

// 토큰 디버그 정보 조회 (만료일 등)
async function debugToken(token) {
  const res = await axios.get('https://graph.facebook.com/debug_token', {
    params: {
      input_token:  token,
      access_token: `${config.meta.appId}|${config.meta.appSecret}`,
    },
  });
  return res.data.data;
}

// .env 파일의 IG_ACCESS_TOKEN 업데이트
function updateEnvToken(newToken) {
  if (!fs.existsSync(ENV_FILE)) return;
  let content = fs.readFileSync(ENV_FILE, 'utf8');
  content = content.replace(
    /^IG_ACCESS_TOKEN=.*/m,
    `IG_ACCESS_TOKEN=${newToken}`
  );
  fs.writeFileSync(ENV_FILE, content, 'utf8');
  console.log('[Token] .env 자동 저장 완료');
}

// 직접 실행 시: 단기 토큰 → 장기 토큰 변환
if (require.main === module) {
  const shortToken = process.argv[2];
  if (!shortToken) {
    console.log('사용법: node auth/token.js <Graph_API_Explorer_토큰>');
    process.exit(1);
  }

  (async () => {
    try {
      console.log('[Token] 장기 토큰 교환 중...');
      const data = await exchangeToLongLived(shortToken);

      const expireDays = data.expires_in
        ? Math.round(data.expires_in / 86400)
        : 60;

      console.log('\n장기 토큰 발급 성공!');
      console.log('만료: 약', expireDays, '일 후');
      console.log('토큰 앞부분:', data.access_token.slice(0, 20) + '...');

      updateEnvToken(data.access_token);

      // IG User ID도 함께 조회
      console.log('\n[Token] IG User ID 조회 중...');
      const me = await axios.get('https://graph.facebook.com/v21.0/me', {
        params: {
          fields: 'id,name',
          access_token: data.access_token,
        },
      });
      console.log('Facebook User ID:', me.data.id);
      console.log('이름:', me.data.name);
      console.log('\n.env의 IG_USER_ID에 위 ID를 입력하세요.');
    } catch (e) {
      console.error('\n오류:', JSON.stringify(e.response?.data || e.message, null, 2));
      console.log('\n확인사항:');
      console.log('  1. .env의 META_APP_ID, META_APP_SECRET 값이 정확한지 확인');
      console.log('  2. Graph API Explorer에서 토큰을 완전히 복사했는지 확인');
      console.log('  3. 토큰이 만료되지 않았는지 확인 (1시간 내 사용)');
    }
  })();
}

module.exports = { exchangeToLongLived, refreshLongLived, debugToken, updateEnvToken };
