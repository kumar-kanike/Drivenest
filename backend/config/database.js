const mysql = require('mysql2');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

// Connection settings come from environment variables (see backend/.env.example).
// Cloud hosts usually give ONE connection URL: DATABASE_URL=mysql://user:pass@host:port/dbname
const common = {
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: ['DATE'], // send DATE columns as "2026-12-31" text (avoids timezone day-shift)
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
};

const config = process.env.DATABASE_URL
  ? { uri: process.env.DATABASE_URL, ...common }
  : {
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'drive_nest',
      ...common,
    };

const pool = mysql.createPool(config);

pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    return;
  }
  console.log('✅ Database connected successfully');
  connection.release();
});

module.exports = pool.promise();
