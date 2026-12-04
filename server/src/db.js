import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  timezone: 'Z',
  decimalNumbers: true,
  connectionLimit: 10,
});


// import mysql from 'mysql2/promise';

// export const pool = mysql.createPool({
//     host: process.env.DB_HOST
// });

// test fir git
// error in mail