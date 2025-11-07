import oracledb from 'oracledb';
import dotenv from 'dotenv';

dotenv.config();

async function testConnection() {
  try {
    const connection = await oracledb.getConnection({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: process.env.DB_CONNECTION_STRING,
    });

    const result = await connection.execute(`SELECT sys_context('USERENV', 'CURRENT_USER') AS USERNAME,
                                                    sys_context('USERENV', 'DB_NAME') AS DB_NAME,
                                                    sys_context('USERENV', 'CON_NAME') AS PDB_NAME
                                             FROM dual`);

    console.log('✅ Connected as:', result.rows[0]);
    await connection.close();
  } catch (err) {
    console.error('❌ Connection failed:', err);
  }
}

testConnection();
