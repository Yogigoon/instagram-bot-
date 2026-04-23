const axios = require('axios');
const config = require('../config');

const BASE = config.instagram.graphUrl;

function token() {
  return config.instagram.accessToken;
}

// DM 발송
async function sendMessage(recipientIgsid, text) {
  const res = await axios.post(
    `${BASE}/${config.instagram.userId}/messages`,
    {
      recipient: { id: recipientIgsid },
      message: { text },
    },
    {
      params: { access_token: token() },
    }
  );
  return res.data;
}

// 사용자 프로필 조회
async function getUserInfo(igsid) {
  const res = await axios.get(`${BASE}/${igsid}`, {
    params: {
      fields: 'name,username,profile_pic',
      access_token: token(),
    },
  });
  return res.data;
}

module.exports = { sendMessage, getUserInfo };
