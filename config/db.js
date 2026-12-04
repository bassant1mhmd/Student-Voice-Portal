const sql = require('mssql');
const config = require('./env');

let pool;

const connectDB = async () => {
  try {
    const { instanceName, port, ...db } = config.db;

    pool = await new sql.ConnectionPool({
      ...db,
      // A named instance (like SQLEXPRESS) is used instead of a port
      ...(instanceName ? {} : { port }),
      options: {
        encrypt: true,
        trustServerCertificate: true,
        ...(instanceName ? { instanceName } : {})
      }
    }).connect();

    console.log(`SQL Server connected: ${db.server}/${db.database}`);
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    process.exit(1);
  }
};

// Run a query with safe parameters (@name) and return the rows
const query = async (text, params = {}, transaction) => {
  const request = new sql.Request(transaction || pool);

  Object.entries(params).forEach(([name, value]) => request.input(name, value));

  const result = await request.query(text);
  return result.recordset || [];
};

// Run several queries that must all succeed or all fail
const withTransaction = async (work) => {
  const transaction = new sql.Transaction(pool);
  await transaction.begin();

  try {
    const result = await work(transaction);
    await transaction.commit();
    return result;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const disconnectDB = async () => {
  if (pool) await pool.close();
};

module.exports = { connectDB, disconnectDB, query, withTransaction };
