const config = require('../config');

// 텍스트에서 매칭되는 규칙 반환. 없으면 null
function match(text) {
  const normalized = text.toLowerCase().replace(/\s+/g, '');

  for (const rule of config.rules) {
    for (const kw of rule.keywords) {
      if (normalized.includes(kw.toLowerCase().replace(/\s+/g, ''))) {
        return rule;
      }
    }
  }
  return null;
}

// 응답 메시지 결정 (규칙 없으면 defaultMessage)
function getResponse(text) {
  const rule = match(text);
  return rule ? rule.message : config.defaultMessage;
}

module.exports = { match, getResponse };
