
const path = require('path');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');

const adapter = new FileSync(path.join(__dirname, 'data', 'store.json'));
const db = low(adapter);


db.defaults({
  products: [],
  users: [],
  orders: []
}).write();

module.exports = db;
