require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const TOKEN = process.env.IG_ACCESS_TOKEN;
const ENV_FILE = path.join(__dirname, '../.env');

(async () => {
  try {
    // Step 1. 연결된 Facebook 페이지 목록 조회
    console.log('[1/3] Facebook 페이지 조회 중...');
    const pagesRes = await axios.get('https://graph.facebook.com/v21.0/me/accounts', {
      params: { access_token: TOKEN },
    });

    const pages = pagesRes.data.data || [];
    if (pages.length === 0) {
      console.log('\n연결된 Facebook 페이지가 없습니다.');
      console.log('인스타그램 비즈니스 계정은 Facebook 페이지와 연결되어야 합니다.');
      console.log('Facebook 페이지를 먼저 만들고 인스타그램 계정과 연결하세요.');
      return;
    }

    console.log(`  → 페이지 ${pages.length}개 발견:`);
    pages.forEach(p => console.log(`     - ${p.name} (ID: ${p.id})`));

    // Step 2. 각 페이지에서 연결된 Instagram 비즈니스 계정 ID 조회
    console.log('\n[2/3] Instagram 비즈니스 계정 ID 조회 중...');
    let igAccountId = null;
    let igPageName = null;

    for (const page of pages) {
      const igRes = await axios.get(`https://graph.facebook.com/v21.0/${page.id}`, {
        params: {
          fields: 'instagram_business_account,name',
          access_token: TOKEN,
        },
      });

      if (igRes.data.instagram_business_account) {
        igAccountId = igRes.data.instagram_business_account.id;
        igPageName = page.name;
        console.log(`  → "${page.name}" 페이지에서 Instagram 계정 발견!`);
        console.log(`     Instagram 비즈니스 계정 ID: ${igAccountId}`);
        break;
      }
    }

    if (!igAccountId) {
      console.log('\nInstagram 비즈니스 계정을 찾지 못했습니다.');
      console.log('확인사항:');
      console.log('  1. Instagram 계정이 비즈니스/크리에이터 계정인지 확인');
      console.log('  2. Instagram 계정이 Facebook 페이지와 연결되어 있는지 확인');
      console.log('     Instagram 앱 → 설정 → 계정 → 페이지에 연결');
      return;
    }

    // Step 3. .env 파일에 IG_USER_ID 자동 저장
    console.log('\n[3/3] .env 파일 업데이트 중...');
    let content = fs.readFileSync(ENV_FILE, 'utf8');
    content = content.replace(
      /^IG_USER_ID=.*/m,
      `IG_USER_ID=${igAccountId}`
    );
    fs.writeFileSync(ENV_FILE, content, 'utf8');

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  설정 완료!');
    console.log(`  페이지: ${igPageName}`);
    console.log(`  IG_USER_ID: ${igAccountId}`);
    console.log('  .env 자동 저장 완료');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n다음 단계:');
    console.log('  터미널 1: node server.js');
    console.log('  터미널 2: node ngrok.js');

  } catch (e) {
    console.error('\n오류:', JSON.stringify(e.response?.data || e.message, null, 2));
  }
})();
