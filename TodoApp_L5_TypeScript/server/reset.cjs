const fs = require('fs');
fs.copyFileSync('server/db.seed.json', 'db.json');
console.log('db.json восстановлен из server/db.seed.json');
