require('dotenv').config() // need this to acces env variables

const { Pool } = require('pg');

// Set up PostgreSQL connection
const pool = new Pool({
  user: process.env.DB_USER,
  host: 'localhost',
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: 5432,
});

module.exports = pool;