const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'responded.json');
const MAX_SIZE = 5000; // 최대 보관 건수

let _set = null;

function load() {
  if (_set) return _set;
  if (!fs.existsSync(FILE)) {
    _set = new Set();
    return _set;
  }
  const arr = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  _set = new Set(arr);
  return _set;
}

function save() {
  const arr = [..._set].slice(-MAX_SIZE);
  fs.writeFileSync(FILE, JSON.stringify(arr), 'utf8');
}

function has(messageId) {
  return load().has(messageId);
}

function add(messageId) {
  load().add(messageId);
  save();
}

module.exports = { has, add };
