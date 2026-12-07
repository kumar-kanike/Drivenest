// One command to create the tables, triggers and sample data:  npm run db:setup
// Works on your laptop AND on a cloud MySQL (uses the same .env settings as the server).
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const read = (f) => fs.readFileSync(path.join(__dirname, '..', '..', 'database', f), 'utf8');

(async () => {
  const url = process.env.DATABASE_URL;
  const dbName = process.env.DB_NAME || 'drive_nest';
  const base = url
    ? { uri: url }
    : {
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
      };
  const ssl = process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined;

  try {
    if (!url) {
      const admin = await mysql.createConnection({ ...base, ssl });
      await admin.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
      await admin.end();
    }
    const conn = await mysql.createConnection({
      ...base, ...(url ? {} : { database: dbName }), ssl, multipleStatements: true,
    });

    console.log('Creating tables...');
    await conn.query(read('schema.sql'));

    console.log('Creating triggers...');
    for (const stmt of read('triggers.sql').split(/^-- split\s*$/m)) {
      const sql = stmt.replace(/^--.*$/gm, '').trim();
      if (sql) await conn.query(sql);
    }

    const [[{ n }]] = await conn.query('SELECT COUNT(*) AS n FROM users');
    if (n === 0) {
      console.log('Inserting sample data...');
      await conn.query(read('seed.sql'));
    } else {
      console.log('Sample data skipped (database already has users).');
    }
    await conn.end();
    console.log('✅ Database ready.');
  } catch (err) {
    console.error('❌ Database setup failed:', err.message);
    process.exit(1);
  }
})();
